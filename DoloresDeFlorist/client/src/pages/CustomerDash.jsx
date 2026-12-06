import { useStore } from '../store'
import SessionLinks from '../components/SessionLinks'
import Brand from '../components/Brand'
import TrackCard from '../components/TrackCard'
import WebOrderForm from './WebOrderForm'

function MyOrders() {
  const { myOrders } = useStore()
  return (
    <>
      <h1>My orders</h1>
      {myOrders.length === 0 && <p>You have no orders yet. Use Order flowers to place one.</p>}
      <div className="ilist">{myOrders.map((o) => <TrackCard key={o.id} order={o} />)}</div>
    </>
  )
}

const tabs = [['orders', 'My orders'], ['order', 'Order flowers']]
const views = { orders: MyOrders, order: WebOrderForm }

export default function CustomerDash({ tab }) {
  const cur = views[tab] ? tab : 'orders'
  const View = views[cur]
  return (
    <div className="wrap">
      <header className="bar">
        <Brand />
        <nav aria-label="Customer">
          {tabs.map(([k, label]) => <a key={k} href={`#/customer/${k}`} className={cur === k ? 'on' : ''}>{label}</a>)}
          <a href="#/">View shop</a>
          <SessionLinks hideDashboard />
        </nav>
      </header>
      <View />
    </div>
  )
}
