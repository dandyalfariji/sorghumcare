export const FOOD_IMAGES = {
  nasiGoreng: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80',
  pancake: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&auto=format&fit=crop&q=80',
  bread: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80',
  buddhaBowl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80',
  risotto: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=800&auto=format&fit=crop&q=80',
  buburManado: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=800&auto=format&fit=crop&q=80',
  cookies: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800&auto=format&fit=crop&q=80',
  esCendol: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&auto=format&fit=crop&q=80',
  boluKukus: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=800&auto=format&fit=crop&q=80',
  cornSoup: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&auto=format&fit=crop&q=80',
  mpasiPorridge: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=800&auto=format&fit=crop&q=80',
  milkshake: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800&auto=format&fit=crop&q=80',
  pudding: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800&auto=format&fit=crop&q=80',
  salad: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80',
  sorghumGrain: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Sorghum_bicolor03.jpg',
};

const escapeSvgText = (value: string) => value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch] || ch));

export function ingredientPlaceholder(name: string): string {
  const label = escapeSvgText((name.trim() || 'Bahan').slice(0, 42));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><rect width="320" height="220" rx="20" fill="#f3f4ec"/><circle cx="160" cy="78" r="38" fill="#dce8d5"/><path d="M145 88c8-25 28-31 42-28-3 18-17 32-42 28Z" fill="#547d4f"/><text x="160" y="157" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#163422">${label}</text><text x="160" y="184" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#65736a">Foto belum tersedia</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const INGREDIENT_IMAGES: Record<string, string> = {
  sorgum: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Sorghum_bicolor03.jpg',
  tepung: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Sorghum_flour.jpg',
  telur: ingredientPlaceholder('Telur'),
  wortel: ingredientPlaceholder('Wortel'),
  sayur: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Spinach_leaves.jpg',
  bawang: ingredientPlaceholder('Bawang'),
  kecap: ingredientPlaceholder('Kecap'),
  minyak: ingredientPlaceholder('Minyak'),
  susu: ingredientPlaceholder('Susu'),
  santan: ingredientPlaceholder('Santan'),
  madu: ingredientPlaceholder('Madu'),
  gula: ingredientPlaceholder('Gula'),
  jamur: ingredientPlaceholder('Jamur'),
  cokelat: ingredientPlaceholder('Cokelat'),
  jagung: ingredientPlaceholder('Jagung'),
  labu: ingredientPlaceholder('Labu'),
  ayam: ingredientPlaceholder('Ayam'),
  tempe: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Tempeh_%288681605421%29.jpg',
  pisang: ingredientPlaceholder('Pisang'),
  kaldu: ingredientPlaceholder('Kaldu'),
  kurma: ingredientPlaceholder('Kurma'),
};

export const GLOBAL_FALLBACK_FOOD_IMAGE = FOOD_IMAGES.buddhaBowl;

