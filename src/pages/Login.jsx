import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { ErrorMsg } from '../components/ui'

export default function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      nav('/admin')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto mt-8 max-w-md animate-fadeUp">
      <form onSubmit={submit} className="cyber-panel space-y-5 p-8 sm:p-10">
        <div className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-sky to-cobalt font-display text-lg font-bold text-white shadow-glow">◆</span>
          <h1 className="mt-5 text-3xl font-bold text-white">Acceso privado</h1>
          <p className="mt-2 text-sm text-slate-400">Solo para el administrador del sitio.</p>
        </div>
        <ErrorMsg error={error} />
        <div>
          <label className="label">Correo</label>
          <input className="field" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label">Contraseña</label>
          <input className="field" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Verificando…' : 'Entrar'}</button>
      </form>
    </div>
  )
}
