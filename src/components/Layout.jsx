import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useSite } from '../site'
import { IconClose, IconGithub, IconMenu } from './icons'
import { safeHref } from './ui'

const links = [
  ['/', 'Inicio', true],
  ['/publicaciones', 'Publicaciones'],
  ['/proyectos', 'Proyectos'],
  ['/carrera', 'Carrera'],
  ['/portafolio', 'Portafolio'],
]

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

export default function Layout() {
  const { settings } = useSite()
  const [open, setOpen] = useState(false)
  const item = ({ isActive }) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
    }`

  return (
    <div className="flex min-h-screen flex-col">
      <div className="cyber-grid" />

      <header className="sticky top-3 z-40 mx-auto w-full max-w-6xl px-4">
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-abyss/60 py-2 pl-2 pr-2 shadow-[0_12px_40px_-16px_rgba(0,0,0,.9)] backdrop-blur-xl lg:pr-3">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky to-cobalt font-display text-sm font-bold text-white shadow-glow">
              {initials(settings?.owner_name) || 'JL'}
            </span>
            <span className="truncate font-display text-sm font-semibold text-white">{settings?.owner_name || 'Blog'}</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={item}>{label}</NavLink>)}
          </nav>

          <button className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-200 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menú">
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>

        {open && (
          <nav className="cyber-panel mt-2 flex flex-col gap-1 bg-abyss p-2 lg:hidden" onClick={() => setOpen(false)}>
            {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={item}>{label}</NavLink>)}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-12">
        <Outlet />
      </main>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-display text-sm font-semibold text-white">{settings?.owner_name}</p>
            <p className="mt-1 text-xs text-slate-500">{settings?.tagline}</p>
          </div>
          <div className="flex items-center gap-5 text-sm text-slate-400">
            {settings?.github_url && (
              <a className="inline-flex items-center gap-1.5 transition hover:text-white" href={safeHref(settings.github_url)} target="_blank" rel="noreferrer">
                <IconGithub width={16} height={16} /> GitHub
              </a>
            )}
            {settings?.linkedin_url && <a className="transition hover:text-white" href={safeHref(settings.linkedin_url)} target="_blank" rel="noreferrer">LinkedIn</a>}
            {settings?.contact_email && <a className="transition hover:text-white" href={`mailto:${settings.contact_email}`}>Contacto</a>}
          </div>
          <p className="font-mono text-[11px] text-slate-600">© {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  )
}
