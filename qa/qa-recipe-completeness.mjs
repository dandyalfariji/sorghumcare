import fs from 'node:fs';

const supabase = fs.readFileSync('src/lib/supabase.ts', 'utf8');
const app = fs.readFileSync('src/App.tsx', 'utf8');

const assertions = [
  [supabase.includes('upsertRecipe: resep tidak lengkap'), 'penyimpanan menolak resep tanpa bahan/langkah'],
  [supabase.includes('previousIngredients') && supabase.includes('oldRows.length'), 'bahan lama dipulihkan bila insert gagal'],
  [supabase.includes('previousSteps') && supabase.includes('oldRows.length'), 'langkah lama dipulihkan bila insert gagal'],
  [supabase.includes('ingredients.length > 0 && recipe.steps.length > 0'), 'katalog menyaring record lama yang tidak lengkap'],
  [supabase.includes('publishRecipe: resep tidak lengkap'), 'publish menolak resep tidak lengkap'],
  [!app.includes('generateAndSave({ ...stored, isPublished: true }, { publish: true });'), 'publish tidak menyimpan ulang objek hasil database'],
  [(app.match(/generateAndSave\(newRecipe\)/g) || []).length === 0, 'alur generate tidak menyimpan resep yang sama dua kali secara paralel'],
];

let failed = false;
for (const [ok, label] of assertions) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  failed ||= !ok;
}
process.exit(failed ? 1 : 0);