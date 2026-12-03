const TOKEN_KEY = 'blog_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY))

async function request(method, path, body, file) {
  const headers = { 'Content-Type': file ? file.type : 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`/api${path}`, { method, headers, body: file || (body ? JSON.stringify(body) : undefined) })
    .catch(() => { throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.') })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token && path !== '/auth/login') {
      setToken(null)
      window.dispatchEvent(new Event('auth:logout'))
    }
    const detail = data?.detail
    const msg = Array.isArray(detail) ? detail.map((d) => String(d.msg).replace(/^Value error, /, '')).join(', ') : detail
    throw new Error(msg || `Error ${res.status}`)
  }
  return data
}

const qs = (params) => {
  const p = new URLSearchParams()
  Object.entries(params || {}).forEach(([k, v]) => v !== '' && v != null && p.set(k, v))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const api = {
  get: (p) => request('GET', p),
  post: (p, b) => request('POST', p, b),
  put: (p, b) => request('PUT', p, b),
  del: (p) => request('DELETE', p),
  upload: (p, file) => request('PUT', p, undefined, file),
  qs,
}
