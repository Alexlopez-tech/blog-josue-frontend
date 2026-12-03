import { useEffect, useState } from 'react'
import { api, setToken } from '../api'
import { useSite } from '../site'
import { ErrorMsg, PageHeader } from '../components/ui'
import { Loader } from '../auth'

export default function SettingsPage() {
  const { reload } = useSite()
  const [s, setS] = useState(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState('')
  const [pwErr, setPwErr] = useState('')

  useEffect(() => { api.get('/admin/settings').then(setS).catch((e) => setErr(e.message)) }, [])
  if (!s) return err ? <ErrorMsg error={err} /> : <Loader />
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }))

  const save = async (e) => {
    e.preventDefault(); setMsg(''); setErr('')
    try {
      const { id, ...body } = s
      setS(await api.put('/admin/settings', body)); setMsg('Configuración guardada ✓'); reload()
    } catch (e2) { setErr(e2.message) }
  }

  const changePw = async (e) => {
    e.preventDefault(); setPwMsg(''); setPwErr('')
    if (pw.new_password !== pw.confirm) return setPwErr('Las contraseñas nuevas no coinciden')
    try {
      const { access_token } = await api.post('/auth/change-password', { current_password: pw.current_password, new_password: pw.new_password })
      setToken(access_token)
      setPw({ current_password: '', new_password: '', confirm: '' }); setPwMsg('Contraseña actualizada ✓')
    } catch (e2) { setPwErr(e2.message) }
  }

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Sistema" title="Configuración" />

      <form onSubmit={save} className="cyber-panel space-y-4 p-5">
        <ErrorMsg error={err} />
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
        <div><label className="label">Título del blog</label><input className="field" value={s.blog_title} onChange={(e) => set('blog_title', e.target.value)} /></div>
        <div><label className="label">Nombre del titular</label><input className="field" value={s.owner_name} onChange={(e) => set('owner_name', e.target.value)} /></div>
        <div><label className="label">Eslogan</label><input className="field" value={s.tagline} onChange={(e) => set('tagline', e.target.value)} /></div>
        <div><label className="label">Bio</label><textarea className="field" rows={3} value={s.bio} onChange={(e) => set('bio', e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label">GitHub</label><input className="field" value={s.github_url || ''} onChange={(e) => set('github_url', e.target.value || null)} /></div>
          <div><label className="label">LinkedIn</label><input className="field" value={s.linkedin_url || ''} onChange={(e) => set('linkedin_url', e.target.value || null)} /></div>
          <div><label className="label">Correo de contacto</label><input className="field" value={s.contact_email || ''} onChange={(e) => set('contact_email', e.target.value || null)} /></div>
        </div>
        <button className="btn-primary">Guardar</button>
      </form>

      <form onSubmit={changePw} className="cyber-panel space-y-4 p-5">
        <p className="label">Cambiar contraseña</p>
        <ErrorMsg error={pwErr} />
        {pwMsg && <p className="text-sm text-emerald-300">{pwMsg}</p>}
        <input className="field" type="password" placeholder="Contraseña actual" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
        <input className="field" type="password" placeholder="Nueva contraseña (mín. 8)" minLength={8} required value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
        <input className="field" type="password" placeholder="Confirmar nueva contraseña" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
        <button className="btn-primary">Actualizar contraseña</button>
      </form>
    </div>
  )
}
