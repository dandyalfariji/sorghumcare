import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Leaf, Package } from 'lucide-react';
import { useCatalog } from '../../lib/useContentConfig';

export function CatalogPage({ onBack, onOpenProduct }: { onBack: () => void; onOpenProduct: (id: string) => void }) {
  const { catalog } = useCatalog();
  const categories = ['Semua', ...Array.from(new Set(catalog.map((product) => product.category)))];
  const [activeCategory, setActiveCategory] = useState('Semua');
  const visibleProducts = useMemo(
    () => activeCategory === 'Semua'
      ? catalog
      : catalog.filter((product) => product.category === activeCategory),
    [catalog, activeCategory],
  );
  const featured = catalog[0];

  return (
    <div className="min-h-screen bg-[#F9F9F7] px-5 md:px-8 py-5 pb-28 text-[#1A1C1B]">
      <div className="max-w-6xl mx-auto">
        <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37] hover:text-[#687b4e]">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <section className="relative overflow-hidden rounded-2xl bg-[#163422] p-6 text-white shadow-sm sm:p-7">
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 text-[#cfe1bd] text-xs font-bold uppercase tracking-[.22em]"><Package className="w-4 h-4" /> Ruang produk</div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">Katalog Produk Sorgum</h1>
                        <p className="mt-2 max-w-xl text-xs sm:text-sm text-[#d4e2d7] leading-relaxed">Kenali berbagai bentuk sorgum dan inspirasi olahannya—dari biji pangan hingga produk siap dinikmati.</p>
          </div>
          <div className="absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-[#687b4e]/50" />
          <div className="absolute right-10 top-10 h-24 w-24 rounded-full border border-white/20" />
        </section>

        <section className="grid sm:grid-cols-3 gap-3 my-8">
          {[
            ['01', 'Bahan pangan lokal'],
            ['02', 'Banyak kemungkinan olahan'],
            ['03', 'Untuk inspirasi harian'],
          ].map(([number, label]) => (
            <div key={number} className="rounded-2xl border border-[#d5d9cb] bg-white px-5 py-4 flex items-center gap-3">
              <span className="text-xl font-extrabold text-[#687b4e]">{number}</span><span className="text-sm font-bold text-[#2d4b37]">{label}</span>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-[#d5d9cb] bg-white p-4 md:p-5 mb-10 flex flex-col md:flex-row gap-5 items-center">
          <img src={featured.imageUrl} alt={featured.name} className="w-full md:w-56 h-44 rounded-xl object-cover" />
          <div className="flex-1">
            <span className="text-[10px] uppercase tracking-[.2em] font-bold text-[#687b4e]">Produk unggulan</span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#2d4b37]">{featured.name}</h2>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#59675a]">{featured.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">{featured.highlights.slice(0, 3).map((item) => <span key={item} className="rounded-full bg-[#e9eddf] px-3 py-1 text-xs font-bold text-[#2d4b37]">{item}</span>)}</div>
          </div>
          <ChevronRight className="hidden md:block w-6 h-6 text-[#9ca68d]" />
        </section>

        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Filter kategori produk">
          {categories.map((category) => (
            <button key={category} onClick={() => setActiveCategory(category)} role="tab" aria-selected={activeCategory === category}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${activeCategory === category ? 'bg-[#2d4b37] text-white' : 'bg-white border border-[#d5d9cb] text-[#424843] hover:border-[#2d4b37]'}`}>
              {category}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleProducts.map((product) => (
            <article key={product.id} onClick={() => onOpenProduct(product.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onOpenProduct(product.id); }} role="button" tabIndex={0} className="group overflow-hidden rounded-2xl border border-[#d5d9cb] bg-white transition-all hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(45,75,55,0.10)] cursor-pointer">
              <div className="relative"><img src={product.imageUrl} alt={product.name} className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-4 top-4 rounded-full bg-[#F9F9F7]/95 px-3 py-1 text-[10px] uppercase tracking-widest font-bold text-[#2d4b37]">{product.category}</span></div>
              <div className="p-5"><h2 className="text-2xl font-extrabold text-[#2d4b37]">{product.name}</h2><p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#59675a]">{product.description}</p><ul className="mt-4 space-y-2">{product.highlights.slice(0, 2).map((item) => <li key={item} className="flex items-center gap-2 text-sm text-[#424843]"><Check className="w-4 h-4 text-[#687b4e]" />{item}</li>)}</ul><div className="mt-5 flex items-center gap-2 text-xs font-bold text-[#687b4e]"><Leaf className="w-4 h-4" /> Lihat detail produk</div></div>
            </article>
          ))}
        </div>
      </div>

    </div>
  );
}
