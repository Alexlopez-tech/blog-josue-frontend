import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { Empty, PageHeader, PostCard, Tag } from '../components/ui'
import { IconSearch } from '../components/icons'
import { Loader } from '../auth'

export default function Posts() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const tag = params.get('tag') || ''
  const category = params.get('category') || ''
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1)
  const [search, setSearch] = useState(q)
  const [data, setData] = useState(null)
  const [facets, setFacets] = useState({ tags: [], categories: [] })

  const set = (patch) => {
    const next = Object.fromEntries(params)
    Object.assign(next, { page: 1 }, patch)
    Object.keys(next).forEach((k) => (next[k] === '' || next[k] == null) && delete next[k])
    setParams(next)
  }

  useEffect(() => {
    api.get('/public/posts/facets').then(setFacets).catch(() => {})
  }, [])

  useEffect(() => {
    setData(null)
    api.get(`/public/posts${api.qs({ q, tag, category, page, size: 9 })}`).then(setData).catch(() => setData({ items: [], total: 0, size: 9 }))
  }, [q, tag, category, page])

  const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1
  const hasFilters = q || tag || category

  return (
    <div>
      <PageHeader eyebrow="Blog" title="Publicaciones">Artículos técnicos, tutoriales y notas de desarrollo.</PageHeader>

      <form onSubmit={(e) => { e.preventDefault(); set({ q: search }) }} className="relative mb-6">
        <IconSearch className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="field !rounded-full !py-3.5 pl-12 pr-28 text-base"
          placeholder="Buscar por título, tema o contenido…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 !py-2">Buscar</button>
      </form>

      {(facets.categories.length > 0 || facets.tags.length > 0) && (
        <div className="mb-10 flex flex-wrap items-center gap-2">
          {facets.categories.map((c) => (
            <Tag key={c.name} active={category === c.name} onClick={() => set({ category: category === c.name ? '' : c.name })}>
              {c.name} · {c.count}
            </Tag>
          ))}
          {facets.categories.length > 0 && facets.tags.length > 0 && <span className="mx-1 h-4 w-px bg-white/10" />}
          {facets.tags.map((t) => (
            <Tag key={t.name} active={tag === t.name} onClick={() => set({ tag: tag === t.name ? '' : t.name })}>#{t.name}</Tag>
          ))}
          {hasFilters && (
            <button className="ml-2 text-xs text-slate-500 underline-offset-4 hover:text-white hover:underline" onClick={() => { setSearch(''); setParams({}) }}>
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {data === null ? <Loader /> : data.items.length === 0 ? (
        <Empty>No se encontraron publicaciones.</Empty>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((p) => <PostCard key={p.id} post={p} />)}</div>
      )}

      {pages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-3 text-sm">
          <button className="btn-ghost !py-2" disabled={page <= 1} onClick={() => set({ page: page - 1 })}>← Anterior</button>
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-slate-300">{page} / {pages}</span>
          <button className="btn-ghost !py-2" disabled={page >= pages} onClick={() => set({ page: page + 1 })}>Siguiente →</button>
        </div>
      )}
    </div>
  )
}
