import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { PageHeader } from '../components/ui'
import { IconRefresh } from '../components/icons'
import { AreaChart, BarList, Columns, Delta, Donut, Sparkline, fmtInt } from '../components/charts'
import { Loader } from '../auth'

const RANGES = [7, 30, 90]
const d = (s) => new Date(s)
const dayLabel = (s) => d(s).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
const hourLabel = (s) => d(s).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })

function Card({ title, subtitle, right, children, className = '' }) {
  return (
    <section className={`cyber-panel min-w-0 p-6 ${className}`}>
      {(title || right) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

function Kpi({ label, value, delta, spark, color, hint }) {
  return (
    <div className="cyber-panel hoverable overflow-hidden p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="label !mb-0">{label}</p>
        {delta !== undefined && <Delta value={delta} />}
      </div>
      <p className="mt-3 font-display text-4xl font-bold tracking-tight text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {spark ? (
        <div className="-mx-5 -mb-5 mt-4 opacity-90"><Sparkline data={spark} color={color} /></div>
      ) : (
        <p className="mt-4 text-[11px] text-slate-600">La API no entrega serie diaria de esta métrica</p>
      )}
    </div>
  )
}

function Status({ ok, label }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] ${ok ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300' : 'border-amber-400/25 bg-amber-400/10 text-amber-300'}`}>
      <i className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-emerald-400' : 'bg-amber-400'}`} />{label}
    </span>
  )
}

const Tile = ({ n, label }) => (
  <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
    <p className="font-display text-3xl font-bold text-white">{n}</p>
    <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
  </div>
)

