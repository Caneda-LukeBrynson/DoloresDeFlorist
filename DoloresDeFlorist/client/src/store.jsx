import { createContext, useContext, useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const MAX_PER_DAY = 6
export const STATUSES = ['Awaiting approval', 'Preparing', 'Out for delivery', 'Delivered', 'Completed', 'Cancelled', 'Declined']
// Filled from the database when the app loads. Pages read it while rendering.
export const ARRANGEMENTS = []
export const dayCount = (orders, d) => orders.filter((o) => o.due === d && !['Cancelled', 'Declined'].includes(o.status)).length

const Ctx = createContext()
export const useStore = () => useContext(Ctx)

async function call(path, { method = 'GET', body, token } = {}) {
  try {
    const headers = {}
    if (body) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { error: data.error || 'Something went wrong. Please try again.', status: res.status }
    return { data }
  } catch {
    return { error: 'Cannot reach the server. Make sure the back end is running.' }
  }
}

const missing = (x) => !x.customer || !x.item || !x.qty || !x.due || !x.address

export function StoreProvider({ children }) {
  const [data, setData] = useState({ inquiries: [], orders: [], stock: [], notifs: [] })
  const [phase, setPhase] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ddf-user')) || null } catch { return null }
  })
  const token = user?.token

  const signIn = (a) => { setUser(a); try { localStorage.setItem('ddf-user', JSON.stringify(a)) } catch { /* storage unavailable */ } }
  const signOut = () => { setUser(null); try { localStorage.removeItem('ddf-user') } catch { /* storage unavailable */ } }

  const refresh = async () => {
    const r = await call('/shop/state', { token })
    if (r.error) return r
    const s = r.data
    if (user && s.role !== user.role) { signOut(); return {} }
    ARRANGEMENTS.splice(0, ARRANGEMENTS.length, ...s.arrangements)
    setData({ inquiries: s.inquiries, orders: s.orders, stock: s.stock, notifs: s.notifs })
    return {}
  }

  useEffect(() => {
    refresh().then((r) => {
      if (r.error) { setLoadError(r.error); setPhase((p) => (p === 'ready' ? p : 'error')) } else setPhase('ready')
    })
  }, [token])

  const act = async (path, body) => {
    const r = await call(path, { method: 'POST', body: body ?? {}, token })
    if (r.status === 401) signOut()
    else if (!r.error) await refresh()
    return r
  }
  // For buttons that have no form to show an error in.
  const run = async (path, body) => {
    const r = await act(path, body)
    if (r.error) alert(r.error)
  }
  const authCall = async (path, body) => {
    const r = await call(`/auth/${path}`, { method: 'POST', body })
    if (r.error) return { error: r.error }
    signIn(r.data)
    return { user: r.data }
  }
  const result = (r) => (r.error ? { error: r.error } : { order: r.data })
  const code = (id) => encodeURIComponent(id)

  if (phase === 'loading') return <p style={{ padding: 24 }}>Loading…</p>
  if (phase === 'error') {
    return (
      <div style={{ padding: 24 }}>
        <h2>Cannot reach the server</h2>
        <p>{loadError}</p>
        <button onClick={() => location.reload()}>Try again</button>
      </div>
    )
  }

  const value = {
    ...data,
    user,
    myOrders: data.orders.filter((o) => user?.customerId && o.customerId === user.customerId),
    login: (username, password) => authCall('login', { username: username.trim(), password }),
    register: (f) => {
      if (!f.name || !f.contact || !f.address || !f.username || !f.password) return Promise.resolve({ error: 'Please fill in every field.' })
      return authCall('register', { name: f.name, contact: f.contact, address: f.address, username: f.username.trim(), password: f.password })
    },
    logout: () => { signOut(); location.hash = '#/' },
    reply: (id, text) => run(`/shop/inquiries/${id}/reply`, { text }),
    handle: (id) => run(`/shop/inquiries/${id}/handle`),
    createOrder: async (x, inqId) => {
      if (missing(x)) return { error: 'Fill in all order details first.' }
      return result(await act('/shop/orders', { ...x, inquiryId: inqId }))
    },
    submitWeb: async (x) => {
      if (missing(x) || !x.contact) return { error: 'Please fill in every field.' }
      return result(await act('/shop/orders/web', x))
    },
    updateOrder: async (id, x) => {
      if (missing(x)) return { error: 'Fill in all order details first.' }
      return result(await act(`/shop/orders/${code(id)}/update`, x))
    },
    setStatus: (id, status) => run(`/shop/orders/${code(id)}/status`, { status }),
    accept: (id) => run(`/shop/orders/${code(id)}/accept`),
    // Customers confirm from the tracking link, so this works without a login.
    received: async (id) => {
      const r = await call(`/shop/track/${code(id)}/received`, { method: 'POST', body: {} })
      if (r.error) alert(r.error)
      else if (token) await refresh()
      return r
    },
    refresh: () => refresh(),
    // Inquiries come from the website form. Customers use the private reference link to read replies.
    sendInquiry: async (x) => {
      const r = await act('/shop/inquiries', x)
      return r.error ? { error: r.error } : { inquiry: r.data }
    },
    getInquiry: (ref) => call(`/shop/inquiry/${encodeURIComponent(ref)}`),
    messageInquiry: (ref, text) => call(`/shop/inquiry/${encodeURIComponent(ref)}/message`, { method: 'POST', body: { text } }),
    track: (id) => call(`/shop/track/${code(id)}`),
    setQty: (id, qty) => run(`/shop/stock/${id}/qty`, { qty }),
    addStock: (name, qty, min) => run('/shop/stock', { name, qty, min }),
    clearNotifs: () => run('/shop/notifications/clear'),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
