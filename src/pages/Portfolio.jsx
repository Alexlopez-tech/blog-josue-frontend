import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useSite } from '../site'
import { SectionTitle } from '../components/ui'
import { IconArrow } from '../components/icons'

// Fixed list: exactly the technologies the owner works with.
const SKILLS = [
  ['Java', 'Jv'],
  ['Python', 'Py'],
  ['C++', 'C++'],
  ['C', 'C'],
  ['HTML', '</>'],
  ['JavaScript', 'JS'],
  ['MySQL', 'SQL'],
]

/**
 * Arched portrait. The blue grading is pure CSS layered on top (the stored photo is untouched),
 * so any uploaded picture matches the site palette. Hovering reveals the original colours.
 */
function Portrait({ src, name, initials, role }) {
  return (
    <div className="relative mx-auto w-full max-w-[24rem] px-3 sm:px-0">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-neon/25 via-cobalt/30 to-transparent blur-3xl" />
      {/* offset outline arch + dot matrix */}
      <div className="absolute -top-4 bottom-4 left-7 right-[-0.25rem] -z-10 rounded-b-3xl rounded-t-full border border-sky/25 sm:-right-5 sm:left-5" />
      <div
        className="absolute -bottom-6 left-0 -z-10 h-32 w-32 opacity-60 sm:-left-8"
        style={{ backgroundImage: 'radial-gradient(rgba(56,189,248,.8) 1.2px, transparent 1.2px)', backgroundSize: '14px 14px' }}
      />

      <div className="rounded-b-[1.75rem] rounded-t-full bg-gradient-to-b from-neon via-sky/30 to-cobalt/70 p-[2px] shadow-glow-lg">
        <figure className="group relative aspect-[4/5] overflow-hidden rounded-b-[1.65rem] rounded-t-full bg-night">
          {src ? (
            <>
              <img
                src={src}
                alt={`Fotografía de ${name}`}
                className="h-full w-full scale-[1.12] object-cover object-[50%_50%] brightness-[1.28] contrast-[1.06] saturate-[.9] transition duration-700 group-hover:scale-[1.16] group-hover:saturate-100"
              />
              <div className="pointer-events-none absolute inset-0 bg-[#1d4ed8] opacity-30 mix-blend-color transition-opacity duration-700 group-hover:opacity-0" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(0,240,255,.45),transparent_55%)] mix-blend-soft-light" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_5%_70%,rgba(37,99,235,.55),transparent_50%)] mix-blend-screen opacity-60" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-abyss via-abyss/50 to-transparent" />
            </>
          ) : (
            <div className="grid h-full place-items-center bg-gradient-to-br from-night via-[#0f1f4d] to-cobalt/60">
              <span className="font-display text-7xl font-bold text-white/25">{initials}</span>
            </div>
          )}
          <figcaption className="absolute inset-x-0 bottom-0 p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-neon">{role}</p>
            <p className="mt-1 font-display text-xl font-semibold text-white">{name.split(' ').slice(0, 2).join(' ')}</p>
          </figcaption>
        </figure>
      </div>

      <div className="cyber-panel absolute right-0 top-[9%] flex animate-float items-center gap-3 !rounded-2xl px-4 py-3 sm:-right-8">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky to-cobalt font-mono text-xs font-bold text-white">{'</>'}</span>
        <span className="leading-tight">
          <b className="block font-display text-lg text-white">{SKILLS.length}</b>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">tecnologías</span>
        </span>
      </div>
    </div>
  )
}

export default function Portfolio() {
  const { settings } = useSite()
  const [data, setData] = useState({ description: '', image_url: null })

  useEffect(() => {
    api.get('/public/portfolio').then(setData).catch(() => {})
  }, [])

  const name = settings?.owner_name || '…'
  const words = name.split(' ').filter(Boolean)
  const initials = words.slice(0, 2).map((w) => w[0]).join('')
  const role = settings?.tagline?.split('·')[0]?.trim() || 'Software Developer'
  const half = Math.ceil(words.length / 2)

  return (
    <div className="space-y-28">
      <section className="grid items-center gap-16 pt-4 lg:grid-cols-[1.1fr_.9fr] lg:gap-12 lg:pt-8">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="eyebrow animate-fadeUp">Portafolio</p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] sm:text-6xl xl:text-7xl animate-fadeUp">
            <span className="block text-white">{words.slice(0, half).join(' ')}</span>
            <span className="gradient-text glow-text block pb-1">{words.slice(half).join(' ')}</span>
          </h1>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-neon to-transparent lg:mx-0" />
          <p className="mx-auto mt-6 max-w-xl whitespace-pre-line break-words text-lg leading-relaxed text-slate-400 lg:mx-0 animate-fadeUp">
            {data.description || `${role}.`}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3 lg:justify-start animate-fadeUp">
            <Link to="/proyectos" className="btn-primary">Ver proyectos <IconArrow width={16} height={16} /></Link>
            {settings?.contact_email && <a href={`mailto:${settings.contact_email}`} className="btn-ghost">Contactar</a>}
          </div>
        </div>

        <div className="order-1 pt-4 lg:order-2 animate-fadeUp">
          <Portrait src={data.image_url} name={name} initials={initials} role={role} />
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Habilidades" title="Lenguajes y tecnologías que manejo" />
        <ul className="flex flex-wrap justify-center gap-4 lg:grid lg:grid-cols-7">
          {SKILLS.map(([label, mark]) => (
            <li key={label} className="cyber-panel hoverable group flex w-[calc(50%-0.5rem)] flex-col items-center gap-3 px-3 py-6 sm:w-36 lg:w-auto">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-sky/25 bg-sky/10 font-mono text-sm font-bold text-sky transition group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-sky group-hover:to-cobalt group-hover:text-white group-hover:shadow-glow">
                {mark}
              </span>
              <span className="font-display text-sm font-semibold text-white">{label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
