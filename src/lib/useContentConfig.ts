import { useEffect, useState } from 'react'
import { getAdminConfigValue } from './supabase'
import { ARTICLE_SEEDS, PRODUCT_CATALOG, CatalogProduct, SorghumArticle } from '../data/contentData'

export interface LandingContent {
  heroTitle: string
  heroSubtitle: string
  primaryCtaLabel: string
  heroImageUrl: string
}

export const CONTENT_KEYS = {
  articles: 'sorghum_articles',
  catalog: 'sorghum_catalog',
  landing: 'sorghum_landing',
} as const

export const LANDING_DEFAULTS: LandingContent = {
  heroTitle: 'Mengenal sorgum, merawat potensinya.',
  heroSubtitle:
    'SorghumCare adalah ruang belajar dan inspirasi untuk memahami sorgum dari lahan sampai meja makan—melalui pengetahuan, produk, dan resep yang relevan.',
  primaryCtaLabel: 'Mulai belajar',
  heroImageUrl: '/assets/sorghum/Sorghum-Landscape-1024x683.jpg',
}

export function normalizeArticles(value: unknown): SorghumArticle[] {
  if (!Array.isArray(value) || !value.length) return ARTICLE_SEEDS

  // Konten dari admin config tetap dipakai, tetapi artikel bawaan terbaru tidak
  // hilang ketika config lama di Supabase masih menyimpan daftar sebelumnya.
  const merged = new Map<string, SorghumArticle>()
  for (const article of ARTICLE_SEEDS) merged.set(article.id, article)
  for (const article of value as SorghumArticle[]) {
    if (article && typeof article.id === 'string') {
      const seed = ARTICLE_SEEDS.find((item) => item.id === article.id)
      // Keep editable remote copy, but always use the reviewed local cover asset
      // so stale admin config cannot reintroduce an unrelated/duplicate image.
      merged.set(article.id, seed ? { ...article, imageUrl: seed.imageUrl } : article)
    }
  }
  return Array.from(merged.values())
}

export function normalizeCatalog(value: unknown): CatalogProduct[] {
  return Array.isArray(value) && value.length ? (value as CatalogProduct[]) : PRODUCT_CATALOG
}

export function normalizeLanding(value: unknown): LandingContent {
  if (!value || typeof value !== 'object') return LANDING_DEFAULTS
  const raw = value as Partial<LandingContent>
  return {
    heroTitle:
      typeof raw.heroTitle === 'string' && raw.heroTitle.trim() ? raw.heroTitle : LANDING_DEFAULTS.heroTitle,
    heroSubtitle:
      typeof raw.heroSubtitle === 'string' && raw.heroSubtitle.trim()
        ? raw.heroSubtitle
        : LANDING_DEFAULTS.heroSubtitle,
    primaryCtaLabel:
      typeof raw.primaryCtaLabel === 'string' && raw.primaryCtaLabel.trim()
        ? raw.primaryCtaLabel
        : LANDING_DEFAULTS.primaryCtaLabel,
    heroImageUrl:
      typeof raw.heroImageUrl === 'string' && raw.heroImageUrl.trim()
        ? raw.heroImageUrl
        : LANDING_DEFAULTS.heroImageUrl,
  }
}

function useConfig<T>(key: string, fallback: T, normalize: (value: unknown) => T) {
  const [value, setValue] = useState<T>(fallback)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    getAdminConfigValue(key).then((raw) => {
      if (!active) return
      setValue(normalize(raw))
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [key])
  return { value, loading }
}

export function useArticles() {
  const { value, loading } = useConfig(CONTENT_KEYS.articles, ARTICLE_SEEDS, normalizeArticles)
  return { articles: value, loading }
}

export function useCatalog() {
  const { value, loading } = useConfig(CONTENT_KEYS.catalog, PRODUCT_CATALOG, normalizeCatalog)
  return { catalog: value, loading }
}

export function useLanding() {
  const { value, loading } = useConfig(CONTENT_KEYS.landing, LANDING_DEFAULTS, normalizeLanding)
  return { landing: value, loading }
}
