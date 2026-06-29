import { useEffect, useRef, useState } from 'react'

interface Props { target: number; duration?: number; suffix?: string; prefix?: string }

export default function AnimatedCounter({ target, duration = 1500, suffix = '', prefix = '' }: Props) {
  const [val, setVal] = useState(0)
  const start = useRef<number | null>(null)

  useEffect(() => {
    start.current = null
    let raf: number
    const step = (ts: number) => {
      if (!start.current) start.current = ts
      const progress = Math.min((ts - start.current) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setVal(Math.floor(ease * target))
      if (progress < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return <span>{prefix}{val.toLocaleString()}{suffix}</span>
}
