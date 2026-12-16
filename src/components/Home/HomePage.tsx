import React, { useMemo, useRef } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Sparkles, UtensilsCrossed } from 'lucide-react';
import { Recipe } from '../../types';
import { useData } from '../../lib/dataContext';
import { useArticles, useCatalog, useLanding } from '../../lib/useContentConfig';
import { BrandMark } from '../BrandMark';

interface HomePageProps {
  onOpenProfile: () => void;
  onOpenSearch: () => void;
  onSelectCategory: (categoryKey: string) => void;
  onViewRecipe: (recipe: Recipe) => void;
  onOpenVideoTutorial: (tutorial: any) => void;
  onStartGenerator: () => void;
  onOpenLearn?: () => void;
  onOpenArticles?: () => void;
  onOpenArticle?: (slug: string) => void;
  onOpenCatalog?: () => void;
  isGoogleUser?: boolean;
  hasAccount?: boolean;
  googleDisplayName?: string;
  googleAvatarUrl?: string | null;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenProfile, onOpenSearch, onViewRecipe, onStartGenerator, onOpenArticles, onOpenArticle, onOpenCatalog,
  hasAccount = false, googleDisplayName,
}) => {
  const { recipes, ready } = useData();
  const previews = useMemo(() => recipes.slice(0, 4), [recipes]);
  const { articles: allArticles } = useArticles();
  const { catalog } = useCatalog();
  const { landing } = useLanding();
  const articles = useMemo(() => allArticles.filter((article) => article.published), [allArticles]);
  const articleCarouselRef = useRef<HTMLDivElement>(null);
  const catalogCarouselRef = useRef<HTMLDivElement>(null);
  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, direction: -1 | 1) => {
    const track = ref.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(track.clientWidth * 0.82, 280), behavior: 'smooth' });
  };
  return (
    <div className="min-h-screen bg-[#f2f6ec] text-[#1A1C1B] pb-24 font-['Manrope',sans-serif]">
      <header className="sticky top-0 z-40 bg-[#F9F9F7]/95 backdrop-blur border-b border-[#c2c8c0]/60">
        <div className="max-w-7xl mx-auto px-5 md:px-8 min-h-[72px] flex items-center justify-between gap-4">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-left">
            <BrandMark compact />
            <span className="block ml-10 text-[9px] tracking-[.25em] text-[#727972]">KENALI · RAWAT · OLAH</span>
          </button>
          <button onClick={onOpenProfile} className="rounded-full bg-[#e2e3e1] px-3 py-2 text-xs font-bold text-[#2d4b37]">{hasAccount ? (googleDisplayName || 'Profil') : 'Masuk'}</button>
        </div>
      </header>

      <main>
        <section id="tentang" className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs tracking-[.24em] uppercase font-bold text-[#687b4e] mb-5">Pangan lokal, inspirasi baru</p>
            <h1 className="font-sans text-5xl md:text-7xl font-extrabold leading-[.98] tracking-tight text-[#2d4b37]">{landing.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#424843]">{landing.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3"><button onClick={onOpenArticles} className="rounded-md bg-[#2d4b37] px-5 py-3 text-sm font-bold text-white">{landing.primaryCtaLabel} <ArrowRight className="inline w-4 h-4 ml-1" /></button><button onClick={onStartGenerator} className="rounded-md border border-[#2d4b37] px-5 py-3 text-sm font-bold text-[#2d4b37]">Coba Generate Resep</button></div>
          </div>
          <div className="relative h-[380px] md:h-[500px] overflow-hidden rounded-[140px_18px_18px_18px] bg-[#dce3cf]">
            <img src="/assets/sorghum/sorghum-field.jpg" alt="Lahan tanaman sorghum" className="w-full h-full object-cover object-center" />
            <div className="absolute bottom-5 left-5 max-w-[240px] rounded bg-[#faf8f2]/95 px-4 py-3 text-xs font-semibold text-[#2d4b37]">Tanaman sorghum, dari lahan lokal menuju meja makan.</div>
          </div>
        </section>

        <section id="sorghum" className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-[.85fr_1.15fr] gap-12 items-center">
            <div className="relative h-80 overflow-hidden rounded-3xl border border-[#cbd9c0] bg-gradient-to-br from-[#dfead5] via-[#eef4e9] to-[#cbdcc0] p-3 shadow-[0_14px_30px_rgba(45,75,55,0.12)] md:p-5 lg:h-[470px]"><div className="pointer-events-none absolute -right-7 -top-7 h-24 w-24 rounded-full border-[10px] border-[#b6cda8]/60" /><div className="pointer-events-none absolute bottom-5 left-5 flex gap-1.5 opacity-70" aria-hidden="true"><span className="h-2.5 w-2.5 rounded-full bg-[#b58a38]" /><span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#b58a38]" /><span className="mt-4 h-2.5 w-2.5 rounded-full bg-[#b58a38]" /><span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#b58a38]" /></div><div className="pointer-events-none absolute right-5 top-5 rounded-full border border-[#78966f]/60 bg-[#f4f7f0]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#315c45]">Sorghum</div><div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-[#f4f7f0]/70 p-2 md:p-4"><img src="/assets/sorghum/sorghum-plant.jpg" alt="Tanaman sorghum" className="max-h-full max-w-full object-contain object-center rounded-xl shadow-[0_8px_18px_rgba(45,75,55,0.12)]" /></div></div>
            <div>
              <p className="text-xs tracking-[.24em] uppercase font-bold text-[#687b4e] mb-4">Mengenal sorghum lebih dekat</p>
              <h2 className="font-serif text-4xl md:text-5xl leading-tight text-[#2d4b37]">Biji kecil dengan perjalanan panjang menuju pangan.</h2>
              <p className="mt-5 max-w-2xl leading-relaxed text-[#59675a]">Sorghum adalah tanaman serealia yang dapat mendukung diversifikasi pangan. Kenali perjalanannya secara sederhana: tumbuh di lahan, dipanen sebagai biji, lalu diolah menjadi bahan pangan sehari-hari.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[['01', 'Tanaman tangguh', 'Tumbuh sebagai komoditas lokal dengan potensi pemanfaatan yang luas.'], ['02', 'Biji serbaguna', 'Bisa disiapkan sebagai biji, beras sorghum, atau tepung.'], ['03', 'Siap dieksplorasi', 'Dapat diolah menjadi makanan pokok, kue, bubur, dan camilan.']].map(([number, title, text]) => <div key={number} className="rounded-2xl border border-[#d5e1cc] bg-white/75 p-4"><span className="text-xs font-extrabold tracking-[.16em] text-[#687b4e]">{number}</span><h3 className="mt-2 font-extrabold text-[#2d4b37]">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#59675a]">{text}</p></div>)}
              </div>
              <div className="mt-7"><button onClick={onOpenArticles} className="inline-flex items-center gap-1 text-sm font-bold text-[#2d4b37] hover:text-[#687b4e]">Baca panduan sorghum <ArrowRight className="h-4 w-4" /></button></div>
            </div>
          </div>
        </section>
        <section className="overflow-hidden bg-[#eeeee3] py-16">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[.24em] text-[#687b4e]">Baca dan tumbuh</p><h2 className="mt-2 font-serif text-4xl">Artikel budidaya sorghum</h2></div>
              <button onClick={onOpenArticles} className="self-end text-sm font-bold text-[#315c45]">Lihat semua <ChevronRight className="inline h-4 w-4" /></button>
            </div>
            <div className="relative px-0 sm:px-12">
              <button type="button" onClick={() => scrollCarousel(articleCarouselRef, -1)} aria-label="Artikel sebelumnya" className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#c6cdbd] bg-white text-[#315c45] shadow-sm transition-colors hover:bg-[#315c45] hover:text-white sm:flex"><ChevronLeft className="h-5 w-5" /></button>
              <div ref={articleCarouselRef} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {articles.map((article) => <button key={article.id} onClick={() => onOpenArticle?.(article.slug)} className="group w-[85%] shrink-0 snap-start overflow-hidden rounded-xl bg-[#F9F9F7] text-left transition-transform hover:-translate-y-1 sm:w-[47%] lg:w-[31.5%]"><div className="overflow-hidden"><img src={article.imageUrl} alt={article.title} className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div><div className="p-5"><span className="text-[10px] font-bold uppercase tracking-widest text-[#687b4e]">{article.category} · {article.readMinutes} menit</span><h3 className="mt-2 line-clamp-2 font-extrabold text-2xl leading-tight text-[#2d4b37]">{article.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#59675a]">{article.excerpt}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#2d4b37]">Baca artikel <ChevronRight className="h-4 w-4" /></span></div></button>)}
              </div>
              <button type="button" onClick={() => scrollCarousel(articleCarouselRef, 1)} aria-label="Artikel berikutnya" className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#c6cdbd] bg-white text-[#315c45] shadow-sm transition-colors hover:bg-[#315c45] hover:text-white sm:flex"><ChevronRight className="h-5 w-5" /></button>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl overflow-hidden px-5 py-16 md:px-8">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-bold uppercase tracking-[.24em] text-[#687b4e]">Ruang produk</p><h2 className="mt-2 font-serif text-4xl">Katalog sorghum</h2></div>
            <button onClick={onOpenCatalog} className="self-end text-sm font-bold text-[#315c45]">Jelajahi katalog <ChevronRight className="inline h-4 w-4" /></button>
          </div>
          <div className="relative px-0 sm:px-12">
            <button type="button" onClick={() => scrollCarousel(catalogCarouselRef, -1)} aria-label="Produk sebelumnya" className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#c6cdbd] bg-white text-[#315c45] shadow-sm transition-colors hover:bg-[#315c45] hover:text-white sm:flex"><ChevronLeft className="h-5 w-5" /></button>
            <div ref={catalogCarouselRef} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {catalog.map((product) => <button key={product.id} onClick={onOpenCatalog} className="group w-[82%] shrink-0 snap-start rounded-2xl border border-[#d5d9cb] bg-white p-3 text-left transition-all hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(45,75,55,0.10)] sm:w-[46%] lg:w-[31.5%]"><div className="flex h-52 items-center justify-center overflow-hidden rounded-xl border border-[#e5e8df] bg-[#f4f6f0] p-3"><img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.02]" /></div><div className="p-3"><span className="text-[10px] font-bold uppercase tracking-widest text-[#687b4e]">{product.category}</span><h3 className="mt-1 line-clamp-2 font-serif text-2xl text-[#2d4b37]">{product.name}</h3><p className="mt-2 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-[#59675a]">{product.description}</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#315c45]">Lihat detail <ArrowRight className="h-3.5 w-3.5" /></span></div></button>)}
            </div>
            <button type="button" onClick={() => scrollCarousel(catalogCarouselRef, 1)} aria-label="Produk berikutnya" className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#c6cdbd] bg-white text-[#315c45] shadow-sm transition-colors hover:bg-[#315c45] hover:text-white sm:flex"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </section>
        <section className="bg-[#e5ede1] py-16 text-[#2d4b37]"><div className="max-w-7xl mx-auto px-5 md:px-8"><div className="flex justify-between items-end gap-4 mb-7"><div><p className="text-xs tracking-[.24em] uppercase font-bold text-[#687b4e]">Dari dapur kita</p><h2 className="font-serif text-4xl mt-2">Preview resep sorghum</h2><p className="mt-2 text-[#59675a]">Temukan inspirasi, lalu gunakan Generate untuk membuat resep yang sesuai kebutuhan Anda.</p></div><button onClick={onStartGenerator} className="hidden sm:block rounded-md bg-[#e8b84a] px-4 py-2 text-sm font-bold text-[#26382c]"><Sparkles className="inline w-4 h-4 mr-1" /> Generate</button></div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{!ready ? [1,2,3,4].map(i => <div key={i} className="h-72 animate-pulse rounded-xl bg-[#cbdac8]" />) : previews.map(r => <button key={r.id} onClick={() => onViewRecipe(r)} className="group text-left bg-white text-[#26382c] rounded-xl overflow-hidden hover:-translate-y-1 transition-all hover:shadow-[0_16px_34px_rgba(45,75,55,.14)]"><div className="relative h-44 overflow-hidden bg-[#e9eddf]">{r.imageUrl ? <img src={r.imageUrl} alt={r.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-[#687b4e]"><UtensilsCrossed className="h-8 w-8" /></div>}<span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#315c45]">{r.dishCategory}</span></div><div className="p-4"><h3 className="font-bold line-clamp-2 leading-snug">{r.title}</h3><p className="text-xs text-[#59675a] mt-2 line-clamp-2 leading-relaxed">{r.subtitle}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#315c45]">Lihat resep <ArrowRight className="h-3.5 w-3.5" /></span></div></button>)}</div></div></section>
        <section className="border-t border-[#d5e1cc] bg-[#f2f6ec] px-5 py-14 sm:py-20"><div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-[#163422] px-6 py-10 text-center text-white shadow-[0_18px_40px_rgba(45,75,55,0.16)] sm:px-12 sm:py-14"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8b84a] text-[#26382c]"><BookOpen className="h-7 w-7" /></div><p className="mt-5 text-xs font-bold uppercase tracking-[.24em] text-[#c9d8bd]">Langkah berikutnya</p><h2 className="mt-3 font-serif text-3xl leading-tight sm:text-5xl">Satu bahan, banyak inspirasi.</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#d4e2d7] sm:text-base">Jelajahi pengetahuan, katalog, dan resep yang membantu sorghum hadir lebih dekat dalam keseharian.</p><button onClick={onStartGenerator} className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#e8b84a] px-6 py-3 text-sm font-bold text-[#26382c] transition-colors hover:bg-[#f4c866]">Mulai Generate Resep <ArrowRight className="h-4 w-4" /></button></div></section>
      </main>
    </div>
  );
};
