import { useState } from 'react'
import { useStore } from '../store'
import OrderField from '../components/OrderField'

export default function Stock() {
  const { stock, setQty, addStock } = useStore()
  const [n, setN] = useState({ name: '', qty: '', min: '' })
  const add = () => { if (n.name && n.qty !== '') { addStock(n.name, +n.qty, +n.min || 0); setN({ name: '', qty: '', min: '' }) } }
  const set = (k) => (e) => setN({ ...n, [k]: e.target.value })
  return (
    <>
      <h1>Flower & Supply Stock</h1>
      <div className="tw">
        <table>
          <thead><tr><th>Name</th><th>Quantity</th><th>Low Threshold</th><th>Status</th></tr></thead>
          <tbody>
            {stock.map((s) => (
              <tr key={s.id} className={s.qty <= s.min ? 'low' : ''}>
                <td>{s.name}</td>
                <td>
                <input
                  type="number" min="0" key={`${s.id}-${s.qty}`} defaultValue={s.qty} aria-label={`${s.name} quantity`}
                  onBlur={(e) => { const v = Math.max(0, +e.target.value || 0); if (v !== s.qty) setQty(s.id, v) }}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                />
              </td>
                <td>{s.min}</td>
                <td style={{ color: s.qty <= s.min ? '#b02a37' : 'green', fontWeight: 'bold' }}>{s.qty <= s.min ? 'Low Stock' : 'OK'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel" style={{ maxWidth: 420 }}>
        <h3>Add Stock Item</h3>
        <OrderField label="Name"><input value={n.name} onChange={set('name')} /></OrderField>
        <OrderField label="Quantity"><input type="number" min="0" value={n.qty} onChange={set('qty')} /></OrderField>
        <OrderField label="Low alert at"><input type="number" min="0" value={n.min} onChange={set('min')} /></OrderField>
        <div><button onClick={add}>Add Stock Item</button></div>
      </div>
    </>
  )
}
