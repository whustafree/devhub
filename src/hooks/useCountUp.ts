import { useEffect, useRef, useState } from 'react'

/** Count-up animation */
export function useCountUp(target: number, duration = 1500): number {
  const [count, setCount] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    let startTime: number | null = null

    const tick = (time: number) => {
      if (!startTime) startTime = time
      const p = Math.min((time - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.floor(eased * target))
      if (p < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }, [target, duration])

  return count
}
