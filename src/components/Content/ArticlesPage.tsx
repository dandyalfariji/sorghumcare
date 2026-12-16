import React, { useEffect, useMemo, useState } from 'react';
import { getAdminConfigValue } from '../../lib/supabase';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock3, Search, Tag } from 'lucide-react';
import { ARTICLE_SEEDS, getArticleBySlug, SorghumArticle } from '../../data/contentData';

export function ArticlesPage({ slug, onBack }: { slug?: string; onBack: () => void }) {
  const [articles, setArticles] = useState(ARTICLE_SEEDS);
  const [selected, setSelected] = useState<SorghumArticle | null>(slug ? getArticleBySlug(slug) : null);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [query, setQuery] = useState('');

  useEffect(() => {
    getAdminConfigValue('sorghum_articles').then((value) => {
      if (Array.isArray(value) && value.length) {
        setArticles(value);
        if (slug) setSelected(value.find((article) => article.slug === slug) || null);
      }
    });
  }, [slug]);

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
    <div className="min-h-screen bg-[#f7f8f3] px-5 py-8 pb-28 text-[#1A1C1B] md:px-8">
      <div className="mx-auto max-w-6xl">
        <button onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37] hover:text-[#687b4e]"><ArrowLeft className="h-4 w-4" /> Kembali</button>

        <section className="rounded-[2rem] bg-[#2d4b37] px-6 py-10 text-white md:px-12 md:py-14">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-[#cfe1bd]"><BookOpen className="h-4 w-4" /> Ruang belajar sorghum</div>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">Panduan sorghum dari benih sampai siap diolah.</h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">Baca panduan praktis untuk menanam, merawat, memanen, dan mengolah sorghum sebagai pangan lokal.</p>
          </div>
        </section>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#727972]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari panduan sorghum..." className="w-full rounded-xl border border-[#d5d9cb] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#2d4b37]" /></div>
          <div className="flex flex-wrap gap-2">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${activeCategory === category ? 'bg-[#2d4b37] text-white' : 'border border-[#d5d9cb] bg-white text-[#424843]'}`}>{category}</button>)}</div>
        </div>

        {featured && <section className="mt-10">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Panduan pilihan</p>
          <button onClick={() => setSelected(featured)} className="group grid w-full overflow-hidden rounded-3xl border border-[#d5d9cb] bg-white text-left shadow-[0_12px_30px_rgba(45,75,55,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(45,75,55,0.12)] md:grid-cols-[1.08fr_.92fr]">
            <div className="relative min-h-64 overflow-hidden md:min-h-[25rem]"><img src={featured.imageUrl} alt={featured.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-5 top-5 rounded-full bg-[#f7f8f3]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#2d4b37]">{featured.category}</span></div>
            <div className="flex flex-col justify-center p-6 md:p-10"><ArticleMeta article={featured} /><h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#2d4b37] md:text-4xl">{featured.title}</h2><p className="mt-4 line-clamp-3 leading-relaxed text-[#59675a]">{featured.excerpt}</p><span className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37]">Baca panduan <ArrowRight className="h-4 w-4" /></span></div>
          </button>
        </section>}

        <section className="mt-12">
          <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Koleksi panduan</p><h2 className="mt-2 text-3xl font-extrabold text-[#2d4b37]">Pelajari langkah berikutnya</h2></div><span className="text-sm text-[#727972]">{visibleArticles.length} artikel</span></div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
  return <button onClick={onOpen} className="group overflow-hidden rounded-2xl border border-[#d5d9cb] bg-white text-left transition-all hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(45,75,55,0.10)]"><div className="relative h-48 overflow-hidden"><img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-4 top-4 rounded-full bg-[#f7f8f3]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#2d4b37]">{article.category}</span></div><div className="p-5"><ArticleMeta article={article} /><h3 className="mt-3 text-xl font-extrabold leading-tight text-[#2d4b37]">{article.title}</h3><p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#59675a]">{article.excerpt}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37]">Baca artikel <ArrowRight className="h-4 w-4" /></span></div></button>;
}

function ArticleDetail({ article, allArticles, onBack, onOpenArticle }: { article: SorghumArticle; allArticles: SorghumArticle[]; onBack: () => void; onOpenArticle: (article: SorghumArticle) => void }) {
  const related = allArticles.filter((item) => item.id !== article.id && item.category === article.category).slice(0, 2);
  return <div className="min-h-screen bg-[#f7f8f3] px-5 py-8 pb-28 text-[#1A1C1B] md:px-8"><article className="mx-auto max-w-6xl"><button onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#2d4b37]"><ArrowLeft className="h-4 w-4" /> Semua Artikel</button><div className="mx-auto max-w-4xl text-center"><div className="flex flex-wrap justify-center items-center gap-3 text-xs font-bold uppercase tracking-[.18em] text-[#687b4e]"><span>{article.category}</span><span>·</span><span>{article.readMinutes} menit baca</span></div><h1 className="mt-5 text-4xl font-extrabold leading-tight text-[#2d4b37] md:text-6xl">{article.title}</h1><p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[#59675a]">{article.excerpt}</p><ArticleMeta article={article} /></div><img src={article.imageUrl} alt={article.title} className="mx-auto mt-10 h-64 w-full max-w-5xl rounded-3xl object-cover shadow-[0_16px_35px_rgba(45,75,55,0.12)] md:h-[30rem]" /><div className="mx-auto mt-10 grid max-w-5xl gap-8 lg:grid-cols-[.72fr_1.28fr]"><aside className="h-fit rounded-2xl border border-[#d5d9cb] bg-white p-5 lg:sticky lg:top-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Di panduan ini</p><div className="mt-4 space-y-3">{article.sections.map((section, index) => <a key={section.heading} href={`#section-${index}`} className="flex gap-2 text-sm font-bold leading-5 text-[#424843] hover:text-[#687b4e]"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#687b4e]" />{section.heading}</a>)}</div>{article.tags && <div className="mt-6 border-t border-[#e2e3e1] pt-5"><div className="flex flex-wrap gap-2">{article.tags.map((tag) => <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-[#e9eddf] px-2.5 py-1 text-xs font-bold text-[#315c45]"><Tag className="h-3 w-3" />{tag}</span>)}</div></div>}</aside><div className="max-w-3xl space-y-9">{article.sections.map((section, index) => <section id={`section-${index}`} key={section.heading} className="scroll-mt-8 border-b border-[#dfe4d9] pb-8 last:border-0"><span className="text-sm font-extrabold text-[#687b4e]">{String(index + 1).padStart(2, '0')}</span><h2 className="mt-2 text-2xl font-extrabold leading-tight text-[#2d4b37] md:text-3xl">{section.heading}</h2><p className="mt-4 text-[17px] leading-8 text-[#59675a]">{section.body}</p></section>)}</div></div>{related.length > 0 && <section className="mx-auto mt-12 max-w-5xl border-t border-[#d5d9cb] pt-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Lanjut membaca</p><div className="mt-5 grid gap-5 md:grid-cols-2">{related.map((item) => <ArticleCard key={item.id} article={item} onOpen={() => onOpenArticle(item)} />)}</div></section>}</article></div>;
}
