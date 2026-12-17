import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock3, Search, Tag } from 'lucide-react';
import { getArticleBySlug, SorghumArticle } from '../../data/contentData';
import { useArticles } from '../../lib/useContentConfig';

export function ArticlesPage({ slug, onBack }: { slug?: string; onBack: () => void }) {
  const { articles, loading } = useArticles();
  const [selected, setSelected] = useState<SorghumArticle | null>(slug ? getArticleBySlug(slug) : null);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (loading) return;
    if (slug) setSelected(articles.find((article) => article.slug === slug) || null);
  }, [loading, articles, slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug, selected?.slug]);

  const published = articles.filter((article) => article.published);
  const categories = ['Semua', ...Array.from(new Set(published.map((article) => article.category)))];
  const visibleArticles = useMemo(() => published.filter((article) => {
    const categoryMatch = activeCategory === 'Semua' || article.category === activeCategory;
    const searchMatch = !query.trim() || `${article.title} ${article.excerpt} ${article.category}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && searchMatch;
  }), [published, activeCategory, query]);

  if (selected) {
    return <ArticleDetail article={selected} allArticles={published} onBack={() => setSelected(null)} onOpenArticle={setSelected} />;
  }

  const featured = visibleArticles[0];
  const remaining = featured ? visibleArticles.slice(1) : [];

  return (
    <div className="page-surface min-h-screen bg-[#f7f8f3] px-5 py-5 pb-28 text-[#1A1C1B] md:px-8">
      <div className="mx-auto max-w-6xl">
        <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37] hover:text-[#687b4e]"><ArrowLeft className="h-4 w-4" /> Kembali</button>

        <section className="rounded-2xl bg-[#163422] p-6 text-white shadow-sm sm:p-7">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-[#cfe1bd]"><BookOpen className="h-4 w-4" /> Ruang belajar sorgum</div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">Panduan sorgum dari benih sampai siap diolah.</h1>
                        <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#d4e2d7]">Baca panduan praktis untuk menanam, merawat, memanen, dan mengolah sorgum sebagai pangan lokal.</p>
          </div>
        </section>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727972]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari panduan sorgum..." className="w-full rounded-xl border border-[#d5d9cb] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#2d4b37]" /></div>
          <div className="flex flex-wrap gap-2">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${activeCategory === category ? 'bg-[#2d4b37] text-white' : 'border border-[#d5d9cb] bg-white text-[#424843]'}`}>{category}</button>)}</div>
        </div>

        {featured && <section className="mt-10">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Panduan pilihan</p>
          <button onClick={() => setSelected(featured)} className="group grid w-full overflow-hidden rounded-3xl border border-[#d5d9cb] bg-white text-left shadow-[0_12px_30px_rgba(45,75,55,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(45,75,55,0.12)] md:grid-cols-[1.08fr_.92fr]">
            <div className="relative min-h-64 overflow-hidden md:min-h-[25rem]"><img src={featured.imageUrl} alt={featured.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-5 top-5 rounded-full bg-[#f7f8f3]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#2d4b37]">{featured.category}</span></div>
            <div className="flex flex-col justify-center p-6 md:p-10"><ArticleMeta article={featured} /><h2 className="mt-4 text-2xl font-extrabold leading-tight text-[#2d4b37] md:text-3xl">{featured.title}</h2><p className="mt-4 line-clamp-3 leading-relaxed text-[#59675a]">{featured.excerpt}</p><span className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37]">Baca panduan <ArrowRight className="h-4 w-4" /></span></div>
          </button>
        </section>}

        <section className="mt-12">
          <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Koleksi panduan</p><h2 className="mt-2 text-3xl font-extrabold text-[#2d4b37]">Pelajari langkah berikutnya</h2></div><span className="text-sm text-[#727972]">{visibleArticles.length} artikel</span></div>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {remaining.map((article) => <ArticleCard key={article.id} article={article} onOpen={() => setSelected(article)} />)}
          </div>
          {!visibleArticles.length && <div className="mt-8 rounded-2xl border border-dashed border-[#c2c8c0] bg-white p-12 text-center text-[#59675a]">Panduan yang dicari belum ditemukan.</div>}
        </section>
      </div>
    </div>
  );
}

