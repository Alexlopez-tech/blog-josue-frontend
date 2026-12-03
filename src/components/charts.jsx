import { useId, useRef, useState } from 'react'

export const nf = new Intl.NumberFormat('es-MX', { notation: 'compact', maximumFractionDigits: 1 })
export const fmtInt = (n) => (n == null ? '—' : n >= 10000 ? nf.format(n) : new Intl.NumberFormat('es-MX').format(n))

/** Catmull-Rom → cubic Bézier, y clamped so curves never overshoot the chart box. */
function smooth(pts, h) {
  if (pts.length < 2) return ''
  const cl = (y) => Math.max(0, Math.min(h, y))
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const t = 0.18
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${cl(p1[1] + (p2[1] - p0[1]) * t)} ${p2[0] - (p3[0] - p1[0]) * t},${cl(p2[1] - (p3[1] - p1[1]) * t)} ${p2[0]},${p2[1]}`
  }
  return d
}

export function Delta({ value, className = '' }) {
  if (value == null) return <span title="Sin datos del periodo anterior para comparar" className={`rounded-full bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-500 ${className}`}>nuevo</span>
  const up = value >= 0
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] ${up ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300'} ${className}`}>
      {up ? '▲' : '▼'} {Math.abs(value)}%
    </span>
  )
}

