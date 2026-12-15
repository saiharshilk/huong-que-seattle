import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useMemo, useRef, type RefObject } from 'react'
import { Bowl } from './Bowl'
import { RainWindow, useWipeStore } from './RainWindow'
import { Steam } from './Steam'
import { ChiliDish, ChopsticksAndSpoon, HerbPlate } from './TableProps'
import { FrameReady } from './FrameReady'

export interface HeroSceneProps {
  active: boolean
  frozen: boolean
  lite: boolean
  poster?: boolean
  eventSource?: RefObject<HTMLElement | null>
  scrollRef: { current: number }
  tiltRef: { current: { x: number; y: number } | null }
  onHover?: (k: string | null) => void
  onReady?: () => void
}

const WINDOW_W = 11
const WINDOW_H = 5.6
const WALL = '#9FD3C1'

function Room() {
  return (
    <group>
      {/* table */}
      <mesh position={[0, -0.11, -0.3]}>
        <boxGeometry args={[16, 0.2, 6.4]} />
        <meshStandardMaterial color="#A97B57" roughness={0.55} />
      </mesh>
      {/* mint wall around the window */}
      <mesh position={[0, 7.6, -3.55]}>
        <planeGeometry args={[30, 4.4]} />
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (WINDOW_W / 2 + 4), 2.6, -3.55]}>
          <planeGeometry args={[8, 12]} />
          <meshStandardMaterial color={WALL} roughness={0.9} />
        </mesh>
      ))}
      {/* window frame */}
      <mesh position={[0, 0.04, -3.35]}>
        <boxGeometry args={[WINDOW_W + 0.4, 0.16, 0.5]} />
        <meshStandardMaterial color="#EDE9DF" roughness={0.5} />
      </mesh>
      <mesh position={[0, WINDOW_H + 0.05, -3.5]}>
        <boxGeometry args={[WINDOW_W + 0.4, 0.2, 0.2]} />
        <meshStandardMaterial color="#EDE9DF" roughness={0.5} />
      </mesh>
      {[-WINDOW_W / 2 - 0.1, WINDOW_W / 2 + 0.1].map((x) => (
        <mesh key={x} position={[x, WINDOW_H / 2, -3.5]}>
          <boxGeometry args={[0.2, WINDOW_H, 0.2]} />
          <meshStandardMaterial color="#EDE9DF" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-1.4, WINDOW_H / 2, -3.52]}>
        <boxGeometry args={[0.1, WINDOW_H, 0.12]} />
        <meshStandardMaterial color="#EDE9DF" roughness={0.5} />
      </mesh>
    </group>
  )
}

function Rig({ scrollRef, tiltRef, frozen, steamDensity }: { scrollRef: { current: number }; tiltRef: HeroSceneProps['tiltRef']; frozen: boolean; steamDensity: { current: number } }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const target = useMemo(() => new THREE.Vector3(), [])
  const look = useRef(new THREE.Vector3(0, 0.5, -0.4))
  const sm = useRef({ x: 0, y: 0 })

  useFrame((state, dt) => {
    const aspect = size.width / size.height
    const wide = aspect > 1.15
    const p = THREE.MathUtils.clamp(scrollRef.current, 0, 1)
    // input: pointer on desktop, device tilt on mobile
    const tilt = tiltRef.current
    const ix = tilt ? THREE.MathUtils.clamp(tilt.x, -1, 1) : state.pointer.x
    const iy = tilt ? THREE.MathUtils.clamp(tilt.y, -1, 1) : state.pointer.y
    const k = frozen ? 1 : 1 - Math.pow(0.0015, dt)
    sm.current.x += (ix - sm.current.x) * k
    sm.current.y += (iy - sm.current.y) * k

    // base framing: on wide screens the bowl sits right of the headline; on phones it sits
    // centered in the lower half under the text
    const base = wide
      ? { pos: new THREE.Vector3(0.25, 2.35, 6.4), look: new THREE.Vector3(0.45, 0.95, -0.9) }
      : { pos: new THREE.Vector3(1.4, 3.5, 9.4), look: new THREE.Vector3(1.4, 2.35, -0.6) }
    // scroll: the camera tilts down into the bowl (bowl centre is x=1.55, z=-0.35)
    const into = { pos: new THREE.Vector3(1.55, 3.6, 1.9), look: new THREE.Vector3(1.55, 0.3, -0.5) }
    const pos = base.pos.clone().lerp(into.pos, p)
    pos.x += sm.current.x * 0.35
    pos.y += sm.current.y * 0.12
    camera.position.copy(pos)
    target.copy(base.look).lerp(into.look, p)
    look.current.lerp(target, frozen ? 1 : 0.2)
    camera.lookAt(look.current)
    steamDensity.current = 1 + p * 1.1
  })
  return null
}

