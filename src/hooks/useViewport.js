import { useEffect, useState } from 'react'

export function useViewport() {
  const get = () => ({ w: typeof window !== 'undefined' ? window.innerWidth : 1024, h: typeof window !== 'undefined' ? window.innerHeight : 768 })
  const [size, setSize] = useState(get)
  useEffect(() => {
    const on = () => setSize(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return size
}
