export default function CreateOrderBtn({ onClick, label = 'Create order' }) {
  return <button onClick={onClick}>{label}</button>
}