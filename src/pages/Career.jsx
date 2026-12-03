import { useEffect, useState } from 'react'
import { api } from '../api'
import RichContent from '../components/RichContent'
import { Empty, PageHeader, safeHref } from '../components/ui'
import { IconExternal } from '../components/icons'
import { Loader } from '../auth'

export const KINDS = {
  experience: 'Experiencia',
  education: 'Formación académica',
  certification: 'Certificaciones',
  course: 'Cursos',
}

const fmt = (d) => (d ? new Date(d + 'T00:00').toLocaleDateString('es-MX', { year: 'numeric', month: 'short' }) : '')
const range = (i) => `${fmt(i.start_date)}${i.start_date || i.end_date ? ' — ' : ''}${i.end_date ? fmt(i.end_date) : i.start_date ? 'Actual' : ''}`

export default function Career() {
  const [items, setItems] = useState(null)
  useEffect(() => {
    api.get('/public/career').then(setItems).catch(() => setItems([]))
  }, [])

  return (
    <div>
      <PageHeader eyebrow="Trayectoria" title="Carrera">Formación, cursos, certificaciones y experiencia profesional.</PageHeader>
      {items === null ? <Loader /> : items.length === 0 ? <Empty>Aún no hay registros.</Empty> : (
        <div className="space-y-16">
          {Object.entries(KINDS).map(([kind, label]) => {
            const list = items.filter((i) => i.kind === kind)
            if (!list.length) return null
            return (
              <section key={kind}>
                <div className="mb-8 flex items-center gap-4">
                  <h2 className="text-2xl font-bold text-white">{label}</h2>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-xs text-slate-400">{list.length}</span>
                  <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                </div>
                <ol className="relative space-y-8 pl-8 sm:pl-10">
                  <span className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-neon/60 via-sky/20 to-transparent sm:left-[9px]" />
                  {list.map((i) => (
                    <li key={i.id} className="relative">
                      <span className="absolute -left-8 top-1.5 grid h-4 w-4 place-items-center rounded-full border border-neon/60 bg-abyss shadow-glow sm:-left-10 sm:h-5 sm:w-5">
                        <span className="h-1.5 w-1.5 rounded-full bg-neon" />
                      </span>
                      <div className="cyber-panel hoverable p-6">
                        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                          <div>
                            <h3 className="text-xl font-semibold text-white">{i.title}</h3>
                            {i.organization && <p className="mt-1 text-sm text-slate-400">{i.organization}</p>}
                          </div>
                          <span className="rounded-full border border-sky/20 bg-sky/10 px-3 py-1 font-mono text-xs text-sky">{range(i)}</span>
                        </div>
                        {i.description_html && <div className="mt-4 text-sm"><RichContent html={i.description_html} /></div>}
                        {i.url && (
                          <a href={safeHref(i.url)} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm text-sky transition hover:text-white">
                            Ver credencial <IconExternal width={14} height={14} />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
