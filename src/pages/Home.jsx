import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useSite } from '../site'
import { Empty, PostCard, SectionTitle } from '../components/ui'
import { IconArrow } from '../components/icons'
import { Loader } from '../auth'

function CodeWindow({ name, role, posts, projects }) {
  const k = 'text-neon', s = 'text-emerald-300', p = 'text-slate-500', f = 'text-blue-300'
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-cobalt/30 via-transparent to-neon/20 blur-3xl" />
      <div className="cyber-panel animate-float overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-red-400/70" />
          <span className="h-3 w-3 rounded-full bg-amber-300/70" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
          <span className="ml-3 font-mono text-xs text-slate-500">developer.ts</span>
        </div>
        <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-7">
          <code>
            <span className={k}>const</span> <span className={f}>developer</span> <span className={p}>=</span> {'{'}{'\n'}
            {'  '}name<span className={p}>:</span> <span className={s}>"{name}"</span>,{'\n'}
            {'  '}role<span className={p}>:</span> <span className={s}>"{role}"</span>,{'\n'}
            {'  '}posts<span className={p}>:</span> <span className="text-amber-300">{posts ?? '…'}</span>,{'\n'}
            {'  '}projects<span className={p}>:</span> <span className="text-amber-300">{projects ?? '…'}</span>,{'\n'}
            {'}'}<span className={p}>;</span>{'\n'}
            <span className="inline-block h-4 w-2 translate-y-0.5 animate-blink bg-neon" />
          </code>
        </pre>
      </div>
    </div>
  )
}

export default function Home() {
  const { settings } = useSite()
  const [latest, setLatest] = useState(null)
  const [counts, setCounts] = useState({ posts: null, projects: null })

  useEffect(() => {
    api.get('/public/posts?size=6').then((r) => { setLatest(r.items); setCounts((c) => ({ ...c, posts: r.total })) }).catch(() => setLatest([]))
    api.get('/public/projects').then((r) => setCounts((c) => ({ ...c, projects: r.length }))).catch(() => {})
  }, [])

  const role = settings?.tagline?.split('·')[0]?.trim() || 'Software Developer'
  const featured = latest?.filter((p) => p.featured) ?? []
  const lead = featured[0] || latest?.[0]
  const rest = latest?.filter((p) => p.id !== lead?.id) ?? []

  return (
    <div className="space-y-28">
      <section className="grid items-center gap-14 pt-6 lg:grid-cols-[1.1fr_.9fr] lg:pt-14">
        <div>
          <span className="chip-live animate-fadeUp">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping2 rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {role}
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-6xl animate-fadeUp">
            Hola, soy <span className="gradient-text glow-text">{settings?.owner_name || '…'}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400 animate-fadeUp">
            {settings?.bio || settings?.tagline}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3 animate-fadeUp">
            <Link to="/publicaciones" className="btn-primary">Leer el blog <IconArrow width={16} height={16} /></Link>
            <Link to="/proyectos" className="btn-ghost">Ver proyectos</Link>
          </div>
          <dl className="mt-12 flex gap-10 animate-fadeUp">
            {[['Artículos', counts.posts], ['Proyectos', counts.projects]].map(([label, n]) => (
              <div key={label}>
                <dd className="font-display text-3xl font-bold text-white">{n ?? '—'}</dd>
                <dt className="mt-1 font-mono text-[11px] uppercase tracking-widest text-slate-500">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="hidden lg:block"><CodeWindow name={settings?.owner_name || '…'} role={role} posts={counts.posts} projects={counts.projects} /></div>
      </section>

      <section>
        <SectionTitle eyebrow="Blog" title="Últimas publicaciones" to="/publicaciones" />
        {latest === null ? <Loader /> : latest.length === 0 ? (
          <Empty>Aún no hay publicaciones.</Empty>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lead && <PostCard post={lead} feature />}
            {rest.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        )}
      </section>
    </div>
  )
}
