import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FavoriteId } from '../content/business'
import { makeTileTexture } from './textures'
import { BanhMi, BoKhoSet, BoNePlate, HuTieuBowl, PhoBowl } from './Dishes'
import { FrameReady } from './FrameReady'
import waveTile from '../assets/tiles/wave.svg'

export interface FavoritesSceneProps {
  active: boolean
  frozen: boolean
  lite: boolean
  poster?: boolean
  dish: FavoriteId
  onReady?: () => void
}

function DishModel({ id, frozen, lite }: { id: FavoriteId; frozen: boolean; lite: boolean }) {
  switch (id) {
    case 'hu-tieu-nam-vang':
      return <HuTieuBowl frozen={frozen} lite={lite} />
    case 'bo-kho':
      return <BoKhoSet frozen={frozen} lite={lite} />
    case 'bo-ne':
      return <BoNePlate frozen={frozen} />
    case 'pho':
      return <PhoBowl frozen={frozen} lite={lite} />
    case 'banh-mi':
      return <BanhMi />
  }
}

function Tray({ dish, frozen, lite }: { dish: FavoriteId; frozen: boolean; lite: boolean }) {
  const spin = useRef<THREE.Group>(null)
  const swap = useRef<THREE.Group>(null)
  const [shown, setShown] = useState<FavoriteId>(dish)
  const scale = useRef(1)
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    invalidate()
  }, [dish, invalidate])

  useFrame((_, dt) => {
    if (spin.current && !frozen) spin.current.rotation.y += dt * 0.18
    // swap: shrink → change model → grow
    const want = dish === shown ? 1 : 0
    if (frozen) {
      if (dish !== shown) setShown(dish)
      scale.current = 1
    } else {
      scale.current += (want - scale.current) * Math.min(1, dt * 9)
      if (dish !== shown && scale.current < 0.04) setShown(dish)
    }
    if (swap.current) swap.current.scale.setScalar(Math.max(0.001, scale.current))
    if (frozen && dish !== shown) invalidate()
  })

  return (
    <group ref={spin} rotation-y={0.5}>
      {/* aluminium tray */}
      <mesh position-y={0.03}>
        <cylinderGeometry args={[2.05, 2.0, 0.06, 64]} />
        <meshStandardMaterial color="#D9DEE0" metalness={0.25} roughness={0.35} />
      </mesh>
      <mesh position-y={0.075} rotation-x={Math.PI / 2}>
        <torusGeometry args={[2.04, 0.04, 8, 72]} />
        <meshStandardMaterial color="#C3CACD" metalness={0.3} roughness={0.3} />
      </mesh>
      <group ref={swap} position-y={0.08}>
        <DishModel id={shown} frozen={frozen} lite={lite} />
      </group>
    </group>
  )
}

function TileFloor() {
  const invalidate = useThree((s) => s.invalidate)
  const tex = useMemo(() => makeTileTexture(waveTile, 6, () => invalidate()), [invalidate])
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial map={tex} roughness={0.75} />
    </mesh>
  )
}

export default function FavoritesScene({ active, frozen, lite, poster, dish, onReady }: FavoritesSceneProps) {
  return (
    <Canvas
      dpr={[1, lite ? 1.25 : 1.75]}
      frameloop={poster ? 'always' : active ? (frozen ? 'demand' : 'always') : 'never'}
      camera={{ fov: 34, position: [0, 3.0, 4.3], near: 0.1, far: 40 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.45, 0)}
      gl={{ antialias: true, preserveDrawingBuffer: !!poster, alpha: false }}
      aria-hidden="true"
    >
      <color attach="background" args={['#F7F3EA']} />
      <fog attach="fog" args={['#F7F3EA', 8, 14]} />
      <hemisphereLight args={['#FFF6EA', '#9FD3C1', 0.7]} />
      <spotLight position={[-3, 6, 4]} angle={0.6} penumbra={0.9} intensity={2.6} decay={0} color="#FFD7A8" />
      <directionalLight position={[3, 4, -3]} intensity={0.8} color="#9DB4C0" />
      <TileFloor />
      <Tray dish={dish} frozen={frozen} lite={lite} />
      {onReady && <FrameReady onReady={onReady} />}
    </Canvas>
  )
}
