import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { makeTextTexture } from './textures'
import { FrameReady } from './FrameReady'
import { rng } from './Bowl'

export interface StorefrontSceneProps {
  active: boolean
  frozen: boolean
  lite: boolean
  poster?: boolean
  /** Only true when real hours exist, status is open and no notice is set. */
  openLit: boolean
  shopName: string
  openLabel: string
  onReady?: () => void
}

function useTextTexture(lines: Parameters<typeof makeTextTexture>[0], w: number, h: number, bg?: string) {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  const key = JSON.stringify(lines) + w + h + bg
  useEffect(() => {
    let alive = true
    makeTextTexture(lines, w, h, bg).then((t) => {
      if (alive) {
        setTex(t)
        invalidate()
      }
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return tex
}

function Rain({ count, frozen }: { count: number; frozen: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const drops = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: count }, () => ({ x: (r() - 0.5) * 9, z: 0.4 + r() * 2.6, y: r() * 6, s: 5 + r() * 3 }))
  }, [count])
  const t = useRef(0)
  useFrame((_, dt) => {
    if (!ref.current) return
    if (!frozen) t.current += dt
    drops.forEach((d, i) => {
      const y = ((d.y - t.current * d.s) % 6 + 6) % 6 - 0.5
      dummy.position.set(d.x + y * 0.04, y, d.z)
      dummy.rotation.z = 0.04
      dummy.updateMatrix()
      ref.current!.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.012, 0.28, 0.012]} />
      <meshBasicMaterial color="#DDE7EC" transparent opacity={0.55} />
    </instancedMesh>
  )
}

function Stool({ color, position, rotation = 0 }: { color: string; position: [number, number, number]; rotation?: number }) {
  // low plastic stool: tapered body with a seat and a hand-hole
  return (
    <group position={position} rotation-y={rotation}>
      <mesh position-y={0.32}>
        <cylinderGeometry args={[0.36, 0.44, 0.6, 4, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.64} rotation-y={Math.PI / 4}>
        <boxGeometry args={[0.56, 0.06, 0.56]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position-y={0.645} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.07, 16]} />
        <meshBasicMaterial color="#1F2422" />
      </mesh>
    </group>
  )
}

function Storefront({ openLit, shopName, openLabel }: { openLit: boolean; shopName: string; openLabel: string }) {
  const sign = useTextTexture(
    [
      { text: shopName, font: 'italic 700 96px "Playfair Display"', color: '#A8321F', y: 140 },
    ],
    1400,
    280,
  )
  const openTex = useTextTexture(
    [{ text: openLabel, font: '700 64px "Be Vietnam Pro"', color: openLit ? '#FFF6E0' : '#5b4a46', y: 64 }],
    512,
    128,
    openLit ? '#C2412D' : '#3a3332',
  )
  return (
    <group>
      {/* facade */}
      <mesh position={[0, 2.4, -0.1]}>
        <boxGeometry args={[8.2, 5.2, 0.2]} />
        <meshStandardMaterial color="#F1E6D2" roughness={0.85} />
      </mesh>
      {/* tile kickplate */}
      <mesh position={[0, 0.3, 0.02]}>
        <boxGeometry args={[8.2, 0.6, 0.06]} />
        <meshStandardMaterial color="#2F6F5E" roughness={0.6} />
      </mesh>
      {/* awning */}
      <mesh position={[0, 4.3, 0.55]} rotation-x={0.45}>
        <boxGeometry args={[7.6, 0.08, 1.3]} />
        <meshStandardMaterial color="#2B5BA8" roughness={0.6} />
      </mesh>
      {/* warm interior behind the glass */}
      <mesh position={[-0.9, 2.15, 0.01]}>
        <planeGeometry args={[5.2, 3.1]} />
        <meshBasicMaterial color="#E9B77A" toneMapped={false} />
      </mesh>
      {/* inside: mint wall band with a menu board, pendant lamps, a table and stools */}
      <mesh position={[-0.9, 1.45, 0.015]}>
        <planeGeometry args={[5.2, 1.7]} />
        <meshBasicMaterial color="#8CC3B0" toneMapped={false} />
      </mesh>
      <mesh position={[-2.2, 2.05, 0.02]}>
        <planeGeometry args={[1.3, 0.8]} />
        <meshBasicMaterial color="#FBF7EE" toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-2.2, 2.25 - i * 0.18, 0.025]}>
          <planeGeometry args={[0.9 - i * 0.12, 0.04]} />
          <meshBasicMaterial color="#1D3B33" toneMapped={false} />
        </mesh>
      ))}
      {[-2.6, -0.9, 0.8].map((x) => (
        <group key={x} position={[x, 3.35, 0.03]}>
          <mesh position-y={0.25}>
            <planeGeometry args={[0.02, 0.5]} />
            <meshBasicMaterial color="#3a3332" />
          </mesh>
          <mesh>
            <circleGeometry args={[0.16, 20]} />
            <meshBasicMaterial color="#FFF1C9" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.6, 1.05, 0.02]}>
        <planeGeometry args={[1.6, 0.08]} />
        <meshBasicMaterial color="#7A4A2E" />
      </mesh>
      {[-1.15, -0.05].map((x, i) => (
        <mesh key={x} position={[x, 0.82, 0.022]}>
          <planeGeometry args={[0.34, 0.32]} />
          <meshBasicMaterial color={i ? '#2B5BA8' : '#C2412D'} />
        </mesh>
      ))}
      {/* glass */}
      <mesh position={[-0.9, 2.15, 0.04]}>
        <planeGeometry args={[5.2, 3.1]} />
        <meshPhysicalMaterial color="#C9D8DE" transparent opacity={0.22} roughness={0.05} metalness={0} clearcoat={1} />
      </mesh>
      {/* sign painted on the glass */}
      {sign && (
        <mesh position={[-0.9, 3.0, 0.05]}>
          <planeGeometry args={[4.8, 0.96]} />
          <meshBasicMaterial map={sign} transparent toneMapped={false} />
        </mesh>
      )}
      {/* window frame */}
      {[
        [-0.9, 3.72, 5.4, 0.08],
        [-0.9, 0.58, 5.4, 0.08],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.05]}>
          <boxGeometry args={[w, h, 0.08]} />
          <meshStandardMaterial color="#F7F3EA" />
        </mesh>
      ))}
      {/* door */}
      <mesh position={[2.85, 1.8, 0.02]}>
        <boxGeometry args={[1.5, 3.4, 0.08]} />
        <meshStandardMaterial color="#2F6F5E" roughness={0.5} />
      </mesh>
      <mesh position={[2.85, 2.2, 0.07]}>
        <planeGeometry args={[1.1, 2.0]} />
        <meshBasicMaterial color="#E9BE85" toneMapped={false} />
      </mesh>
      {/* Mở cửa / Open sign — lit only when actually open */}
      {openTex && (
        <mesh position={[2.85, 2.6, 0.1]}>
          <planeGeometry args={[1.0, 0.25]} />
          <meshBasicMaterial map={openTex} toneMapped={!openLit} />
        </mesh>
      )}
      {openLit && <pointLight position={[2.85, 2.6, 0.6]} color="#FF8A6A" intensity={1.2} distance={2.5} />}
      {/* sidewalk */}
      <mesh position={[0, -0.02, 1.6]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[12, 3.6]} />
        <meshStandardMaterial color="#7D8A8F" roughness={0.25} metalness={0.2} />
      </mesh>
      <Stool color="#C2412D" position={[1.2, 0, 1.25]} rotation={0.3} />
    </group>
  )
}

