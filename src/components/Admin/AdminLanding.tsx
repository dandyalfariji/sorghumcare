import React, { useEffect, useState } from 'react'
import { LayoutTemplate, Loader2, RotateCcw, Save } from 'lucide-react'
import { getAdminConfigValue, updateAdminConfig, adminLogAction } from '../../lib/supabase'
import { useAuth } from '../../lib/AuthProvider'
import { CONTENT_KEYS, LANDING_DEFAULTS, LandingContent, normalizeLanding } from '../../lib/useContentConfig'

type Draft = LandingContent

export function AdminLanding() {
  const { displayName } = useAuth()
  const [draft, setDraft] = useState<Draft>(LANDING_DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    getAdminConfigValue(CONTENT_KEYS.landing).then(value => {
      setDraft(normalizeLanding(value))
      setLoading(false)
    })
  }, [])
  const update = (patch: Partial<Draft>) => setDraft(prev => ({ ...prev, ...patch }))
  const save = async () => {
    setSaving(true)
    const ok = await updateAdminConfig(CONTENT_KEYS.landing, draft, 'Konten landing page SorghumCare')
    if (ok) {
      setNotice('Konten landing page berhasil disimpan.')
      await adminLogAction({ action: 'landing.update', targetType: 'landing', targetId: CONTENT_KEYS.landing, detail: draft.heroTitle, actorName: displayName })
    }
    setSaving(false)
  }
  if (loading) return <div className="p-8 flex items-center gap-2 text-sm"><Loader2 className="animate-spin w-4 h-4" /> Memuat konten...</div>
  return (
    <div className="space-y-5 pb-12">
      <div>
        <h1 className="text-lg font-bold text-[#163422] flex items-center gap-2"><LayoutTemplate className="w-5 h-5" /> Konten Landing Page</h1>
        <p className="text-xs text-[#727972] mt-1">Teks utama yang tampil di bagian hero beranda.</p>
      </div>
      {notice && <div className="rounded-xl bg-[#cbebc3] px-4 py-2 text-xs font-bold text-[#163422]">{notice}</div>}
      <div className="bg-white border border-[#e2e3e1] rounded-2xl p-4 space-y-4 max-w-2xl">
        <label className="block">
          <span className="text-xs font-bold text-[#424843]">Judul hero</span>
          <input value={draft.heroTitle} onChange={e => update({ heroTitle: e.target.value })} className="mt-1 w-full border rounded-xl p-2 text-sm" />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-[#424843]">Subjudul hero</span>
          <textarea value={draft.heroSubtitle} onChange={e => update({ heroSubtitle: e.target.value })} rows={3} className="mt-1 w-full border rounded-xl p-2 text-sm" />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-[#424843]">Gambar hero</span>
          <input value={draft.heroImageUrl} onChange={e => update({ heroImageUrl: e.target.value })} placeholder="URL gambar atau /assets/..." className="mt-1 w-full border rounded-xl p-2 text-sm" />
          {draft.heroImageUrl && <img src={draft.heroImageUrl} alt="Preview gambar hero" className="mt-2 h-40 w-full rounded-xl object-cover border border-[#e2e3e1]" />}
        </label>
        <label className="block">
          <span className="text-xs font-bold text-[#424843]">Label tombol utama</span>
          <input value={draft.primaryCtaLabel} onChange={e => update({ primaryCtaLabel: e.target.value })} className="mt-1 w-full border rounded-xl p-2 text-sm" />
        </label>
        <div className="flex flex-wrap gap-2 pt-1">
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-[#163422] text-white px-4 py-2 text-xs font-bold disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Simpan
          </button>
          <button onClick={() => setDraft(LANDING_DEFAULTS)} className="inline-flex items-center gap-1.5 rounded-xl border border-[#c2c8c0] px-4 py-2 text-xs font-bold text-[#424843]">
            <RotateCcw className="w-4 h-4" /> Kembalikan default
          </button>
        </div>
      </div>
    </div>
  )
}
