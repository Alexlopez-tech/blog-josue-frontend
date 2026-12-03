import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import RichEditor from '../components/RichEditor'
import { ErrorMsg, PageHeader } from '../components/ui'
import { Loader } from '../auth'

const empty = {
  title: '', slug: '', excerpt: '', content_html: '', cover_url: '', category: '',
  tags: [], is_published: false, featured: false,
}

export default function PostEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const [post, setPost] = useState(id ? null : empty)
  const [tags, setTags] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (id) api.get(`/admin/posts/${id}`).then((p) => { setPost(p); setTags(p.tags.join(', ')) }).catch((e) => setErr(e.message))
  }, [id])

  if (!post) return err ? <ErrorMsg error={err} /> : <Loader />
  const set = (k, v) => setPost((p) => ({ ...p, [k]: v }))

  const payload = () => ({
    title: post.title, slug: post.slug || null, excerpt: post.excerpt, content_html: post.content_html,
    cover_url: post.cover_url || null, category: post.category || null,
    tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    is_published: post.is_published, featured: post.featured,
  })

  const save = async () => {
    setBusy(true); setErr(''); setMsg('')
    try {
      const saved = id ? await api.put(`/admin/posts/${id}`, payload()) : await api.post('/admin/posts', payload())
      setPost(saved)
      setMsg('Guardado ✓')
      if (!id) nav(`/admin/publicaciones/${saved.id}`, { replace: true })
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  const staticAction = async (path, label) => {
    setBusy(true); setErr(''); setMsg('')
    try {
      const r = await api.post(`/admin/posts/${id}/static/${path}`)
      setPost(r)
      setMsg(`${label}: ${r.static_status || 'ok'}`)
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  const verify = async () => {
    setBusy(true); setErr(''); setMsg('')
    try {
      const r = await api.get(`/admin/posts/${id}/static/verify`)
      setMsg(`Verificación: ${r.status}${r.message ? ' — ' + r.message : ''}`)
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Editor" title={id ? 'Editar publicación' : 'Nueva publicación'} />
      <ErrorMsg error={err} />
      {msg && <p className="rounded border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{msg}</p>}

      <div className="cyber-panel space-y-4 p-5">
        <div>
          <label className="label">Título</label>
          <input className="field text-lg font-semibold" value={post.title} onChange={(e) => set('title', e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Slug (opcional)</label><input className="field font-mono" value={post.slug} onChange={(e) => set('slug', e.target.value)} /></div>
          <div><label className="label">Categoría</label><input className="field" value={post.category || ''} onChange={(e) => set('category', e.target.value)} /></div>
          <div><label className="label">Etiquetas (separadas por coma)</label><input className="field font-mono" value={tags} onChange={(e) => setTags(e.target.value)} /></div>
          <div><label className="label">URL de portada</label><input className="field" value={post.cover_url || ''} onChange={(e) => set('cover_url', e.target.value)} /></div>
        </div>
        <div>
          <label className="label">Extracto</label>
          <textarea className="field" rows={2} value={post.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
        </div>
      </div>

      <RichEditor value={post.content_html} onChange={(h) => set('content_html', h)} placeholder="Escribe tu artículo… usa { } para insertar código" />

      <div className="cyber-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={post.is_published} onChange={(e) => set('is_published', e.target.checked)} /> Publicado</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={post.featured} onChange={(e) => set('featured', e.target.checked)} /> Destacado</label>
        </div>
        <button className="btn-primary" disabled={busy || !post.title} onClick={save}>{busy ? 'Guardando…' : 'Guardar'}</button>
      </div>

      {id && (
        <div className="cyber-panel space-y-3 p-5">
          <p className="label">static-sites-generator</p>
          <p className="font-mono text-xs text-slate-400">
            Estado: <span className="text-sky">{post.static_status || 'sin generar'}</span>
            {post.static_checksum && <> · sha256: {post.static_checksum.slice(0, 12)}…</>}
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" disabled={busy} onClick={() => staticAction('build', 'Generado')}>Generar sitio estático</button>
            <button className="btn-ghost" disabled={busy || !post.static_page_id} onClick={() => staticAction('rebuild', 'Reconstruido')}>Reconstruir</button>
            <button className="btn-ghost" disabled={busy || !post.static_page_id} onClick={verify}>Verificar integridad</button>
          </div>
        </div>
      )}
    </div>
  )
}