export default function StorefrontScene({ active, frozen, lite, poster, openLit, shopName, openLabel, onReady }: StorefrontSceneProps) {
  return (
    <Canvas
      dpr={[1, lite ? 1.25 : 1.75]}
      frameloop={poster ? 'always' : active ? (frozen ? 'demand' : 'always') : 'never'}
      camera={{ fov: 38, position: [0.4, 2.3, 7.6], near: 0.1, far: 40 }}
      onCreated={({ camera }) => camera.lookAt(0.2, 2.1, 0)}
      gl={{ antialias: true, preserveDrawingBuffer: !!poster, alpha: false }}
      aria-hidden="true"
    >
      <color attach="background" args={['#8A9AA0']} />
      <fog attach="fog" args={['#8A9AA0', 12, 22]} />
      <hemisphereLight args={['#DCE6EA', '#5A6569', 1.3]} />
      <directionalLight position={[-3, 6, 5]} intensity={0.9} color="#9DB4C0" />
      <pointLight position={[-0.9, 2.2, 1.2]} intensity={1.6} distance={5} color="#FFD7A8" />
      <Storefront openLit={openLit} shopName={shopName} openLabel={openLabel} />
      <Rain count={lite ? 120 : 260} frozen={frozen} />
      {onReady && <FrameReady onReady={onReady} />}
    </Canvas>
  )
}
