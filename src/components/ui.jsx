import { Link } from 'react-router-dom'
import { IconArrow, IconClock } from './icons'

/** Only http(s) URLs may reach an href (blocks javascript:, data:, ...). */
export const safeHref = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u) ? u : undefined)

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' }) : ''

const PALETTES = [
  ['#1d4ed8', '#22d3ee'],
  ['#1e3a8a', '#38bdf8'],
  ['#0ea5e9', '#6366f1'],
  ['#312e81', '#22d3ee'],
  ['#0b3a8f', '#00f0ff'],
  ['#2563eb', '#7c3aed'],
]
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/** Cover image, or a generated blue mesh gradient so cards never look empty. */
export function Cover({ seed = '', image, label, className = 'h-44' }) {
  if (image) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-abyss/70 via-transparent to-transparent" />
      </div>
    )
  }
  const [a, b] = PALETTES[hash(seed) % PALETTES.length]
  const shift = hash(seed + 'x') % 60
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(${120 + shift}deg, ${a}, ${b})` }}>
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.22) 1px,transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(circle at 75% 25%, #000, transparent 68%)',
          WebkitMaskImage: 'radial-gradient(circle at 75% 25%, #000, transparent 68%)',
        }}
      />
      <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/25 blur-3xl transition duration-700 group-hover:scale-125" />
      <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-abyss/50 blur-2xl" />
      {label && (
        <span className="absolute bottom-3 left-4 rounded-full bg-abyss/40 px-2.5 py-0.5 font-mono text-[11px] text-white/90 backdrop-blur">
          {label}
        </span>
      )}
    </div>
  )
}

export function PageHeader({ eyebrow, title, children, action }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-4 animate-fadeUp">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-4xl font-bold text-white sm:text-5xl">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-base text-slate-400">{children}</p>}
      </div>
      {action}
    </header>
  )
}

export function SectionTitle({ eyebrow, title, to, cta = 'Ver todo' }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-2xl font-bold text-white sm:text-3xl">{title}</h2>
      </div>
      {to && (
        <Link to={to} className="group inline-flex items-center gap-1.5 text-sm text-sky transition hover:text-white">
          {cta} <IconArrow width={16} height={16} className="transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}

export function Tag({ children, onClick, active }) {
  const cls = `tag ${onClick ? 'cursor-pointer transition hover:bg-sky/20' : ''} ${active ? '!border-neon/60 !bg-neon/15 !text-neon' : ''}`
  return onClick ? <button type="button" className={cls} onClick={onClick}>{children}</button> : <span className={cls}>{children}</span>
}

export function PostCard({ post, feature = false }) {
  const meta = (
    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500">
      <span>{fmtDate(post.published_at)}</span>
      <span className="text-slate-700">•</span>
      <span className="inline-flex items-center gap-1"><IconClock width={12} height={12} />{post.reading_minutes} min</span>
    </div>
  )
  return (
    <Link
      to={`/publicaciones/${post.slug}`}
      className={`cyber-panel hoverable group flex overflow-hidden ${feature ? 'flex-col lg:col-span-2 lg:flex-row' : 'flex-col'}`}
    >
      <div className={feature ? 'lg:w-[46%]' : ''}>
        <Cover seed={post.slug} image={post.cover_url} label={post.category} className={feature ? 'h-52 lg:h-full lg:min-h-[17rem]' : 'h-44'} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        {meta}
        <h3 className={`mt-3 font-bold text-white transition group-hover:text-neon ${feature ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>{post.title}</h3>
        <p className={`mt-3 flex-1 text-slate-400 ${feature ? 'line-clamp-4 text-base' : 'line-clamp-3 text-sm'}`}>{post.excerpt}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">{post.tags.slice(0, 3).map((t) => <Tag key={t}>{t}</Tag>)}</div>
          <IconArrow className="shrink-0 text-sky transition group-hover:translate-x-1 group-hover:text-neon" />
        </div>
      </div>
    </Link>
  )
}

export const Empty = ({ children }) => (
  <div className="cyber-panel p-12 text-center">
    <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] font-mono text-lg text-sky">∅</div>
    <p className="text-sm text-slate-400">{children}</p>
  </div>
)

export const ErrorMsg = ({ error }) =>
  error ? <p className="rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p> : null
