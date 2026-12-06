import { useStore } from '../store'

export default function SessionLinks({ hideDashboard }) {
  const { user, logout } = useStore()
  if (!user) return <a href="#/login">Log in</a>
  return (
    <>
      {!hideDashboard && <a href={user.role === 'owner' ? '#/owner' : '#/customer'}>Dashboard</a>}
      <span>Signed in as {user.name} ({user.role})</span>
      <button onClick={logout}>Log out</button>
    </>
  )
}
