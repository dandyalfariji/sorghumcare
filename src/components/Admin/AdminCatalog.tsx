import React, { useEffect, useState } from 'react'
import { Loader2, Package, Plus, Save, Trash2 } from 'lucide-react'
import { CatalogProduct, PRODUCT_CATALOG } from '../../data/contentData'
import { getAdminConfigValue, updateAdminConfig, adminLogAction } from '../../lib/supabase'
import { useAuth } from '../../lib/AuthProvider'

type Draft = CatalogProduct
const KEY = 'sorghum_catalog'
const blank = (): Draft => ({ id: `product-${Date.now()}`, name: '', category: 'Camilan Sehat', description: '', imageUrl: '', highlights: [''] })

export function AdminCatalog() {
  const { displayName } = useAuth()
  const [products, setProducts] = useState<Draft[]>([])
  const [selected, setSelected] = useState<Draft | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => { getAdminConfigValue(KEY).then(value => { setProducts(Array.isArray(value) ? value : PRODUCT_CATALOG); setLoading(false) }) }, [])
  const update = (patch: Partial<Draft>) => setSelected(prev => prev ? { ...prev, ...patch } : prev)
  const updateHighlight = (index: number, value: string) => setSelected(prev => {
    if (!prev) return prev
    const highlights = [...prev.highlights]
    highlights[index] = value
    return { ...prev, highlights }
  })
  const addHighlight = () => setSelected(prev => prev ? { ...prev, highlights: [...prev.highlights, ''] } : prev)
  const removeHighlight = (index: number) => setSelected(prev => prev ? { ...prev, highlights: prev.highlights.filter((_, i) => i !== index) } : prev)
  const save = async () => {
    if (!selected?.name.trim() || !selected.id.trim()) return
    setSaving(true)
    const cleaned = { ...selected, highlights: selected.highlights.map(h => h.trim()).filter(Boolean) }
    const next = [...products.filter(p => p.id !== cleaned.id), cleaned]
    const ok = await updateAdminConfig(KEY, next, 'Katalog produk SorghumCare')
    if (ok) {
      setProducts(next)
      setSelected(cleaned)
      setNotice('Produk berhasil disimpan.')
      await adminLogAction({ action: 'catalog.update', targetType: 'catalog', targetId: cleaned.id, detail: cleaned.name, actorName: displayName })
    }
    setSaving(false)
  }
  const remove = async (id: string) => {
    const next = products.filter(p => p.id !== id)
    if (await updateAdminConfig(KEY, next, 'Katalog produk SorghumCare')) {
      setProducts(next)
      if (selected?.id === id) setSelected(null)
      setNotice('Produk dihapus.')
      await adminLogAction({ action: 'catalog.delete', targetType: 'catalog', targetId: id, detail: null, actorName: displayName })
    }
  }
  if (loading) return <div className="p-8 flex items-center gap-2 text-sm"><Loader2 className="animate-spin w-4 h-4" /> Memuat produk...</div>
  return (
    <div className="space-y-5 pb-12">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#163422] flex items-center gap-2"><Package className="w-5 h-5" /> Kelola Katalog</h1>
          <p className="text-xs text-[#727972] mt-1">Produk sorgum yang tampil di katalog dan beranda.</p>
        </div>
        <button onClick={() => setSelected(blank())} className="inline-flex items-center gap-1.5 rounded-xl bg-[#163422] text-white px-3 py-2 text-xs font-bold"><Plus className="w-4 h-4" /> Produk Baru</button>
      </div>
      {notice && <div className="rounded-xl bg-[#cbebc3] px-4 py-2 text-xs font-bold text-[#163422]">{notice}</div>}
      <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-4">
        <div className="space-y-2">
          {products.map(p => (
            <div key={p.id} className="bg-white border border-[#e2e3e1] rounded-xl p-3 flex gap-2 items-start">
              <button className="text-left flex-1" onClick={() => setSelected(p)}>
                <span className="text-[10px] text-[#687b4e] font-bold uppercase">{p.category}</span>
                <p className="font-bold text-sm text-[#163422] mt-1">{p.name}</p>
              </button>
              <button onClick={() => remove(p.id)} className="p-2 text-red-600" aria-label="Hapus produk"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          {!products.length && <p className="text-xs text-[#727972]">Belum ada produk.</p>}
        </div>
        {selected && (
          <div className="bg-white border border-[#e2e3e1] rounded-2xl p-4 space-y-3">
            <input value={selected.name} onChange={e => update({ name: e.target.value })} placeholder="Nama produk" className="w-full border rounded-xl p-2 text-sm" />
            <div className="grid sm:grid-cols-2 gap-2">
              <input value={selected.id} onChange={e => update({ id: e.target.value })} placeholder="id-produk" className="border rounded-xl p-2 text-sm" />
              <input value={selected.category} onChange={e => update({ category: e.target.value })} placeholder="Kategori" className="border rounded-xl p-2 text-sm" />
            </div>
            <textarea value={selected.description} onChange={e => update({ description: e.target.value })} placeholder="Deskripsi produk" rows={5} className="w-full border rounded-xl p-2 text-sm" />
            <div className="grid sm:grid-cols-2 gap-2">
              <label className="block"><span className="text-xs font-bold text-[#424843]">Gambar produk</span><input value={selected.imageUrl} onChange={e => update({ imageUrl: e.target.value })} placeholder="URL gambar atau /assets/catalog/..." className="mt-1 w-full border rounded-xl p-2 text-sm" />{selected.imageUrl && <img src={selected.imageUrl} alt="Preview gambar produk" className="mt-2 h-40 w-full rounded-xl object-cover border border-[#e2e3e1]" />}</label>
              <input value={selected.weight ?? ''} onChange={e => update({ weight: e.target.value })} placeholder="Berat (mis. 350 gr/Pouch)" className="border rounded-xl p-2 text-sm" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#424843]">Poin unggulan</span>
                <button onClick={addHighlight} className="text-xs font-bold text-[#163422] inline-flex items-center gap-1"><Plus className="w-3 h-3" /> Tambah</button>
              </div>
              {selected.highlights.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <input value={h} onChange={e => updateHighlight(i, e.target.value)} placeholder="Poin unggulan" className="flex-1 border rounded-xl p-2 text-sm" />
                  <button onClick={() => removeHighlight(i)} className="p-2 text-red-600" aria-label="Hapus poin"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-[#163422] text-white px-4 py-2 text-xs font-bold disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Simpan Produk
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
