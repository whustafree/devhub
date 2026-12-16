import { useEffect, useRef, useState } from 'react'

/** Count-up animation. Re-runs when target changes (data may arrive async). */
export function useCountUp(target: number, duration = 1500): number {
  const [count, setCount] = useState(0)
  const raf = useRef<number | null>(null)

  useEffect(() => {
    let startTime: number | null = null

    const tick = (time: number) => {
      if (!startTime) startTime = time
      const p = Math.min((time - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.floor(eased * target))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }

    raf.current = requestAnimationFrame(tick)
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [target, duration])

  return count
}
