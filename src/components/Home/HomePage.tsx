import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Leaf, Sparkles, Sprout, UtensilsCrossed } from 'lucide-react';
import { Recipe } from '../../types';
import { useData } from '../../lib/dataContext';
import { useArticles, useCatalog, useLanding } from '../../lib/useContentConfig';
import { FALLBACK_FOOD_IMAGE } from '../../data/homeData';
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
  const { recipes, ready, imagesEnabled } = useData();
  const previews = useMemo(() => recipes.slice(0, 4), [recipes]);
  const { articles: allArticles } = useArticles();
  const { catalog } = useCatalog();
  const { landing } = useLanding();
  const articles = useMemo(() => allArticles.filter((article) => article.published).slice(0, 3), [allArticles]);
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
            <img src="/assets/sorghum/sorghum-field.jpg" alt="Lahan tanaman sorgum" className="w-full h-full object-cover object-center" />
            <div className="absolute bottom-5 left-5 max-w-[240px] rounded bg-[#faf8f2]/95 px-4 py-3 text-xs font-semibold text-[#2d4b37]">Tanaman sorgum, dari lahan lokal menuju meja makan.</div>
          </div>
        </section>
        <section className="bg-[#e9eddf] py-7"><div className="max-w-7xl mx-auto px-5 md:px-8 grid sm:grid-cols-3 gap-5 text-sm font-semibold text-[#315c45]"><span><Sprout className="inline w-5 h-5 mr-2" />Belajar budidaya</span><span><Leaf className="inline w-5 h-5 mr-2" />Kenali manfaatnya</span><span><UtensilsCrossed className="inline w-5 h-5 mr-2" />Nikmati olahannya</span></div></section>
        <section id="sorgum" className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-[.85fr_1.15fr] gap-12 items-start">
            <div className="relative h-80 overflow-hidden rounded-3xl border border-[#cbd9c0] bg-gradient-to-br from-[#dfead5] via-[#eef4e9] to-[#cbdcc0] p-3 shadow-[0_14px_30px_rgba(45,75,55,0.12)] md:p-5 lg:h-[470px]"><div className="pointer-events-none absolute -right-7 -top-7 h-24 w-24 rounded-full border-[10px] border-[#b6cda8]/60" /><div className="pointer-events-none absolute bottom-5 left-5 flex gap-1.5 opacity-70" aria-hidden="true"><span className="h-2.5 w-2.5 rounded-full bg-[#b58a38]" /><span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#b58a38]" /><span className="mt-4 h-2.5 w-2.5 rounded-full bg-[#b58a38]" /><span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#b58a38]" /></div><div className="pointer-events-none absolute right-5 top-5 rounded-full border border-[#78966f]/60 bg-[#f4f7f0]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#315c45]">Sorgum</div><div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-[#f4f7f0]/70 p-2 md:p-4"><img src="/assets/sorghum/sorghum-plant.jpg" alt="Tanaman sorgum" className="max-h-full max-w-full object-contain object-center rounded-xl shadow-[0_8px_18px_rgba(45,75,55,0.12)]" /></div></div>
            <div>
              <p className="text-xs tracking-[.24em] uppercase font-bold text-[#687b4e] mb-4">Mengenal sorgum lebih dekat</p>
              <h2 className="font-serif text-4xl md:text-5xl leading-tight text-[#2d4b37]">Biji kecil dengan peran besar untuk pangan.</h2>
              <p className="mt-5 leading-relaxed text-[#59675a]">Sorgum adalah tanaman serealia berbiji yang dapat dimanfaatkan sebagai bagian dari diversifikasi pangan. Tanaman ini dapat tumbuh di berbagai wilayah dan menjadi pilihan komoditas yang menarik untuk dikembangkan oleh masyarakat.</p>
              <p className="mt-4 leading-relaxed text-[#59675a]">Dalam pengolahan pangan, biji sorgum dapat disosoh dan dimasak seperti beras, sementara tepungnya dapat digunakan untuk kue, roti, biskuit, bubur, camilan, dan berbagai kreasi resep. Sorgum juga secara alami tidak mengandung gluten, sehingga dapat menjadi alternatif bahan bagi orang yang sedang mengeksplorasi pilihan pangan bebas gluten.</p>
              <p className="mt-4 leading-relaxed text-[#59675a]">Agar teksturnya lebih lembut, biji sorgum dapat dicuci lalu direndam selama beberapa jam sebelum dimasak. Dari satu komoditas, kita dapat mengenal banyak bentuk olahan—mulai dari bahan pokok, tepung, sampai camilan siap dinikmati.</p>
              <div className="grid grid-cols-2 gap-5 mt-9">{[['01','Biji dan tepung'],['02','Alternatif pangan lokal'],['03','Secara alami bebas gluten'],['04','Banyak bentuk olahan']].map(([n,t]) => <div key={n} className="border-t-2 border-[#9ca68d] pt-3"><span className="text-2xl font-serif text-[#315c45]">{n}</span><p className="mt-1 font-bold text-[#2d4b37]">{t}</p></div>)}</div>
            </div>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-4">
            {[['Dari lahan', 'Kenali cara tumbuh, perawatan, dan potensi sorgum sebagai komoditas lokal.'], ['Ke dapur', 'Pelajari cara menyiapkan biji dan tepung sorgum untuk kebutuhan sehari-hari.'], ['Menjadi inspirasi', 'Gunakan pengetahuan dan resep SorghumCare untuk membuat olahan yang relevan.']].map(([title, text]) => <div key={title} className="rounded-2xl bg-[#e9eddf] p-5"><h3 className="font-extrabold text-[#2d4b37]">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#59675a]">{text}</p></div>)}
          </div>
        </section>
        <section className="bg-[#eeeee3] py-16"><div className="max-w-7xl mx-auto px-5 md:px-8"><div className="flex justify-between items-end gap-4 mb-8"><div><p className="text-xs tracking-[.24em] uppercase font-bold text-[#687b4e]">Baca dan tumbuh</p><h2 className="font-serif text-4xl mt-2">Artikel budidaya sorgum</h2></div><button onClick={onOpenArticles} className="text-sm font-bold text-[#315c45]">Lihat semua <ChevronRight className="inline w-4 h-4" /></button></div><div className="grid md:grid-cols-3 gap-6">{articles.map(a => <button key={a.id} onClick={() => onOpenArticle?.(a.slug)} className="text-left bg-[#F9F9F7] rounded-xl overflow-hidden hover:-translate-y-1 transition-transform"><img src={a.imageUrl} alt={a.title} className="h-44 w-full object-cover" /><div className="p-5"><span className="text-[10px] uppercase tracking-widest text-[#687b4e] font-bold">{a.category} · {a.readMinutes} menit</span><h3 className="font-extrabold text-2xl mt-2 leading-tight text-[#2d4b37]">{a.title}</h3><p className="mt-3 text-sm text-[#59675a]">{a.excerpt}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#2d4b37]">Baca artikel <ChevronRight className="w-4 h-4" /></span></div></button>)}</div></div></section>
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-16"><div className="flex justify-between items-end gap-4 mb-8"><div><p className="text-xs tracking-[.24em] uppercase font-bold text-[#687b4e]">Ruang produk</p><h2 className="font-serif text-4xl mt-2">Katalog sorgum</h2></div><button onClick={onOpenCatalog} className="text-sm font-bold text-[#315c45]">Jelajahi katalog <ChevronRight className="inline w-4 h-4" /></button></div><div className="grid md:grid-cols-3 gap-6">{catalog.map(p => <article key={p.id} className="border border-[#d5d9cb] rounded-xl p-3"><img src={p.imageUrl} alt={p.name} className="h-48 w-full rounded-lg object-cover" /><div className="p-3"><span className="text-[10px] uppercase tracking-widest text-[#687b4e] font-bold">{p.category}</span><h3 className="font-serif text-2xl mt-1">{p.name}</h3><p className="text-sm text-[#59675a] mt-2">{p.description}</p></div></article>)}</div></section>
        <section className="bg-[#315c45] py-16 text-white"><div className="max-w-7xl mx-auto px-5 md:px-8"><div className="flex justify-between items-end gap-4 mb-7"><div><p className="text-xs tracking-[.24em] uppercase font-bold text-[#cfe1bd]">Dari dapur kita</p><h2 className="font-serif text-4xl mt-2">Preview resep sorgum</h2><p className="mt-2 text-white/75">Temukan inspirasi, lalu gunakan Generate untuk membuat resep yang sesuai kebutuhan Anda.</p></div><button onClick={onStartGenerator} className="hidden sm:block rounded-md bg-[#fdc65c] px-4 py-2 text-sm font-bold text-[#26382c]"><Sparkles className="inline w-4 h-4 mr-1" /> Generate</button></div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{!ready ? [1,2,3,4].map(i => <div key={i} className="h-64 animate-pulse rounded-xl bg-white/10" />) : previews.map(r => <button key={r.id} onClick={() => onViewRecipe(r)} className="text-left bg-white text-[#26382c] rounded-xl overflow-hidden hover:-translate-y-1 transition-transform">{imagesEnabled && <img src={r.imageUrl || FALLBACK_FOOD_IMAGE} alt={r.title} className="h-36 w-full object-cover" />}<div className="p-4"><h3 className="font-bold line-clamp-1">{r.title}</h3><p className="text-xs text-[#59675a] mt-1 line-clamp-2">{r.subtitle}</p></div></button>)}</div></div></section>
        <section className="max-w-3xl mx-auto px-5 py-20 text-center"><BookOpen className="w-10 h-10 mx-auto text-[#687b4e]" /><h2 className="font-serif text-4xl mt-4">Satu bahan, banyak inspirasi.</h2><p className="mt-4 text-[#59675a]">Jelajahi pengetahuan, katalog, dan resep yang membantu sorgum hadir lebih dekat dalam keseharian.</p><button onClick={onStartGenerator} className="mt-7 rounded-md bg-[#315c45] px-6 py-3 text-sm font-bold text-white">Mulai Generate Resep</button></section>
      </main>
    </div>
  );
};
