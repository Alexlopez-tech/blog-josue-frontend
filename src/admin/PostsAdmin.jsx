import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { Empty, ErrorMsg, PageHeader, fmtDate } from '../components/ui'
import { Loader } from '../auth'

export default function PostsAdmin() {
  const [posts, setPosts] = useState(null)
  const [err, setErr] = useState('')
  const load = () => api.get('/admin/posts').then(setPosts).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [])

  const remove = async (p) => {
    if (!confirm(`¿Eliminar "${p.title}"?`)) return
    setErr('')
    try {
      await api.del(`/admin/posts/${p.id}`)
      load()
    } catch (e) { setErr(e.message) }
  }

  return (
    <div>
      <PageHeader eyebrow="Contenido" title="Publicaciones" action={<Link to="/admin/publicaciones/nueva" className="btn-primary">+ Nueva publicación</Link>} />
      <ErrorMsg error={err} />
      {posts === null ? <Loader /> : posts.length === 0 ? <Empty>No hay publicaciones.</Empty> : (
        <div className="cyber-panel divide-y divide-white/5">
          {posts.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-white/[0.02]">
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{p.title}</p>
                <p className="font-mono text-xs text-slate-500">
                  /{p.slug} · {fmtDate(p.updated_at)} ·{' '}
                  <span className={p.is_published ? 'text-emerald-400' : 'text-amber-400'}>{p.is_published ? 'publicado' : 'borrador'}</span>
                  {p.static_status && <span className="text-sky"> · static: {p.static_status}</span>}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to={`/admin/publicaciones/${p.id}`} className="btn-ghost !px-4 !py-1.5">Editar</Link>
                <button onClick={() => remove(p)} className="btn-danger !px-4 !py-1.5">Borrar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