const VERIFIED_INGREDIENTS: Array<[string[], string]> = [
  [['tepung sorgum', 'sorghum flour'], INGREDIENT_IMAGES.tepung],
  [['sorgum', 'sorghum'], INGREDIENT_IMAGES.sorgum],
  [['tepung', 'flour'], ingredientPlaceholder('Tepung')],
  [['telur', 'egg'], INGREDIENT_IMAGES.telur],
  [['wortel', 'carrot'], INGREDIENT_IMAGES.wortel],
  [['bayam', 'spinach'], INGREDIENT_IMAGES.sayur],
  [['bawang', 'garlic', 'onion'], INGREDIENT_IMAGES.bawang],
  [['kecap', 'soy sauce'], INGREDIENT_IMAGES.kecap],
  [['garam', 'merica', 'lada', 'bumbu', 'seasoning'], ingredientPlaceholder('Bumbu dapur')],
  [['minyak', 'oil', 'butter', 'mentega'], INGREDIENT_IMAGES.minyak],
  [['santan', 'coconut milk'], INGREDIENT_IMAGES.santan],
  [['susu', 'milk'], INGREDIENT_IMAGES.susu],
  [['madu', 'honey'], INGREDIENT_IMAGES.madu],
  [['gula', 'sugar', 'aren'], INGREDIENT_IMAGES.gula],
  [['jamur', 'mushroom', 'fungi'], INGREDIENT_IMAGES.jamur],
  [['cokelat', 'coklat', 'kakao', 'cocoa', 'chocolate'], INGREDIENT_IMAGES.cokelat],
  [['jagung', 'corn'], INGREDIENT_IMAGES.jagung],
  [['labu', 'pumpkin', 'squash'], INGREDIENT_IMAGES.labu],
  [['ayam', 'chicken'], INGREDIENT_IMAGES.ayam],
  [['tempe', 'tempeh'], INGREDIENT_IMAGES.tempe],
  [['tahu', 'tofu'], ingredientPlaceholder('Tahu')],
  [['pisang', 'banana'], INGREDIENT_IMAGES.pisang],
  [['kurma', 'date fruit'], INGREDIENT_IMAGES.kurma],
  [['kaldu', 'broth', 'stock'], INGREDIENT_IMAGES.kaldu],
];

function normalizeIngredientName(raw: string): string {
  return (raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function getIngredientImageSync(ingredientName: string): string {
  const name = normalizeIngredientName(ingredientName);
  const match = VERIFIED_INGREDIENTS.find(([aliases]) => aliases.some((alias) => {
    const normalizedAlias = normalizeIngredientName(alias);
    return ` ${name} `.includes(` ${normalizedAlias} `);
  }));
  return match?.[1] ?? ingredientPlaceholder(ingredientName);
}

/** Deterministic known-food mapping; unknown titles get a named placeholder. */
export function getRecipeImageSync(title: string, _category?: string): string {
  const t = (title || '').toLowerCase();

  if (/\bnasi goreng\b/.test(t)) return FOOD_IMAGES.nasiGoreng;
  if (/\b(pancake|panekuk)\b/.test(t)) return FOOD_IMAGES.pancake;
  if (/\b(roti|bread|loaf)\b/.test(t)) return FOOD_IMAGES.bread;
  if (/\b(bowl|salad)\b/.test(t)) return FOOD_IMAGES.buddhaBowl;
  if (/\b(risotto|jamur|mushroom)\b/.test(t)) return FOOD_IMAGES.risotto;
  if (/\b(bubur|tinutuan|porridge|mpasi)\b/.test(t)) return FOOD_IMAGES.buburManado;
  if (/\b(cookie|biskuit|kue kering)\b/.test(t)) return FOOD_IMAGES.cookies;
  if (/\b(cendol|dawet)\b/.test(t)) return FOOD_IMAGES.esCendol;
  if (/\b(bolu|cake)\b/.test(t)) return FOOD_IMAGES.boluKukus;
  if (/\b(sup|soup|chowder)\b/.test(t)) return FOOD_IMAGES.cornSoup;
  if (/\b(milkshake|smoothie)\b/.test(t)) return FOOD_IMAGES.milkshake;
  if (/\b(puding|pudding)\b/.test(t)) return FOOD_IMAGES.pudding;

  // Unknown generated dish: show a food-cover image by category rather than a text card.
  if (_category === 'minuman_nutrisi') return FOOD_IMAGES.milkshake;
  if (_category === 'dessert_rendah_gi') return FOOD_IMAGES.pudding;
  if (_category === 'camilan_sehat') return FOOD_IMAGES.cookies;
  return FOOD_IMAGES.nasiGoreng;
}

export async function getRecipeImage(title: string, category?: string): Promise<string> {
  return getRecipeImageSync(title, category);
}

export async function getIngredientThumbnail(ingredientName: string, _index = 0): Promise<string> {
  return getIngredientImageSync(ingredientName);
}
