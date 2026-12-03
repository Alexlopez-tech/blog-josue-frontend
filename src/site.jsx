import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from './api'

const SiteCtx = createContext({ settings: null, reload: () => {} })
export const useSite = () => useContext(SiteCtx)

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(null)
  const load = () => api.get('/public/settings').then(setSettings).catch(() => {})

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (settings) document.title = settings.blog_title
  }, [settings])

  return <SiteCtx.Provider value={{ settings, reload: load }}>{children}</SiteCtx.Provider>
}

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now())
const stored = (store, key) => {
  try {
    let v = store.getItem(key)
    if (!v) store.setItem(key, (v = uid()))
    return v
  } catch {
    return uid()
  }
}

let lastTracked = null // React StrictMode runs effects twice in dev: count each route change once

/** Scrolls to top and reports each public page view to metrics-navigation (via the backend). */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    if (lastTracked === pathname) return
    lastTracked = pathname
    if (pathname.startsWith('/admin') || pathname === '/login') return
    if (navigator.doNotTrack === '1') return
    fetch('/api/public/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
        session: stored(sessionStorage, 'blog_sid'),
        visitor: stored(localStorage, 'blog_vid'),
      }),
    }).catch(() => {})
  }, [pathname])
  return null
}