export function Sparkline({ data, color = '#38bdf8', height = 40 }) {
  const id = useId()
  const W = 120
  if (!data?.length) return <div style={{ height }} />
  const max = Math.max(1, ...data), n = data.length
  const pts = data.map((v, i) => [(i / Math.max(1, n - 1)) * W, height - 4 - (v / max) * (height - 8)])
  const line = smooth(pts, height)
  return (
    <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${W},${height} L0,${height} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Interactive area chart. rows: [{label, a, b}] */
export function AreaChart({ rows, height = 280, seriesA = 'Pageviews', seriesB = 'Sesiones' }) {
  const id = useId()
  const ref = useRef(null)
  const [hover, setHover] = useState(null)
  const W = 800, H = height
  if (!rows?.length) return <div className="grid place-items-center text-sm text-slate-500" style={{ height }}>Sin datos en el periodo</div>

  const max = Math.max(1, ...rows.flatMap((r) => [r.a, r.b]))
  const top = Math.max(3, Math.ceil((max * 1.15) / 3) * 3) // multiple of 3 -> y-axis ticks are always whole numbers
  const x = (i) => (i / Math.max(1, rows.length - 1)) * W
  const y = (v) => H - (v / top) * (H - 12) - 2
  const A = rows.map((r, i) => [x(i), y(r.a)])
  const B = rows.map((r, i) => [x(i), y(r.b)])
  const la = smooth(A, H), lb = smooth(B, H)

  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    setHover(Math.round(f * (rows.length - 1)))
  }
  const hv = hover != null ? rows[hover] : null
  const step = Math.max(1, Math.floor(rows.length / 6))

  return (
    <div>
      <div ref={ref} className="relative" style={{ height }} onMouseMove={move} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#00f0ff" stopOpacity=".38" />
              <stop offset="1" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((g) => (
            <line key={g} x1="0" x2={W} y1={(H / 4) * g + 2} y2={(H / 4) * g + 2} stroke="rgba(148,163,184,.1)" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${la} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
          <path d={lb} fill="none" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke" opacity=".95" />
          <path d={la} fill="none" stroke="#00f0ff" strokeWidth="2.2" vectorEffect="non-scaling-stroke" style={{ filter: 'drop-shadow(0 0 6px rgba(0,240,255,.55))' }} />
        </svg>
        {/* y-axis labels */}
        <div className="pointer-events-none absolute inset-y-0 left-0 flex flex-col justify-between py-0.5 font-mono text-[10px] text-slate-600">
          {[top, (top * 2) / 3, top / 3, 0].map((v, i) => <span key={i}>{fmtInt(Math.round(v))}</span>)}
        </div>
        {hv && (
          <>
            <div className="pointer-events-none absolute inset-y-0 w-px bg-gradient-to-b from-neon/70 to-transparent" style={{ left: `${(hover / Math.max(1, rows.length - 1)) * 100}%` }} />
            <span className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-neon bg-abyss shadow-glow" style={{ left: `${(hover / Math.max(1, rows.length - 1)) * 100}%`, top: `${(y(hv.a) / H) * 100}%` }} />
            <div
              className="pointer-events-none absolute z-10 w-40 rounded-xl border border-white/10 bg-abyss/90 p-3 text-xs shadow-2xl backdrop-blur-xl"
              style={{ left: `${(hover / Math.max(1, rows.length - 1)) * 100}%`, top: 8, transform: `translateX(${hover > rows.length * 0.65 ? '-108%' : '8%'})` }}
            >
              <p className="mb-2 font-mono text-[11px] text-slate-400">{hv.label}</p>
              <p className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-slate-300"><i className="h-2 w-2 rounded-full bg-neon" />{seriesA}</span><b className="text-white">{fmtInt(hv.a)}</b></p>
              <p className="mt-1 flex items-center justify-between"><span className="flex items-center gap-1.5 text-slate-300"><i className="h-2 w-2 rounded-full bg-cobalt" />{seriesB}</span><b className="text-white">{fmtInt(hv.b)}</b></p>
            </div>
          </>
        )}
      </div>
      <div className="mt-3 flex justify-between pl-8 font-mono text-[10px] text-slate-500">
        {rows.filter((_, i) => i % step === 0).map((r, i) => <span key={i}>{r.short}</span>)}
      </div>
    </div>
  )
}

const COLORS = ['#00f0ff', '#38bdf8', '#2563eb', '#818cf8', '#a78bfa', '#475569']

export function Donut({ items, size = 168, center }) {
  const total = items.reduce((s, i) => s + i.value, 0)
  if (!total) return <div className="grid place-items-center text-sm text-slate-500" style={{ height: size }}>Sin datos</div>
  const r = 15.9155, C = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 40 40" className="-rotate-90">
          <circle cx="20" cy="20" r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="4" />
          {items.map((it, i) => {
            const len = (it.value / total) * C
            const el = (
              <circle key={it.name} cx="20" cy="20" r={r} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="4"
                strokeDasharray={`${Math.max(0, len - 0.8)} ${C}`} strokeDashoffset={-acc} strokeLinecap="round" />
            )
            acc += len
            return el
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div><p className="font-display text-2xl font-bold text-white">{fmtInt(total)}</p><p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">{center}</p></div>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-2.5 text-sm">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2.5">
            <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="min-w-0 flex-1 truncate text-slate-300">{it.name}</span>
            <span className="font-mono text-xs text-slate-500">{Math.round((it.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function BarList({ items, empty = 'Sin datos todavía.' }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  if (!items.length) return <p className="py-6 text-center text-sm text-slate-500">{empty}</p>
  return (
    <ul className="space-y-4">
      {items.map((it, i) => (
        <li key={it.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2.5 text-slate-200">
              <span className="font-mono text-[11px] text-slate-600">{String(i + 1).padStart(2, '0')}</span>
              <span className="truncate font-mono text-[13px]">{it.name}</span>
            </span>
            <span className="font-display font-semibold text-white">{fmtInt(it.value)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full bg-gradient-to-r from-cobalt to-neon" style={{ width: `${(it.value / max) * 100}%`, opacity: 1 - i * 0.07 }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Mini column chart for the last-24h hourly series. */
export function Columns({ rows, height = 120 }) {
  const max = Math.max(1, ...rows.map((r) => r.a))
  return (
    <div className="flex items-end gap-[3px]" style={{ height }}>
      {rows.map((r, i) => (
        <div key={i} title={`${r.label}: ${r.a}`} className="group relative flex-1">
          <div
            className="w-full rounded-t-[3px] bg-gradient-to-t from-cobalt/40 to-neon transition group-hover:brightness-125"
            style={{ height: Math.max(3, (r.a / max) * (height - 4)), opacity: r.a ? 1 : 0.25 }}
          />
        </div>
      ))}
    </div>
  )
}
