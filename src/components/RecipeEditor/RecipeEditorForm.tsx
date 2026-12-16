import React, { useRef, useState } from 'react';
import { ImagePlus, Plus, Save, Trash2, UploadCloud, X } from 'lucide-react';
import type { Recipe, RecipeIngredient, RecipeStep } from '../../types';

interface Props {
  recipe: Recipe;
  onCancel: () => void;
  onSaveDraft: (recipe: Recipe) => Promise<void> | void;
  onPublish: (recipe: Recipe) => Promise<void> | void;
  saveLabel?: string;
  publishLabel?: string;
}

const cloneRecipe = (recipe: Recipe): Recipe => ({
  ...recipe,
  ingredients: recipe.ingredients.map((item) => ({ ...item })),
  steps: recipe.steps.map((item) => ({ ...item })),
  tags: [...recipe.tags],
  nutritionHighlight: { ...recipe.nutritionHighlight },
});

export function RecipeEditorForm({ recipe, onCancel, onSaveDraft, onPublish, saveLabel = 'Simpan Draft', publishLabel = 'Unggah ke Publik' }: Props) {
  const [draft, setDraft] = useState(() => cloneRecipe(recipe));
  const [busy, setBusy] = useState<'draft' | 'publish' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const update = (patch: Partial<Recipe>) => setDraft((current) => ({ ...current, ...patch }));
  const updateIngredient = (index: number, patch: Partial<RecipeIngredient>) => setDraft((current) => ({ ...current, ingredients: current.ingredients.map((item, i) => i === index ? { ...item, ...patch } : item) }));
  const updateStep = (index: number, patch: Partial<RecipeStep>) => setDraft((current) => ({ ...current, steps: current.steps.map((item, i) => i === index ? { ...item, ...patch } : item) }));
  const removeIngredient = (index: number) => setDraft((current) => ({ ...current, ingredients: current.ingredients.filter((_, i) => i !== index) }));
  const removeStep = (index: number) => setDraft((current) => ({ ...current, steps: current.steps.filter((_, i) => i !== index).map((step, i) => ({ ...step, stepNumber: i + 1 })) }));
  const addIngredient = () => setDraft((current) => ({ ...current, ingredients: [...current.ingredients, { name: '', amount: '' }] }));
  const addStep = () => setDraft((current) => ({ ...current, steps: [...current.steps, { stepNumber: current.steps.length + 1, title: '', instruction: '' }] }));

  const handleImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      window.alert('Gunakan JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update({ imageUrl: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const submit = async (mode: 'draft' | 'publish') => {
    if (!draft.title.trim() || !draft.ingredients.some((item) => item.name.trim()) || !draft.steps.some((step) => step.title.trim() && step.instruction.trim())) {
      window.alert('Judul, minimal satu bahan, dan minimal satu langkah wajib diisi.');
      return;
    }
    setBusy(mode);
    try {
      const clean = { ...draft, isPublished: mode === 'publish' };
      await (mode === 'publish' ? onPublish(clean) : onSaveDraft(clean));
    } finally { setBusy(null); }
  };

  const inputClass = 'w-full rounded-xl border border-[#d5d9cb] bg-white px-3 py-2.5 text-sm text-[#26382c] outline-none focus:border-[#687b4e]';
  return <section className="w-full max-w-4xl rounded-3xl border border-[#d5d9cb] bg-[#f7f8f3] p-4 shadow-[0_16px_40px_rgba(45,75,55,0.10)] sm:p-6">
    <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#687b4e]">Review resep sebelum disimpan</p><h2 className="mt-2 text-2xl font-extrabold text-[#2d4b37]">Edit resep Anda</h2><p className="mt-1 text-sm text-[#59675a]">Periksa hasil generate, tambahkan foto sendiri, lalu simpan sebagai draft atau unggah.</p></div><button onClick={onCancel} className="rounded-full p-2 text-[#59675a] hover:bg-white" aria-label="Tutup editor"><X className="h-5 w-5" /></button></div>
    <div className="mt-6 grid gap-5 md:grid-cols-[.78fr_1.22fr]">
      <div><div className="relative flex min-h-56 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#b6cda8] bg-[#e9eddf]">{draft.imageUrl ? <img src={draft.imageUrl} alt="Preview resep" className="h-full max-h-72 w-full object-contain" /> : <div className="text-center text-[#687b4e]"><ImagePlus className="mx-auto h-9 w-9" /><p className="mt-2 text-sm font-bold">Tambahkan foto resep</p><p className="mt-1 text-xs text-[#59675a]">JPG, PNG, WebP · maks. 5 MB</p></div>}<input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} className="hidden" /></div><div className="mt-3 flex gap-2"><button onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-[#2d4b37] px-3 py-2 text-xs font-bold text-white"><UploadCloud className="h-4 w-4" />{draft.imageUrl ? 'Ganti foto' : 'Pilih foto'}</button>{draft.imageUrl && <button onClick={() => update({ imageUrl: undefined })} className="rounded-xl border border-[#d5d9cb] bg-white px-3 py-2 text-xs font-bold text-[#59675a]">Hapus</button>}</div></div>
      <div className="space-y-3"><label className="block"><span className="mb-1 block text-xs font-bold text-[#424843]">Judul resep</span><input value={draft.title} onChange={(e) => update({ title: e.target.value })} className={inputClass} /></label><label className="block"><span className="mb-1 block text-xs font-bold text-[#424843]">Deskripsi singkat</span><textarea value={draft.subtitle} onChange={(e) => update({ subtitle: e.target.value })} rows={3} className={inputClass} /></label><div className="grid grid-cols-2 gap-3"><label><span className="mb-1 block text-xs font-bold text-[#424843]">Kategori</span><input value={draft.dishCategory} onChange={(e) => update({ dishCategory: e.target.value })} className={inputClass} /></label><label><span className="mb-1 block text-xs font-bold text-[#424843]">Porsi</span><input type="number" min={1} value={draft.servings} onChange={(e) => update({ servings: Math.max(1, Number(e.target.value) || 1) })} className={inputClass} /></label></div></div>
    </div>
    <div className="mt-7 grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border border-[#d5d9cb] bg-white p-4"><div className="flex items-center justify-between"><h3 className="font-extrabold text-[#2d4b37]">Bahan-bahan</h3><button onClick={addIngredient} className="inline-flex items-center gap-1 text-xs font-bold text-[#315c45]"><Plus className="h-4 w-4" /> Tambah</button></div><div className="mt-3 space-y-2">{draft.ingredients.map((item, index) => <div key={index} className="flex gap-2"><input value={item.name} onChange={(e) => updateIngredient(index, { name: e.target.value })} placeholder="Nama bahan" className={inputClass} /><input value={item.amount} onChange={(e) => updateIngredient(index, { amount: e.target.value })} placeholder="Takaran" className="w-28 rounded-xl border border-[#d5d9cb] px-3 py-2.5 text-sm outline-none focus:border-[#687b4e]" /><button onClick={() => removeIngredient(index)} className="rounded-xl p-2 text-[#ba1a1a] hover:bg-[#ffdad6]/40" aria-label="Hapus bahan"><Trash2 className="h-4 w-4" /></button></div>)}</div></div><div className="rounded-2xl border border-[#d5d9cb] bg-white p-4"><div className="flex items-center justify-between"><h3 className="font-extrabold text-[#2d4b37]">Langkah memasak</h3><button onClick={addStep} className="inline-flex items-center gap-1 text-xs font-bold text-[#315c45]"><Plus className="h-4 w-4" /> Tambah</button></div><div className="mt-3 space-y-3">{draft.steps.map((step, index) => <div key={index} className="rounded-xl bg-[#f5f7f2] p-3"><div className="flex items-center justify-between"><span className="text-xs font-extrabold text-[#687b4e]">Langkah {index + 1}</span><button onClick={() => removeStep(index)} className="text-[#ba1a1a]" aria-label="Hapus langkah"><Trash2 className="h-4 w-4" /></button></div><input value={step.title} onChange={(e) => updateStep(index, { title: e.target.value })} placeholder="Judul langkah" className={`${inputClass} mt-2`} /><textarea value={step.instruction} onChange={(e) => updateStep(index, { instruction: e.target.value })} placeholder="Instruksi memasak" rows={3} className={`${inputClass} mt-2`} /></div>)}</div></div></div>
    <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[#d5d9cb] pt-5"><button onClick={onCancel} className="rounded-xl border border-[#c2c8c0] bg-white px-4 py-2.5 text-xs font-bold text-[#424843]">Batal</button><button onClick={() => submit('draft')} disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl border border-[#2d4b37] px-4 py-2.5 text-xs font-bold text-[#2d4b37] disabled:opacity-50"><Save className="h-4 w-4" />{busy === 'draft' ? 'Menyimpan...' : saveLabel}</button><button onClick={() => submit('publish')} disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl bg-[#2d4b37] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"><UploadCloud className="h-4 w-4" />{busy === 'publish' ? 'Mengunggah...' : publishLabel}</button></div>
  </section>;
}
