import { useEffect, useRef, useState } from 'react'

/** Smooth mouse position (0..1) with lerp for trailing effect */
export function useSmoothMouse(): { x: number; y: number } {
  const pos = useRef({ x: 0.5, y: 0.5 })
  const [smooth, setSmooth] = useState({ x: 0.5, y: 0.5 })
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pos.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      }
    }

    const tick = () => {
      setSmooth(prev => ({
        x: prev.x + (pos.current.x - prev.x) * 0.06,
        y: prev.y + (pos.current.y - prev.y) * 0.06,
      }))
      raf.current = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    raf.current = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [])

  return smooth
}
