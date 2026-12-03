import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { useSite } from '../site'
import RichContent from '../components/RichContent'
import { Cover, Empty, Tag, fmtDate } from '../components/ui'
import { IconClock } from '../components/icons'
import { Loader } from '../auth'

function ReadingProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const h = document.documentElement
      setP(Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent">
      <div className="h-full bg-gradient-to-r from-cobalt via-sky to-neon shadow-glow" style={{ width: `${p}%` }} />
    </div>
  )
}

export default function PostDetail() {
  const { slug } = useParams()
  const { settings } = useSite()
  const [post, setPost] = useState(undefined)

  useEffect(() => {
    setPost(undefined)
    api.get(`/public/posts/${slug}`).then(setPost).catch(() => setPost(null))
  }, [slug])

  if (post === undefined) return <Loader />
  if (post === null) return <Empty>Publicación no encontrada. <Link to="/publicaciones" className="text-sky">Volver</Link></Empty>

  return (
    <article className="mx-auto max-w-3xl animate-fadeUp">
      <ReadingProgress />
      <Link to="/publicaciones" className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-white">← Publicaciones</Link>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {post.category && <Tag>{post.category}</Tag>}
        {post.tags.map((t) => <span key={t} className="font-mono text-xs text-slate-500">#{t}</span>)}
      </div>
      <h1 className="mt-4 text-4xl font-bold leading-[1.1] text-white sm:text-5xl">{post.title}</h1>
      {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-slate-400">{post.excerpt}</p>}

      <div className="mt-7 flex items-center gap-3 border-y border-white/5 py-4 text-sm">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-sky to-cobalt font-display text-sm font-bold text-white">
          {(settings?.owner_name || 'J').split(' ').slice(0, 2).map((w) => w[0]).join('')}
        </span>
        <div>
          <p className="font-medium text-white">{settings?.owner_name}</p>
          <p className="flex items-center gap-2 font-mono text-xs text-slate-500">
            {fmtDate(post.published_at)} <span>•</span>
            <span className="inline-flex items-center gap-1"><IconClock width={12} height={12} /> {post.reading_minutes} min de lectura</span>
          </p>
        </div>
      </div>

      {post.cover_url && <Cover image={post.cover_url} className="mt-8 h-64 rounded-2xl sm:h-80" />}
      <div className="mt-10"><RichContent html={post.content_html} /></div>

      <div className="mt-16 border-t border-white/5 pt-8">
        <Link to="/publicaciones" className="btn-ghost">← Más publicaciones</Link>
      </div>
    </article>
  )
}
