export default function ActionBox({ inq, onHandled, onOrder }) {
  return (
    <div className="actions">
      <button onClick={onOrder}>Create order</button>
      <button onClick={onHandled} disabled={inq.status === 'Handled'}>Mark as handled</button>
    </div>
  )
}
