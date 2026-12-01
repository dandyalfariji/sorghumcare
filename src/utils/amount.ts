export interface ParsedAmount {
  /** Angka akhir setelah dikali multiplier, bisa berupa pecahan (mis. 0.5). */
  value: number;
  /** Prefix mata uang / satuan yang menempel di depan angka, mis. "±". */
  prefix: string;
  /** Satuan setelah angka, mis. "ml", "g", "sdm". */
  unit: string;
}

/**
 * Format angka agar selalu memakai koma sebagai desimal dan titik sebagai
 * pemisah ribuan (gaya Indonesia), tanpa bergantung pada locale mesin.
 *
 * 1100   -> "1.100"
 * 2200   -> "2.200"
 * 0.5    -> "0,5"
 * 112.5  -> "112,5"
 * 1.25   -> "1,25"
 * 0.5    -> "0,5"
 */
export function formatAmountValue(value: number): string {
  // Bulatkan ke 2 desimal agar pecahan seperti 3/4 tetap terbaca "0,75"
  // (versi lama membulatkan ke 1 desimal sehingga 3/4 jadi "0,8").
  const rounded = Math.round(value * 100) / 100;
  const fixed = rounded.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const trimmedDecimal = decPart.replace(/0+$/, '');
  return trimmedDecimal ? `${withThousands},${trimmedDecimal}` : withThousands;
}

const AMOUNT_TOKEN = /(\d+)\s*\/\s*(\d+)|\d+(?:[.,]\d+)*/g;

/**
 * Skalakan takaran bahan untuk jumlah porsi berbeda.
 *
 * Perbaikan penting: takaran Indonesia memakai TITIK sebagai pemisah ribuan
 * ("Air (1.100 ml)"). Versi sebelumnya membaca "1.100" sebagai desimal 1,1
 * sehingga porsi 1x menampilkan "1,1 ml". Sekarang angka dibaca sebagai:
 *
 *  - pecahan        "1/2"      -> 0,5 x multiplier
 *  - ribuan bertitik "1.100"   -> 1100 (bukan 1,1)
 *  - ribuan berkoma  "1,100"   -> 1100 (bukan 1,1)
 *  - desimal         "1,5"     -> 1,5
 *  - desimal         "1.5"     -> 1,5
 *
 * Hasil diformat dengan `formatAmountValue` sehingga "1.100 ml" menjadi
 * "2.200 ml" pada porsi 2x.
 */
export function scaleAmountText(amount: string, multiplier: number): string {
  if (!amount) return amount;

  return amount.replace(AMOUNT_TOKEN, (match, fracNum?: string, fracDen?: string) => {
    if (fracNum !== undefined && fracDen !== undefined) {
      const denominator = parseInt(fracDen, 10);
      if (!denominator) return match;
      return formatAmountValue((parseInt(fracNum, 10) / denominator) * multiplier);
    }

    const parsed = parseAmountNumber(match);
    if (parsed === null) return match;
    return formatAmountValue(parsed * multiplier);
  });
}

/**
 * Baca satu token angka gaya Indonesia menjadi number.
 * Mengembalikan null kalau token tidak bisa dibaca.
 */
export function parseAmountNumber(token: string): number | null {
  const cleaned = token.trim().replace(/\s+/g, '');
  if (!cleaned) return null;

  const hasDot = cleaned.includes('.');
  const hasComma = cleaned.includes(',');

  // Keduanya muncul: yang muncul TERAKHIR adalah pemisah desimal.
  if (hasDot && hasComma) {
    const lastDot = cleaned.lastIndexOf('.');
    const lastComma = cleaned.lastIndexOf(',');
    if (lastComma > lastDot) {
      // 1.100,5 -> ribuan titik, desimal koma
      return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
    }
    // 1,100.5 -> ribuan koma, desimal titik
    return parseFloat(cleaned.replace(/,/g, ''));
  }

  if (hasDot) {
    return parseAmbiguousSeparator(cleaned, '.');
  }
  if (hasComma) {
    return parseAmbiguousSeparator(cleaned, ',');
  }

  const asInt = parseInt(cleaned, 10);
  return Number.isFinite(asInt) ? asInt : null;
}

/**
 * Satu jenis pemisah saja. Aturannya:
 *  - tepat 3 digit setelah pemisah DAN ada digit lain di depannya -> pemisah
 *    ribuan ("1.100" = 1100, "2.200" = 2200)
 *  - selain itu -> pemisah desimal ("1,5" = 1.5, "0,25" = 0.25)
 */
function parseAmbiguousSeparator(cleaned: string, separator: string): number | null {
  const parts = cleaned.split(separator);
  if (parts.length > 2) {
    // "1.100.000" -> semua titik adalah ribuan
    const asInt = parseInt(parts.join(''), 10);
    return Number.isFinite(asInt) ? asInt : null;
  }

  const [head, tail] = parts;
  if (tail.length === 3 && head.length >= 1) {
    const asInt = parseInt(head + tail, 10);
    return Number.isFinite(asInt) ? asInt : null;
  }

  const asFloat = parseFloat(`${head}.${tail}`);
  return Number.isFinite(asFloat) ? asFloat : null;
}

/**
 * Ambil angka pertama dari sebuah string takaran lalu skalakan.
 * Dipakai untuk label ringkas seperti "1100 ml" pada header.
 */
export function scaleFirstNumberInText(text: string, multiplier: number): string {
  return text.replace(AMOUNT_TOKEN, (match) => {
    const parsed = parseAmountNumber(match);
    if (parsed === null) return match;
    return formatAmountValue(parsed * multiplier);
  });
}