function ArticleMeta({ article }: { article: SorghumArticle }) {
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-[#727972]"><span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4 text-[#687b4e]" /> {article.readMinutes} menit baca</span>{article.publishedAt && <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-[#687b4e]" /> {article.publishedAt}</span>}</div>;
}

function ArticleCard({ article, onOpen }: { article: SorghumArticle; onOpen: () => void; key?: React.Key }) {
  return <button onClick={onOpen} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d5d9cb] bg-white text-left shadow-[0_8px_24px_rgba(45,75,55,0.05)] transition-all hover:-translate-y-1 hover:border-[#a9bd98] hover:shadow-[0_18px_36px_rgba(45,75,55,0.13)]">
    <div className="relative h-40 overflow-hidden bg-[#e9eddf]"><img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /><div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1e3828]/60 to-transparent" /><span className="absolute left-3 top-3 rounded-full bg-[#f7f8f3]/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-[#2d4b37]">{article.category}</span><span className="absolute bottom-3 left-3 text-[11px] font-bold text-white">Panduan praktis sorghum</span></div>
    <div className="flex flex-1 flex-col p-4"><ArticleMeta article={article} /><h3 className="mt-2 text-base font-extrabold leading-tight text-[#2d4b37]">{article.title}</h3><p className="mt-2 line-clamp-3 text-xs leading-6 text-[#59675a]">{article.excerpt}</p><div className="mt-4 flex items-center justify-between border-t border-[#edf0e9] pt-3 text-[11px] font-bold text-[#687b4e]"><span>{article.sections.length} topik pembahasan</span><span className="inline-flex items-center gap-1 text-xs text-[#2d4b37]">Baca artikel <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span></div></div>
  </button>;
}

function ArticleDetail({ article, allArticles, onBack, onOpenArticle }: { article: SorghumArticle; allArticles: SorghumArticle[]; onBack: () => void; onOpenArticle: (article: SorghumArticle) => void }) {
  const related = allArticles.filter((item) => item.id !== article.id && item.category === article.category).slice(0, 2);
  return <div className="relative min-h-screen overflow-hidden bg-[#eef1e8] px-5 py-7 pb-28 text-[#1A1C1B] md:px-8 text-sm">
    <div className="pointer-events-none absolute -left-32 top-40 h-80 w-80 rounded-full bg-[#d9e8cf]/70 blur-3xl" />
    <div className="pointer-events-none absolute -right-40 top-[36rem] h-[28rem] w-[28rem] rounded-full bg-[#dfe8d1]/80 blur-3xl" />
    <article className="relative mx-auto max-w-5xl">
      <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#cbd8c1] bg-white/75 px-4 py-2 text-sm font-bold text-[#2d4b37] shadow-sm backdrop-blur hover:bg-white"><ArrowLeft className="h-4 w-4" /> Semua Artikel</button>
      <header className="relative overflow-hidden rounded-3xl border border-white/80 bg-[#f8faf5]/95 p-4 shadow-[0_18px_45px_rgba(45,75,55,0.09)] backdrop-blur md:p-6 lg:grid lg:grid-cols-[1.08fr_.92fr] lg:items-stretch lg:gap-6">
        <div className="pointer-events-none absolute -left-12 -top-16 h-40 w-40 rounded-full border-[18px] border-[#dce9d3]/65" />
        <div className="relative flex flex-col justify-center px-2 py-4 text-left md:px-4 md:py-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[.18em] text-[#687b4e]"><span className="rounded-full bg-[#e3eddc] px-3 py-1">{article.category}</span><span className="h-1 w-1 rounded-full bg-[#91ad76]" /><span>Panduan SorghumCare</span></div>
          <h1 className="mt-4 max-w-3xl text-2xl font-extrabold leading-[1.12] text-[#2d4b37] md:text-3xl lg:text-4xl">{article.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#4f6254] md:text-base">{article.excerpt}</p>
          <div className="mt-6"><ArticleMeta article={article} /></div>
          <div className="mt-7 border-t border-[#dbe4d4] pt-5"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#78906c]">Cakupan pembahasan</p><div className="mt-3 flex flex-wrap gap-2">{article.sections.slice(0, 3).map((section, index) => <a key={section.heading} href={`#section-${index}`} className="inline-flex items-center gap-2 rounded-full border border-[#d3dfca] bg-white/80 px-3 py-2 text-xs font-bold text-[#425846] transition hover:border-[#91ad76] hover:bg-white"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#dce9d3] text-[10px] text-[#4f704d]">{index + 1}</span>{section.heading}</a>)}</div></div>
        </div>
        <figure className="relative min-h-64 overflow-hidden rounded-2xl border-4 border-white bg-[#dfe8d6] shadow-[0_14px_30px_rgba(45,75,55,0.15)] lg:min-h-[24rem]"><img src={article.imageUrl} alt={article.title} className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#163422]/65 via-transparent to-transparent" /><figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-white"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#d7e9cb]">Dari lahan menuju panen</p><p className="mt-1 text-xs font-bold">Foto · {article.category}</p></div><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur"><BookOpen className="h-4 w-4" /></span></figcaption></figure>
      </header>
      <div className="mx-auto mt-8 grid max-w-4xl gap-6 lg:grid-cols-[.68fr_1.32fr]">
        <aside className="h-fit rounded-3xl border border-[#cbd8c1] bg-[#e4eddc] p-5 shadow-[0_12px_30px_rgba(45,75,55,0.07)] lg:sticky lg:top-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#4f704d]">Di panduan ini</p><p className="mt-2 text-sm leading-6 text-[#596b59]">Ikuti pembahasan berikut untuk memahami artikel secara bertahap.</p><div className="mt-5 space-y-2">{article.sections.map((section, index) => <a key={section.heading} href={`#section-${index}`} className="group flex gap-3 rounded-xl bg-white/65 p-3 text-sm font-bold leading-5 text-[#424843] transition hover:bg-white hover:text-[#315c45]"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#c9ddb9] text-[11px] text-[#315c45]">{index + 1}</span>{section.heading}<CheckCircle2 className="ml-auto mt-1 h-4 w-4 shrink-0 text-[#89a478] opacity-0 transition group-hover:opacity-100" /></a>)}</div>{article.tags && <div className="mt-6 border-t border-[#c5d5ba] pt-5"><div className="flex flex-wrap gap-2">{article.tags.map((tag) => <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-xs font-bold text-[#315c45]"><Tag className="h-3 w-3" />{tag}</span>)}</div></div>}</aside>
        <div className="rounded-3xl border border-[#e0e6da] bg-[#fffefa] p-4 shadow-[0_16px_38px_rgba(45,75,55,0.07)] md:p-6"><div className="mb-5 rounded-2xl border-l-4 border-[#91ad76] bg-[#eef4e8] px-4 py-3"><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#687b4e]">Ringkasan panduan</p><p className="mt-2 text-sm leading-6 text-[#4f6254]">Baca setiap bagian secara berurutan dan gunakan daftar isi untuk kembali ke topik yang ingin dipelajari.</p></div><div className="space-y-3">{article.sections.map((section, index) => <section id={`section-${index}`} key={section.heading} className="scroll-mt-8 rounded-2xl border border-[#e4e9df] bg-[#fbfcf8] p-4 transition hover:border-[#bfd2b2] hover:shadow-sm md:p-5"><div className="flex items-start gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dce9d3] text-xs font-extrabold text-[#4f704d]">{String(index + 1).padStart(2, '0')}</span><div><h2 className="text-lg font-extrabold leading-snug text-[#2d4b37] md:text-xl">{section.heading}</h2><p className="mt-3 text-sm leading-7 text-[#59675a]">{section.body}</p></div></div></section>)}</div></div>
      </div>
      {related.length > 0 && <section className="mx-auto mt-12 max-w-5xl rounded-[2rem] border border-[#d5dfcd] bg-[#f8faf5]/90 p-6 shadow-sm md:p-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Lanjut membaca</p><div className="mt-5 grid gap-5 md:grid-cols-2">{related.map((item) => <ArticleCard key={item.id} article={item} onOpen={() => onOpenArticle(item)} />)}</div></section>}
    </article>
  </div>;
}