export default function Dashboard() {
  const [days, setDays] = useState(30)
  const [mode, setMode] = useState('day')
  const [data, setData] = useState(null)
  const [integ, setInteg] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const load = (n = days) => {
    setBusy(true)
    setErr('')
    api.get(`/admin/metrics/dashboard?days=${n}`)
      .then((r) => {
        setData(r)
        // little history yet → the hourly view tells the story better than a flat daily line
        if (r.series.filter((p) => p.pageviews > 0).length <= 2 && r.hourly.some((p) => p.pageviews > 0)) setMode('hour')
      })
      .catch((e) => setErr(e.message))
      .finally(() => setBusy(false))
    api.get('/admin/integrations/status').then(setInteg).catch(() => {})
  }
  useEffect(() => { load(days) }, [days])

  const rows = useMemo(() => {
    if (!data) return []
    const src = mode === 'day' ? data.series : data.hourly
    return src.map((p) => ({
      a: p.pageviews, b: p.sessions,
      label: mode === 'day' ? dayLabel(p.date) : `${dayLabel(p.date)} · ${hourLabel(p.date)}`,
      short: mode === 'day' ? dayLabel(p.date) : hourLabel(p.date),
    }))
  }, [data, mode])

  if (err && !data) return <p className="text-red-400">{err}</p>
  if (!data) return <Loader />

  const t = data.totals
  const pv = data.series.map((p) => p.pageviews)
  const se = data.series.map((p) => p.sessions)
  const pps = data.series.map((p) => (p.sessions ? p.pageviews / p.sessions : 0))
  const peak = data.hourly.reduce((m, p) => (p.pageviews > (m?.pageviews ?? -1) ? p : m), null)
  const last24 = data.hourly.map((p) => ({ a: p.pageviews, label: hourLabel(p.date) }))
  const total24 = data.hourly.reduce((s, p) => s + p.pageviews, 0)
  const c = data.content

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analítica"
        title="Métricas"
        action={
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-white/10 bg-white/[0.04] p-1">
              {RANGES.map((r) => (
                <button key={r} onClick={() => setDays(r)} className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${days === r ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
                  {r} d
                </button>
              ))}
            </div>
            <button className="btn-ghost !h-10 !w-10 !p-0" onClick={() => load()} aria-label="Actualizar">
              <IconRefresh className={busy ? 'animate-spin' : ''} />
            </button>
          </div>
        }
      />

      <div className="-mt-4 flex flex-wrap items-center gap-2">
        <Status ok={data.upstream_ok} label={`metrics-navigation · ${data.upstream_ok ? 'conectado' : 'sin conexión'}`} />
        {integ && <Status ok={integ.static_sites_generator} label={`static-sites-generator · ${integ.static_sites_generator ? 'conectado' : 'sin conexión'}`} />}
        <span className="font-mono text-[11px] text-slate-500">sitio “{data.site}” · últimos {data.days} días</span>
      </div>
      {data.error && <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{data.error}</p>}

      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 transition-opacity ${busy ? 'opacity-60' : ''}`}>
        <Kpi label="Pageviews" value={fmtInt(t.pageviews)} delta={data.deltas.pageviews} spark={pv} color="#00f0ff" hint="vs. periodo anterior" />
        <Kpi label="Visitantes únicos" value={fmtInt(t.visitors)} delta={data.deltas.visitors} hint="estimados" />
        <Kpi label="Sesiones" value={fmtInt(t.sessions)} delta={data.deltas.sessions} spark={se} color="#2563eb" />
        <Kpi label="Páginas / sesión" value={t.pages_per_session ?? '—'} spark={pps} color="#818cf8" hint="profundidad de navegación" />
      </div>

      <Card
        title="Tráfico"
        subtitle={mode === 'day' ? `Pageviews y sesiones por día · ${data.days} días` : 'Pageviews y sesiones por hora · últimas 24 h'}
        right={
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-3 font-mono text-[11px] text-slate-400 sm:flex">
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-neon" />Pageviews</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-cobalt" />Sesiones</span>
            </div>
            <div className="flex rounded-full border border-white/10 bg-white/[0.04] p-1">
              {[['day', 'Diario'], ['hour', '24 h']].map(([k, l]) => (
                <button key={k} onClick={() => setMode(k)} className={`rounded-full px-3 py-1 font-mono text-xs transition ${mode === k ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>{l}</button>
              ))}
            </div>
          </div>
        }
      >
        <div className="pl-8"><AreaChart rows={rows} /></div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Rutas más consultadas" subtitle="Páginas con más vistas" className="lg:col-span-2">
          <BarList items={data.top_routes} />
        </Card>
        <Card title="Fuentes de tráfico" subtitle="De dónde llegan tus visitas">
          <Donut items={data.referrers} center="visitas" />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title="Actividad de las últimas 24 h"
          subtitle="Pageviews por hora"
          className="lg:col-span-2"
          right={peak && peak.pageviews > 0 && (
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Hora pico</p>
              <p className="font-display text-lg font-semibold text-white">{hourLabel(peak.date)} <span className="text-sm text-slate-500">· {peak.pageviews}</span></p>
            </div>
          )}
        >
          <Columns rows={last24} />
          <div className="mt-3 flex justify-between font-mono text-[10px] text-slate-600">
            <span>{last24[0]?.label}</span><span>{fmtInt(total24)} en total</span><span>{last24.at(-1)?.label}</span>
          </div>
        </Card>
        <Card title="Orígenes" subtitle="Hosts que reportan visitas">
          <BarList items={data.hosts} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Contenido del sitio" subtitle="Estado de tu CMS" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Tile n={c.posts_published} label="Publicados" />
            <Tile n={c.posts_draft} label="Borradores" />
            <Tile n={c.projects} label="Proyectos" />
            <Tile n={c.career_items} label="Carrera" />
            <Tile n={c.static_built} label="Sitios estáticos" />
          </div>
          {c.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">{c.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}</div>
          )}
        </Card>
        <Card title="Tráfico de agentes IA" subtitle="Crawlers y asistentes">
          {data.agents && data.agents.requests > 0 ? (
            <>
              <p className="font-display text-3xl font-bold text-white">{fmtInt(data.agents.requests)} <span className="text-sm font-normal text-slate-500">peticiones</span></p>
              <div className="mt-4"><BarList items={data.agents.top} /></div>
            </>
          ) : (
            <p className="py-6 text-center text-sm leading-relaxed text-slate-500">Sin peticiones de agentes.<br />Requiere ingesta edge/CDN en metrics-navigation.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
