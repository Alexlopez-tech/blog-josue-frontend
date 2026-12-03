import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-5 text-4xl font-bold text-white sm:text-5xl">Esta página no existe</h1>
      <p className="mt-4 text-slate-400">Revisa la dirección o vuelve al inicio.</p>
      <Link to="/" className="btn-primary mt-9">Ir al inicio</Link>
    </div>
  )
}