function Scene({ frozen, lite, poster, scrollRef, tiltRef, onHover, onReady }: Omit<HeroSceneProps, 'active' | 'eventSource'>) {
  const wipes = useWipeStore()
  const steamDensity = useRef(1)
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  const hover = poster ? undefined : onHover
  return (
    <>
      <color attach="background" args={['#9FB2B9']} />
      <hemisphereLight args={['#C9D8DE', '#6B4A33', 0.55]} />
      <spotLight position={[-3.5, 5.5, 4.5]} angle={0.55} penumbra={0.8} intensity={3.2} decay={0} color="#FFD7A8" />
      <directionalLight position={[0.5, 3, -6]} intensity={1.4} color="#9DB4C0" />
      <pointLight position={[2.2, 2.4, 2.2]} intensity={0.9} decay={0} color="#FFFFFF" />

      <Room />
      <group position={[0, WINDOW_H / 2 + 0.1, -3.6]}>
        <RainWindow
          width={WINDOW_W}
          height={WINDOW_H}
          lite={lite}
          frozen={frozen}
          wipes={wipes}
          interactive={poster ? 'none' : coarse ? 'tap' : 'hover'}
          onHover={hover}
        />
      </group>

      <group position={[1.55, 0, -0.35]}>
        <Bowl kind="namvang" frozen={frozen} lite={lite} onHover={hover} />
        <Steam count={lite ? 22 : 40} position={[0, 0.78, 0]} densityRef={steamDensity} frozen={frozen} />
      </group>
      <group position={[-0.85, 0, 0.75]} rotation-y={0.4}>
        <HerbPlate onHover={hover} lite={lite} />
      </group>
      <group position={[3.45, 0, 0.75]}>
        <ChiliDish onHover={hover} />
      </group>
      <group position={[3.05, 0, -0.95]} rotation-y={-0.35}>
        <ChopsticksAndSpoon onHover={hover} />
      </group>

      <Rig scrollRef={scrollRef} tiltRef={tiltRef} frozen={frozen} steamDensity={steamDensity} />
      {!lite && !poster && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.92} luminanceSmoothing={0.2} intensity={0.45} />
        </EffectComposer>
      )}
      {onReady && <FrameReady onReady={onReady} />}
    </>
  )
}

export default function HeroScene(props: HeroSceneProps) {
  const { active, frozen, lite, poster, eventSource } = props
  return (
    <Canvas
      dpr={[1, lite ? 1.25 : 1.75]}
      frameloop={poster ? 'always' : active ? (frozen ? 'demand' : 'always') : 'never'}
      camera={{ fov: 36, near: 0.1, far: 60, position: [0, 1.75, 4.3] }}
      gl={{ antialias: !lite, powerPreference: lite ? 'low-power' : 'high-performance', preserveDrawingBuffer: !!poster, alpha: false }}
      eventSource={eventSource as RefObject<HTMLElement> | undefined}
      eventPrefix="client"
      aria-hidden="true"
    >
      <Scene {...props} />
    </Canvas>
  )
}
