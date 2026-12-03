import { useEffect, useState } from 'react'
import { api } from '../api'
import RichEditor from '../components/RichEditor'
import { Empty, ErrorMsg, PageHeader } from '../components/ui'
import { Loader } from '../auth'
import { KINDS } from '../pages/Career'

const blank = {
  kind: 'experience', title: '', organization: '', start_date: '', end_date: '',
  description_html: '', url: '', is_published: true, order_index: 0,
}

export default function CareerAdmin() {
  const [items, setItems] = useState(null)
  const [form, setForm] = useState(null)
  const [err, setErr] = useState('')
  const load = () => api.get('/admin/career').then(setItems).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [])
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    const body = {
      ...form, start_date: form.start_date || null, end_date: form.end_date || null,
      url: form.url || null, order_index: Number(form.order_index) || 0,
    }
    try {
      form.id ? await api.put(`/admin/career/${form.id}`, body) : await api.post('/admin/career', body)
      setForm(null); load()
    } catch (e) { setErr(e.message) }
  }

  const remove = async (i) => {
    if (!confirm(`¿Eliminar "${i.title}"?`)) return
    setErr('')
    try {
      await api.del(`/admin/career/${i.id}`)
      load()
    } catch (e) { setErr(e.message) }
  }

  if (form) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="trayectoria" title={form.id ? 'Editar registro' : 'Nuevo registro'} />
        <ErrorMsg error={err} />
        <div className="cyber-panel grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <label className="label">Tipo</label>
            <select className="field" value={form.kind} onChange={(e) => set('kind', e.target.value)}>
              {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div><label className="label">Orden</label><input className="field" type="number" value={form.order_index} onChange={(e) => set('order_index', e.target.value)} /></div>
          <div><label className="label">Título</label><input className="field" value={form.title} onChange={(e) => set('title', e.target.value)} /></div>
          <div><label className="label">Institución / empresa</label><input className="field" value={form.organization} onChange={(e) => set('organization', e.target.value)} /></div>
          <div><label className="label">Inicio</label><input className="field" type="date" value={form.start_date || ''} onChange={(e) => set('start_date', e.target.value)} /></div>
          <div><label className="label">Fin (vacío = actual)</label><input className="field" type="date" value={form.end_date || ''} onChange={(e) => set('end_date', e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">URL credencial</label><input className="field" value={form.url || ''} onChange={(e) => set('url', e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} /> Publicado</label>
        </div>
        <RichEditor value={form.description_html} onChange={(h) => set('description_html', h)} placeholder="Descripción, logros, responsabilidades…" />
        <div className="flex gap-3">
          <button className="btn-primary" disabled={!form.title} onClick={save}>Guardar</button>
          <button className="btn-ghost" onClick={() => setForm(null)}>Cancelar</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader eyebrow="Trayectoria" title="Carrera" action={<button className="btn-primary" onClick={() => { setErr(''); setForm(blank) }}>+ Nuevo registro</button>} />
      <ErrorMsg error={err} />
      {items === null ? <Loader /> : items.length === 0 ? <Empty>No hay registros.</Empty> : (
        <div className="cyber-panel divide-y divide-white/5">
          {items.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-white/[0.02]">
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{i.title}</p>
                <p className="font-mono text-xs text-slate-500">{KINDS[i.kind]} · {i.organization}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost !px-4 !py-1.5" onClick={() => { setErr(''); setForm({ ...i, url: i.url || '' }) }}>Editar</button>
                <button className="btn-danger !px-4 !py-1.5" onClick={() => remove(i)}>Borrar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
