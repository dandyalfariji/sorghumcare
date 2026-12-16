const RECIPE_IMAGE_BY_SLUG: Record<string, string> = {
  'nasi-goreng-sorghum-ceria-sd-edition': '/assets/recipes/nasi-goreng-sorghum.jpg',
  'pancakes-sorghum-gluten-free': '/assets/recipes/pancake-sorghum.jpg',
  'roti-tawar-biji-sorghum-artisanal': '/assets/recipes/roti-sorghum.jpg',
  'sorghum-power-bowl': '/assets/recipes/healthy-bowl-sorghum.jpg',
  'risotto-jamur-liar-sorghum-creamy': '/assets/recipes/risotto-sorghum.jpg',
  'bubur-tinutuan-sorghum-manado': '/assets/recipes/bubur-sayur-sorghum.jpg',
  'cookies-keping-cokelat-sorghum': '/assets/recipes/cookies-sorghum.jpg',
  'es-cendol-sorghum-nangka-gula-aren': '/assets/recipes/cendol-sorghum.jpg',
  'bolu-kukus-pandan-sorghum-mekar': '/assets/recipes/bolu-kukus-sorghum.jpg',
  'sup-krim-jagung-sorghum-hangat': '/assets/recipes/sup-jagung-sorghum.jpg',
};

const RECIPE_IMAGE_BY_ID: Record<string, string> = {
  'nasi-goreng-sorghum-sd': '/assets/recipes/nasi-goreng-sorghum.jpg',
  'pancakes-sorghum': '/assets/recipes/pancake-sorghum.jpg',
  'rustic-loaf-sorghum': '/assets/recipes/roti-sorghum.jpg',
  'healthy-bowl-sorghum': '/assets/recipes/healthy-bowl-sorghum.jpg',
  'sorghum-mushroom-risotto': '/assets/recipes/risotto-sorghum.jpg',
  'bubur-manado-tinutuan-sorghum': '/assets/recipes/bubur-sayur-sorghum.jpg',
  'sorghum-cookies-chocochip': '/assets/recipes/cookies-sorghum.jpg',
  'es-cendol-dawet-sorghum': '/assets/recipes/cendol-sorghum.jpg',
  'bolu-kukus-sorghum-gula-aren': '/assets/recipes/bolu-kukus-sorghum.jpg',
  'sup-krim-sorghum-jagung': '/assets/recipes/sup-jagung-sorghum.jpg',
};

/** Returns a curated local photo only for known seed recipes. */
export function getCuratedRecipeImage(id?: string | null, slug?: string | null, title?: string | null): string | undefined {
  if (slug && RECIPE_IMAGE_BY_SLUG[slug]) return RECIPE_IMAGE_BY_SLUG[slug];
  if (id && RECIPE_IMAGE_BY_ID[id]) return RECIPE_IMAGE_BY_ID[id];
  const normalized = (title || '').toLowerCase();
  if (normalized.includes('puding')) return '/assets/recipes/puding-pandan-sorghum.jpg';
  if (normalized.includes('bubur') && normalized.includes('ayam')) return '/assets/recipes/bubur-ayam-sorghum.jpg';
  if (normalized.includes('biskuit') || normalized.includes('cookies')) return '/assets/recipes/cookies-sorghum.jpg';
  if (normalized.includes('nasi goreng')) return '/assets/recipes/nasi-goreng-sorghum.jpg';
  if (normalized.includes('pancake')) return '/assets/recipes/pancake-sorghum.jpg';
  if (normalized.includes('risotto')) return '/assets/recipes/risotto-sorghum.jpg';
  if (normalized.includes('cendol') || normalized.includes('dawet')) return '/assets/recipes/cendol-sorghum.jpg';
  if (normalized.includes('bolu')) return '/assets/recipes/bolu-kukus-sorghum.jpg';
  if (normalized.includes('sup') && normalized.includes('jagung')) return '/assets/recipes/sup-jagung-sorghum.jpg';
  return undefined;
}
