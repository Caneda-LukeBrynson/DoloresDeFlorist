import { useState } from 'react'
import { useStore, ARRANGEMENTS } from '../store'
import OrderField from './OrderField'
import StockWarning from './StockWarning'

export default function OrderForm({ inq, order, onDone, onCancel }) {
  const { createOrder, updateOrder } = useStore()
  const [f, setF] = useState(order
    ? { customer: order.customer, item: order.item, qty: order.qty, due: order.due, address: order.address, price: order.price }
    : { customer: inq.name, item: ARRANGEMENTS[0]?.name || '', qty: 1, due: '', address: '', price: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const auto = (ARRANGEMENTS.find((a) => a.name === f.item)?.price || 0) * f.qty
  const price = f.price === '' ? auto : +f.price
  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    const x = { ...f, qty: +f.qty, price }
    const r = await (order ? updateOrder(order.id, x) : createOrder({ ...x, source: 'Inquiry' }, inq.id))
    setBusy(false)
    if (r.error) setErr(r.error)
    else onDone(r.order)
  }
  return (
    <form className="ddf-ofm" onSubmit={submit}>
      <style>{`
        .ddf-ofm {
          --ofm-surface: var(--dash-surface, var(--surface, #ffffff));
          --ofm-alt: var(--dash-surface-alt, var(--surface-alt, #f2f0e8));
          --ofm-ink: var(--dash-ink, var(--ink, #17231c));
          --ofm-muted: var(--dash-muted, var(--muted, #4f5e55));
          --ofm-border: var(--dash-border, var(--border, #d2dad0));
          --ofm-forest: var(--dash-forest, var(--forest, #1b3b2b));
          --ofm-forest-hover: var(--dash-forest-hover, var(--forest-dark, #12281d));
          --ofm-on-forest: var(--dash-on-forest, #ffffff);
          display: flex;
          flex-direction: column;
          gap: 14px;
          color: var(--ofm-ink);
        }
        .ddf-ofm h3 {
          margin: 0;
          font-family: var(--font-display, Georgia, serif);
          font-size: 1.35rem;
          font-weight: 600;
          color: var(--ofm-ink);
        }
        .ddf-ofm-sub { margin: 4px 0 0; font-size: 0.86rem; color: var(--ofm-muted); }
        .ddf-ofm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .ddf-ofm-grid .span2 { grid-column: 1 / -1; }
        .ddf-ofm label.field { display: flex; flex-direction: column; gap: 5px; }
        .ddf-ofm label.field > span {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--ofm-muted);
        }
        .ddf-ofm input,
        .ddf-ofm select {
          width: 100%;
          max-width: none;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid var(--ofm-border);
          background: var(--ofm-alt);
          color: var(--ofm-ink);
          font-family: inherit;
          font-size: 0.92rem;
        }
        .ddf-owner-layout[data-theme="dark"] .ddf-ofm input,
        .ddf-owner-layout[data-theme="dark"] .ddf-ofm select {
          color-scheme: dark;
        }
        .ddf-ofm input:focus,
        .ddf-ofm select:focus {
          outline: 2px solid var(--ofm-forest);
          outline-offset: 1px;
        }
        .ddf-ofm .warn {
          background: #fef8e7;
          border: 1px solid #f3d98b;
          color: #92400e;
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 0.86rem;
        }
        .ddf-ofm .warn p { margin: 0; }
        .ddf-ofm .warn p + p { margin-top: 4px; }
        .ddf-owner-layout[data-theme="dark"] .ddf-ofm .warn {
          background: #332912;
          border-color: #5a4a1d;
          color: #fcd34d;
        }
        .ddf-ofm .err { margin: 0; color: #991b1b; font-weight: 600; font-size: 0.86rem; }
        .ddf-owner-layout[data-theme="dark"] .ddf-ofm .err { color: #fca5a5; }
        .ddf-ofm-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .ddf-ofm-btn {
          border: 1px solid var(--ofm-forest);
          background: var(--ofm-forest);
          color: var(--ofm-on-forest);
          padding: 10px 18px;
          border-radius: 10px;
          font-size: 0.88rem;
          font-weight: 600;
          letter-spacing: 0;
          cursor: pointer;
        }
        .ddf-ofm-btn:hover:not(:disabled) { background: var(--ofm-forest-hover); }
        .ddf-ofm-btn:disabled { opacity: 0.6; cursor: default; }
        .ddf-ofm-btn.secondary {
          background: var(--ofm-surface);
          color: var(--ofm-ink);
          border-color: var(--ofm-border);
        }
        .ddf-ofm-btn.secondary:hover:not(:disabled) { background: var(--ofm-alt); }
        @media (max-width: 560px) { .ddf-ofm-grid { grid-template-columns: 1fr; } }
      `}</style>
      <div>
        <h3>{order ? 'Edit order' : 'Create order from inquiry'}</h3>
        {!order && <p className="ddf-ofm-sub">Fill in the details agreed with {inq.name}. Stock and the daily order limit are checked for you.</p>}
      </div>
      <div className="ddf-ofm-grid">
        <OrderField label="Customer" className="span2"><input value={f.customer} onChange={set('customer')} /></OrderField>
        <OrderField label="Arrangement" className="span2">
          <select value={f.item} onChange={set('item')}>{ARRANGEMENTS.map((a) => <option key={a.name}>{a.name}</option>)}</select>
        </OrderField>
        <OrderField label="Quantity"><input type="number" min="1" value={f.qty} onChange={set('qty')} /></OrderField>
        <OrderField label="Price (₱)"><input type="number" min="0" value={f.price === '' ? auto : f.price} onChange={set('price')} /></OrderField>
        <OrderField label="Due date"><input type="date" value={f.due} onChange={set('due')} /></OrderField>
        <OrderField label="Delivery address"><input value={f.address} onChange={set('address')} /></OrderField>
      </div>
      <StockWarning item={f.item} qty={+f.qty} due={order && f.due === order.due ? '' : f.due} />
      {err && <p className="err" role="alert">{err}</p>}
      <div className="ddf-ofm-actions">
        <button type="submit" className="ddf-ofm-btn" disabled={busy}>
          {busy ? 'Saving...' : order ? 'Save changes' : 'Create order'}
        </button>
        {onCancel && <button type="button" className="ddf-ofm-btn secondary" onClick={onCancel}>Back to messages</button>}
      </div>
    </form>
  )
}
