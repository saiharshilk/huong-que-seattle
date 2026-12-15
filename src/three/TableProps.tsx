import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { Herbs, leafGeometry, rng, useInstanceLayout } from './Bowl'

type Hover = ((k: string | null) => void) | undefined

function hoverable(onHover: Hover, key: string) {
  if (!onHover) return {}
  return {
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation()
      onHover(key)
    },
    onPointerOut: () => onHover(null),
  }
}

/** A shallow lathe dish/plate with a cobalt rim. */
export function Dish({ radius = 1, depth = 0.12, rim = '#2B5BA8', color = '#F6F7F4' }: { radius?: number; depth?: number; rim?: string; color?: string }) {
  const { geo, rimGeo } = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, 0.012),
      new THREE.Vector2(radius * 0.55, 0.012),
      new THREE.Vector2(radius * 0.6, 0),
      new THREE.Vector2(radius * 0.8, depth * 0.4),
      new THREE.Vector2(radius, depth),
      new THREE.Vector2(radius * 0.97, depth * 1.08),
      new THREE.Vector2(radius * 0.78, depth * 0.55),
      new THREE.Vector2(radius * 0.6, depth * 0.3),
      new THREE.Vector2(0.001, depth * 0.3),
    ]
    const g = new THREE.LatheGeometry(pts, 48)
    g.computeVertexNormals()
    const r = new THREE.TorusGeometry(radius * 0.985, 0.012, 6, 64)
    r.rotateX(Math.PI / 2)
    r.translate(0, depth * 1.03, 0)
    return { geo: g, rimGeo: r }
  }, [radius, depth])
  return (
    <group>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rimGeo}>
        <meshStandardMaterial color={rim} roughness={0.3} />
      </mesh>
    </group>
  )
}

function LimeWedge(props: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group {...props}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.2, 0.2, 0.16, 16, 1, false, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#6FA63A" roughness={0.45} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} scale={0.9}>
        <cylinderGeometry args={[0.2, 0.2, 0.165, 16, 1, false, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#D6E9A6" roughness={0.6} />
      </mesh>
    </group>
  )
}

function Sprouts({ count = 26 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.012, 0.012, 0.32, 5)
    g.rotateZ(Math.PI / 2)
    return g
  }, [])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(77 + i * 5)
    o.position.set((r() - 0.5) * 0.7, 0.09 + r() * 0.06, (r() - 0.5) * 0.4 + 0.2)
    o.rotation.set(0, r() * Math.PI, (r() - 0.5) * 0.4)
  }, [count])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color="#F3EFD9" roughness={0.5} />
    </instancedMesh>
  )
}

/** Big leaves (Thai basil / mint) on the herb plate. */
function BigLeaves({ count = 18 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => leafGeometry(0.3, 0.13), [])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(300 + i * 3)
    const a = r() * Math.PI * 2
    const rad = Math.sqrt(r()) * 0.45
    o.position.set(Math.cos(a) * rad - 0.1, 0.07 + r() * 0.1, Math.sin(a) * rad - 0.1)
    o.rotation.set((r() - 0.5) * 0.7, r() * Math.PI * 2, (r() - 0.5) * 0.7)
  }, [count])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color="#3F7F2E" roughness={0.5} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

export function HerbPlate({ onHover, lite }: { onHover?: Hover; lite?: boolean }) {
  return (
    <group>
      <group {...hoverable(onHover, 'item_herbs')}>
        <Dish radius={0.78} depth={0.08} />
        <BigLeaves count={lite ? 12 : 18} />
        <Sprouts count={lite ? 16 : 26} />
        <Herbs count={lite ? 8 : 14} area={0.4} y={0.14} seed={41} color="#6DAA45" />
      </group>
      <group {...hoverable(onHover, 'item_lime')}>
        <LimeWedge position={[0.35, 0.12, 0.3]} rotation={[0.2, 0.5, 0.1]} />
        <LimeWedge position={[0.5, 0.12, 0.0]} rotation={[0.1, -0.4, 0.2]} />
      </group>
    </group>
  )
}

export function ChiliDish({ onHover }: { onHover?: Hover }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => new THREE.TorusGeometry(0.04, 0.016, 6, 12), [])
  useInstanceLayout(ref, 14, (i, o) => {
    const r = rng(500 + i * 9)
    const a = r() * Math.PI * 2
    const rad = Math.sqrt(r()) * 0.2
    o.position.set(Math.cos(a) * rad, 0.085 + r() * 0.02, Math.sin(a) * rad)
    o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.6, 0, r())
  })
  return (
    <group {...hoverable(onHover, 'item_chili')}>
      <Dish radius={0.34} depth={0.13} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.07}>
        <circleGeometry args={[0.27, 24]} />
        <meshStandardMaterial color="#B52A1C" roughness={0.25} />
      </mesh>
      <instancedMesh ref={ref} args={[geo, undefined, 14]}>
        <meshStandardMaterial color="#E0402A" roughness={0.4} />
      </instancedMesh>
    </group>
  )
}

export function ChopsticksAndSpoon({ onHover }: { onHover?: Hover }) {
  const spoonBowl = useMemo(() => {
    const g = new THREE.SphereGeometry(0.2, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
    g.scale(1, 0.45, 1.45)
    return g
  }, [])
  return (
    <group>
      {/* ceramic rest */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.16, 0.08, 0.5]} />
        <meshPhysicalMaterial color="#F6F7F4" roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.081, 0]}>
        <boxGeometry args={[0.162, 0.004, 0.42]} />
        <meshStandardMaterial color="#2B5BA8" />
      </mesh>
      <group {...hoverable(onHover, 'item_chopsticks')}>
        {[-0.07, 0.07].map((z, i) => (
          <mesh key={i} position={[-0.85, 0.1, z * 1.2 + i * 0.02]} rotation={[0, 0.03 * (i ? 1 : -1), Math.PI / 2 - 0.05]}>
            <cylinderGeometry args={[0.018, 0.028, 2.2, 8]} />
            <meshStandardMaterial color="#7A3E22" roughness={0.45} />
          </mesh>
        ))}
      </group>
      <group {...hoverable(onHover, 'item_spoon')} position={[-0.25, 0.0, 0.55]} rotation={[0, -0.5, 0]}>
        <mesh geometry={spoonBowl} position={[0, 0.1, 0]}>
          <meshPhysicalMaterial color="#F6F7F4" roughness={0.18} clearcoat={1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.16, -0.45]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.09, 0.035, 0.5]} />
          <meshPhysicalMaterial color="#F6F7F4" roughness={0.18} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.183, -0.47]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.092, 0.002, 0.36]} />
          <meshStandardMaterial color="#2B5BA8" />
        </mesh>
      </group>
    </group>
  )
}
