import { useEffect, useState } from 'react'
import { api } from '../api'
import RichEditor from '../components/RichEditor'
import { Empty, ErrorMsg, PageHeader } from '../components/ui'
import { Loader } from '../auth'

const blank = {
  title: '', slug: '', summary: '', content_html: '', tech_tags: [], repo_url: '', demo_url: '',
  image_url: '', featured: false, is_published: true, order_index: 0,
}

export default function ProjectsAdmin() {
  const [items, setItems] = useState(null)
  const [form, setForm] = useState(null) // null = list view
  const [techs, setTechs] = useState('')
  const [err, setErr] = useState('')
  const load = () => api.get('/admin/projects').then(setItems).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [])

  const edit = (p) => { setForm(p); setTechs(p.tech_tags.join(', ')); setErr('') }
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    const body = {
      ...form, slug: form.slug || null, repo_url: form.repo_url || null, demo_url: form.demo_url || null,
      image_url: form.image_url || null, order_index: Number(form.order_index) || 0,
      tech_tags: techs.split(',').map((t) => t.trim()).filter(Boolean),
    }
    try {
      form.id ? await api.put(`/admin/projects/${form.id}`, body) : await api.post('/admin/projects', body)
      setForm(null); load()
    } catch (e) { setErr(e.message) }
  }

  const remove = async (p) => {
    if (!confirm(`¿Eliminar "${p.title}"?`)) return
    setErr('')
    try {
      await api.del(`/admin/projects/${p.id}`)
      load()
    } catch (e) { setErr(e.message) }
  }

  if (form) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="portafolio" title={form.id ? 'Editar proyecto' : 'Nuevo proyecto'} />
        <ErrorMsg error={err} />
        <div className="cyber-panel grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Título</label><input className="field" value={form.title} onChange={(e) => set('title', e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">Resumen</label><textarea className="field" rows={2} value={form.summary} onChange={(e) => set('summary', e.target.value)} /></div>
          <div><label className="label">Tecnologías (coma)</label><input className="field font-mono" value={techs} onChange={(e) => setTechs(e.target.value)} /></div>
          <div><label className="label">Orden</label><input className="field" type="number" value={form.order_index} onChange={(e) => set('order_index', e.target.value)} /></div>
          <div><label className="label">Repositorio</label><input className="field" value={form.repo_url || ''} onChange={(e) => set('repo_url', e.target.value)} /></div>
          <div><label className="label">Demo</label><input className="field" value={form.demo_url || ''} onChange={(e) => set('demo_url', e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">Imagen (URL)</label><input className="field" value={form.image_url || ''} onChange={(e) => set('image_url', e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} /> Publicado</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Destacado</label>
        </div>
        <RichEditor value={form.content_html} onChange={(h) => set('content_html', h)} placeholder="Descripción detallada del proyecto…" />
        <div className="flex gap-3">
          <button className="btn-primary" disabled={!form.title} onClick={save}>Guardar</button>
          <button className="btn-ghost" onClick={() => setForm(null)}>Cancelar</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader eyebrow="Portafolio" title="Proyectos" action={<button className="btn-primary" onClick={() => edit(blank)}>+ Nuevo proyecto</button>} />
      <ErrorMsg error={err} />
      {items === null ? <Loader /> : items.length === 0 ? <Empty>No hay proyectos.</Empty> : (
        <div className="cyber-panel divide-y divide-white/5">
          {items.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-white/[0.02]">
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{p.title}</p>
                <p className="font-mono text-xs text-slate-500">{p.tech_tags.join(' · ')} · {p.is_published ? 'publicado' : 'oculto'}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost !px-4 !py-1.5" onClick={() => edit(p)}>Editar</button>
                <button className="btn-danger !px-4 !py-1.5" onClick={() => remove(p)}>Borrar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
