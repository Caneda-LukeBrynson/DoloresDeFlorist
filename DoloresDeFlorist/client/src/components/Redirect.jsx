import { useEffect } from 'react'

export default function Redirect({ to }) {
  useEffect(() => { location.hash = to }, [to])
  return null
}
