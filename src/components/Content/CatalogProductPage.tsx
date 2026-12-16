import React from 'react';
import { ArrowLeft, Check, Package, Sparkles } from 'lucide-react';
import { CatalogProduct } from '../../data/contentData';

export function CatalogProductPage({ product, onBack }: { product: CatalogProduct; onBack: () => void }) {
  const paragraphs = product.description
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F9F9F7] px-4 py-6 pb-28 text-[#1A1C1B] sm:px-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-6xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d5d9cb] bg-white px-4 py-2 text-sm font-bold text-[#2d4b37] shadow-sm transition-colors hover:border-[#2d4b37] hover:bg-[#e9eddf]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke katalog
        </button>

        <main className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section className="overflow-hidden rounded-3xl border border-[#d5d9cb] bg-white shadow-[0_12px_35px_rgba(45,75,55,0.08)] lg:sticky lg:top-6">
            <div className="relative flex min-h-[22rem] items-center justify-center bg-[#eef1e9] p-6 sm:min-h-[28rem] md:p-10">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="relative z-10 max-h-[26rem] w-full object-contain drop-shadow-[0_16px_18px_rgba(45,75,55,0.14)]"
              />
            </div>
            <div className="flex items-center gap-3 border-t border-[#e2e3e1] px-5 py-4 text-sm font-semibold text-[#59675a] md:px-7">
              <Package className="h-4 w-4 text-[#687b4e]" />
              <span>Informasi kemasan</span>
              {product.weight && <span className="ml-auto text-[#2d4b37]">{product.weight}</span>}
            </div>
          </section>

          <article className="rounded-3xl border border-[#d5d9cb] bg-white p-6 shadow-[0_12px_35px_rgba(45,75,55,0.08)] sm:p-8 md:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#e9eddf] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[.16em] text-[#2d4b37]">
                {product.category}
              </span>
              <span className="text-xs font-semibold text-[#9aa397]">Katalog SorghumCare</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#2d4b37] sm:text-4xl md:text-5xl">
              {product.name}
            </h1>
            <div className="mt-5 h-1 w-16 rounded-full bg-[#687b4e]" />

            <section className="mt-8">
              <div className="mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#687b4e]" />
                <h2 className="text-lg font-extrabold text-[#2d4b37]">Tentang produk</h2>
              </div>
              <div className="space-y-4 text-[15px] leading-7 text-[#59675a]">
                {paragraphs.map((paragraph, index) => <p key={`${product.id}-paragraph-${index}`}>{paragraph}</p>)}
              </div>
            </section>

            <section className="mt-8 border-t border-[#e2e3e1] pt-7">
              <h2 className="text-lg font-extrabold text-[#2d4b37]">Informasi produk</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 rounded-xl bg-[#f5f7f2] px-3 py-3 text-sm font-semibold leading-5 text-[#424843]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#687b4e]" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <p className="mt-8 rounded-2xl border border-[#dce6d3] bg-[#e9eddf] p-4 text-sm leading-6 text-[#2d4b37]">
              Halaman ini hanya menampilkan informasi produk. Tidak tersedia fitur checkout atau pembelian langsung.
            </p>
          </article>
        </main>
      </div>
    </div>
  );
}
