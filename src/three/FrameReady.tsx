import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

/** Calls onReady once, after the scene has actually drawn a couple of frames. */
export function FrameReady({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  const done = useRef(false)
  useFrame(({ invalidate }) => {
    if (done.current) return
    n.current++
    if (n.current >= 3) {
      done.current = true
      onReady()
    } else invalidate()
  })
  return null
}
