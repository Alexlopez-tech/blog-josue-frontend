import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { ErrorMsg, PageHeader } from '../components/ui'
import { IconExternal } from '../components/icons'
import { Loader } from '../auth'

const MAX_BYTES = 3_000_000
const TYPES = ['image/png', 'image/jpeg', 'image/webp']

export default function PortfolioAdmin() {
  const [data, setData] = useState(null)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/admin/portfolio').then((d) => { setData(d); setText(d.description) }).catch((e) => setErr(e.message))
  }, [])

  if (!data) return err ? <ErrorMsg error={err} /> : <Loader />

  const run = async (action, ok) => {
    setBusy(true); setErr(''); setMsg('')
    try {
      setData(await action())
      setMsg(ok)
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow choosing the same file again
    if (!file) return
    setMsg('')
    if (!TYPES.includes(file.type)) return setErr('Formato no permitido: usa PNG, JPG o WEBP')
    if (file.size > MAX_BYTES) return setErr('La imagen no puede pesar más de 3 MB')
    run(() => api.upload('/admin/portfolio/image', file), 'Imagen actualizada ✓')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Landing page"
        title="Portafolio"
        action={<Link to="/portafolio" target="_blank" className="btn-ghost">Ver página <IconExternal width={15} height={15} /></Link>}
      />
      <ErrorMsg error={err} />
      {msg && <p className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">{msg}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
        <section className="cyber-panel p-6">
          <p className="label">Imagen</p>
          <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            {data.image_url ? (
              <img src={data.image_url} alt="Imagen actual del portafolio" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center px-4 text-center text-sm text-slate-500">Sin imagen todavía</div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className={`btn-primary cursor-pointer !px-4 !py-2 ${busy ? 'pointer-events-none opacity-50' : ''}`}>
              {data.image_url ? 'Cambiar imagen' : 'Subir imagen'}
              <input type="file" accept={TYPES.join(',')} className="sr-only" onChange={pick} disabled={busy} />
            </label>
            {data.image_url && (
              <button className="btn-danger !px-4 !py-2" disabled={busy} onClick={() => confirm('¿Quitar la imagen?') && run(() => api.del('/admin/portfolio/image'), 'Imagen eliminada')}>
                Quitar
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">PNG, JPG o WEBP · máx. 3 MB · se ve mejor en vertical (4:5).</p>
        </section>

        <form
          className="cyber-panel space-y-4 p-6"
          onSubmit={(e) => { e.preventDefault(); run(() => api.put('/admin/portfolio', { description: text }), 'Descripción guardada ✓') }}
        >
          <div>
            <label className="label" htmlFor="desc">Descripción</label>
            <textarea id="desc" className="field min-h-[16rem]" maxLength={3000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe una presentación breve…" />
            <p className="mt-1 text-right font-mono text-[11px] text-slate-500">{text.length} / 3000</p>
          </div>
          <button className="btn-primary" disabled={busy}>Guardar descripción</button>
        </form>
      </div>
    </div>
  )
}
