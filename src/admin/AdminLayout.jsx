import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { useSite } from '../site'
import { IconBriefcase, IconChart, IconClose, IconCog, IconDoc, IconExternal, IconFolder, IconMenu, IconUser } from '../components/icons'

const links = [
  ['/admin', 'Métricas', IconChart, true],
  ['/admin/publicaciones', 'Publicaciones', IconDoc],
  ['/admin/proyectos', 'Proyectos', IconFolder],
  ['/admin/carrera', 'Carrera', IconBriefcase],
  ['/admin/portafolio', 'Portafolio', IconUser],
  ['/admin/configuracion', 'Configuración', IconCog],
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const { settings } = useSite()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)

  const item = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-gradient-to-r from-sky/15 to-transparent text-white shadow-[inset_2px_0_0_#00f0ff]' : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`

  return (
    <div className="min-h-screen">
      <div className="cyber-grid" />

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-abyss/70 px-4 py-3 backdrop-blur-xl lg:hidden">
        <button className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5" onClick={() => setOpen(true)} aria-label="Menú"><IconMenu /></button>
        <span className="font-display text-sm font-semibold text-white">Panel de administración</span>
        <span className="w-10" />
      </header>

      {open && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}

      <div className="mx-auto flex max-w-[90rem] gap-8 px-4 py-6 lg:px-6">
        <aside
          className={`fixed inset-y-3 left-3 z-50 flex w-64 flex-col rounded-3xl border border-white/10 bg-abyss p-4 shadow-2xl transition-transform duration-300 lg:sticky lg:top-6 lg:z-0 lg:h-[calc(100vh-3rem)] lg:translate-x-0 lg:bg-night/40 lg:shadow-none lg:backdrop-blur-xl ${open ? 'translate-x-0' : '-translate-x-[115%]'}`}
        >
          <div className="mb-6 flex items-center justify-between px-1">
            <Link to="/admin" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-sky to-cobalt font-display font-bold text-white shadow-glow">◆</span>
              <span className="leading-tight">
                <span className="block font-display text-sm font-semibold text-white">Panel</span>
                <span className="block max-w-[9rem] truncate text-[11px] text-slate-500">{settings?.owner_name}</span>
              </span>
            </Link>
            <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Cerrar"><IconClose /></button>
          </div>

          <nav className="flex-1 space-y-1" onClick={() => setOpen(false)}>
            <p className="label !mb-2 px-3.5 !text-slate-600">Gestión</p>
            {links.map(([to, label, Icon, end]) => (
              <NavLink key={to} to={to} end={end} className={item}><Icon width={18} height={18} />{label}</NavLink>
            ))}
          </nav>

          <div className="space-y-3 border-t border-white/5 pt-4">
            <Link to="/" target="_blank" className="flex items-center justify-between rounded-xl px-3.5 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white">
              Ver sitio público <IconExternal width={15} height={15} />
            </Link>
            <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky to-cobalt text-xs font-bold text-white">
                {(user?.full_name || 'A').split(' ').slice(0, 2).map((w) => w[0]).join('')}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-white">{user?.full_name}</p>
                <p className="truncate font-mono text-[10px] text-slate-500">{user?.email}</p>
              </div>
              <button className="rounded-lg px-2 py-1 text-xs text-red-300 transition hover:bg-red-500/10" onClick={() => { logout(); nav('/login') }}>Salir</button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-10"><Outlet /></main>
      </div>
    </div>
  )
}
