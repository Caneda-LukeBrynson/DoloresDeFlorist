import { useState } from 'react'
import { useStore } from '../store'
import PublicBar from '../components/PublicBar'
import OrderField from '../components/OrderField'

export default function Login() {
  const { login, register } = useStore()
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ username: '', password: '', name: '', contact: '', address: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const go = (r) => {
    if (r.error) return setErr(r.error)
    location.hash = r.user.role === 'owner' ? '#/owner' : '#/customer'
  }
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    const r = await (mode === 'login' ? login(f.username, f.password) : register(f))
    setBusy(false)
    go(r)
  }
  return (
    <main className="wrap public">
      <PublicBar />
      <h1>{mode === 'login' ? 'Log in' : 'Create customer account'}</h1>
      <form className="panel" onSubmit={submit}>
        {mode === 'register' && (
          <>
            <OrderField label="Full name"><input value={f.name} onChange={set('name')} /></OrderField>
            <OrderField label="Phone or Messenger name"><input value={f.contact} onChange={set('contact')} /></OrderField>
            <OrderField label="Delivery address"><input value={f.address} onChange={set('address')} /></OrderField>
          </>
        )}
        <OrderField label="Username"><input value={f.username} onChange={set('username')} autoComplete="username" /></OrderField>
        <OrderField label="Password"><input type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></OrderField>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="actions">
          <button type="submit" disabled={busy}>{mode === 'login' ? 'Log in' : 'Create account'}</button>
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr('') }}>
            {mode === 'login' ? 'New customer? Create an account' : 'Back to log in'}
          </button>
        </div>
      </form>
      <div className="panel">
        <strong>Demo accounts</strong>
        <p>Owner: owner / owner123<br />Customer: customer / customer123</p>
      </div>
    </main>
  )
}
