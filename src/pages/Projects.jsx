import { useEffect, useState } from 'react'
import { api } from '../api'
import RichContent from '../components/RichContent'
import { Cover, Empty, PageHeader, Tag, safeHref } from '../components/ui'
import { IconExternal, IconGithub } from '../components/icons'
import { Loader } from '../auth'

export default function Projects() {
  const [items, setItems] = useState(null)
  const [open, setOpen] = useState(null)

  useEffect(() => {
    api.get('/public/projects').then(setItems).catch(() => setItems([]))
  }, [])

  return (
    <div>
      <PageHeader eyebrow="Trabajo" title="Proyectos">Cosas que he construido, con su stack y enlaces.</PageHeader>
      {items === null ? <Loader /> : items.length === 0 ? <Empty>Aún no hay proyectos.</Empty> : (
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((p) => (
            <article key={p.id} className="cyber-panel hoverable group flex flex-col overflow-hidden">
              <Cover seed={p.slug} image={p.image_url} label={p.featured ? '★ Destacado' : null} className="h-48" />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-2xl font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.summary}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">{p.tech_tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
                {open === p.id && p.content_html && (
                  <div className="mt-6 border-t border-white/5 pt-6 text-sm"><RichContent html={p.content_html} /></div>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                  {p.demo_url && <a className="btn-primary !px-4 !py-2" href={safeHref(p.demo_url)} target="_blank" rel="noreferrer">Demo <IconExternal width={15} height={15} /></a>}
                  {p.repo_url && <a className="btn-ghost !px-4 !py-2" href={safeHref(p.repo_url)} target="_blank" rel="noreferrer"><IconGithub width={15} height={15} /> Código</a>}
                  {p.content_html && (
                    <button className="ml-auto text-sm text-slate-400 transition hover:text-white" onClick={() => setOpen(open === p.id ? null : p.id)}>
                      {open === p.id ? 'Ocultar detalles' : 'Ver detalles'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
