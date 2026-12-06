import Brand from './Brand'
import SessionLinks from './SessionLinks'

export default function PublicBar() {
  return (
    <header className="bar">
      <Brand />
      <nav aria-label="Main">
        <a href="#/">Home</a>
        <a href="#/order">Order online</a>
        <a href="#/track">Track order</a>
        <SessionLinks />
      </nav>
    </header>
  )
}
