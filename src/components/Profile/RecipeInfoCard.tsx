import React from 'react';
import { BookmarkCheck, BookmarkMinus, EyeOff, MessageCircle, Pencil, Trash2, UploadCloud } from 'lucide-react';
import { Recipe } from '../../types';

interface RecipeInfoCardProps {
  recipe: Recipe;
  saveCount?: number;
  commentCount?: number;
  onClick: () => void;
  onRemoveSaved?: () => void;
  manageOwnerRecipe?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onTogglePublish?: () => void;
  busy?: boolean;
}

export const RecipeInfoCard: React.FC<RecipeInfoCardProps> = ({
  recipe,
  saveCount,
  commentCount,
  onClick,
  onRemoveSaved,
  manageOwnerRecipe = false,
  onEdit,
  onDelete,
  onTogglePublish,
  busy = false,
}) => {
  const n = recipe.nutritionHighlight;
  const description = recipe.subtitle || n?.description || '';
  const facts = [
    { label: 'Kalori', value: n?.caloriesEstimate != null ? `${n.caloriesEstimate} kkal` : null },
    { label: 'Protein', value: n?.proteinGrams != null ? `${n.proteinGrams} g` : null },
    { label: 'Serat', value: n?.fiberGrams != null ? `${n.fiberGrams} g` : null },
    { label: 'Indeks Glikemik', value: n?.glycemicIndex ?? null },
  ].filter((fact) => fact.value);
  const saveCountLabel = saveCount ?? 0;

  return (
    <div onClick={onClick} className="group flex cursor-pointer flex-col gap-3 overflow-hidden rounded-2xl border border-[#2d4b37]/10 bg-white p-4 shadow-[0_4px_12px_rgba(45,75,55,0.06)] transition-all hover:shadow-md">
      {recipe.imageUrl && <div className="-m-4 mb-1 h-36 overflow-hidden bg-[#e9eddf]"><img src={recipe.imageUrl} alt={recipe.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>}
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#1a1c1b] group-hover:text-[#163422]">{recipe.title}</h3>
        {manageOwnerRecipe && <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-extrabold uppercase tracking-wide ${recipe.isPublished ? 'bg-[#d9ead2] text-[#315c45]' : 'bg-[#eee8d8] text-[#7c5800]'}`}>{recipe.isPublished ? 'Publik' : 'Draft'}</span>}
      </div>
      {description && <p className="line-clamp-3 text-xs leading-relaxed text-[#424843]">{description}</p>}
      {facts.length > 0 && <div className="rounded-xl bg-[#f4f4f2] px-3 py-2"><p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#163422]">Nutrition Facts</p><dl className="space-y-0.5">{facts.map((fact) => <div key={fact.label} className="flex justify-between gap-2 text-[11px]"><dt className="text-[#727972]">{fact.label}</dt><dd className="text-right font-bold text-[#1a1c1b]">{fact.value}</dd></div>)}</dl></div>}

      {manageOwnerRecipe ? <div className="mt-auto grid grid-cols-3 gap-1.5 border-t border-[#c2c8c0]/30 pt-3">
        <button type="button" disabled={busy} onClick={(event) => { event.stopPropagation(); onEdit?.(); }} className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#eef3e9] px-2 py-2 text-[10px] font-bold text-[#315c45] hover:bg-[#dce9d3] disabled:opacity-50"><Pencil className="h-3.5 w-3.5" /> Edit</button>
        <button type="button" disabled={busy} onClick={(event) => { event.stopPropagation(); onTogglePublish?.(); }} className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#163422] px-2 py-2 text-[10px] font-bold text-white hover:bg-[#2d4b37] disabled:opacity-50">{recipe.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <UploadCloud className="h-3.5 w-3.5" />}{recipe.isPublished ? 'Tarik' : 'Unggah'}</button>
        <button type="button" disabled={busy} onClick={(event) => { event.stopPropagation(); onDelete?.(); }} className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#fff0ee] px-2 py-2 text-[10px] font-bold text-[#ba1a1a] hover:bg-[#ffdad6] disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> Hapus</button>
      </div> : <div className="mt-auto flex items-center gap-4 border-t border-[#c2c8c0]/30 pt-1">
        {onRemoveSaved ? <button type="button" onClick={(event) => { event.stopPropagation(); onRemoveSaved(); }} className="inline-flex items-center gap-1 pt-2 text-[11px] font-bold text-[#424843] hover:text-[#ba1a1a]" title="Hapus dari tersimpan"><BookmarkMinus className="h-4 w-4" /> Hapus</button> : <span className="inline-flex items-center gap-1 pt-2 text-[11px] font-bold text-[#163422]" title="Tersimpan"><BookmarkCheck className="h-4 w-4" /> Tersimpan <span className="ml-0.5">{saveCountLabel}</span></span>}
        <span className="inline-flex items-center gap-1 pt-2 text-[11px] font-bold text-[#424843]" title="Komentar"><MessageCircle className="h-4 w-4 text-[#163422]" />{commentCount ?? 0}</span>
      </div>}
    </div>
  );
};
