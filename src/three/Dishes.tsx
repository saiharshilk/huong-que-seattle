import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Bowl, Herbs, rng, useInstanceLayout } from './Bowl'
import { Dish } from './TableProps'

/** Capsule-ish bread (baguette / roll) with scoring slashes. */
function Bread({ length = 1.6, radius = 0.22, slashes = 4 }: { length?: number; radius?: number; slashes?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.CapsuleGeometry(radius, length, 8, 16)
    g.rotateZ(Math.PI / 2)
    g.scale(1, 0.82, 1)
    // golden top, paler underside via vertex colors
    const pos = g.attributes.position
    const top = new THREE.Color('#C98A3E')
    const bottom = new THREE.Color('#E8C88E')
    const colors = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const t = THREE.MathUtils.smoothstep(pos.getY(i), -radius * 0.6, radius * 0.7)
      const c = bottom.clone().lerp(top, t)
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [length, radius])
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial vertexColors roughness={0.7} />
      </mesh>
      {Array.from({ length: slashes }).map((_, i) => (
        <mesh key={i} position={[(-0.5 + (i + 0.5) / slashes) * length, radius * 0.8, 0]} rotation={[Math.PI / 2, 0, 0.7]}>
          <capsuleGeometry args={[0.025, radius * 0.9, 2, 6]} />
          <meshStandardMaterial color="#F1DDB0" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

export function BoKhoSet({ frozen, lite }: { frozen?: boolean; lite?: boolean }) {
  return (
    <group>
      <Bowl kind="bokho" frozen={frozen} lite={lite} pattern="lotus" />
      <group position={[1.55, 0.2, 0.55]} rotation-y={-0.6} scale={0.75}>
        <Bread length={1.1} radius={0.25} slashes={3} />
      </group>
    </group>
  )
}

export function PhoBowl({ frozen, lite }: { frozen?: boolean; lite?: boolean }) {
  return <Bowl kind="pho" frozen={frozen} lite={lite} />
}

export function HuTieuBowl({ frozen, lite }: { frozen?: boolean; lite?: boolean }) {
  return <Bowl kind="namvang" frozen={frozen} lite={lite} />
}

/* ── Bò né: cast-iron plate, steak, two fried eggs, pâté, sizzle ── */
function FriedEgg({ position, rot = 0 }: { position: [number, number, number]; rot?: number }) {
  const white = useMemo(() => {
    const s = new THREE.Shape()
    const n = 20
    const r = rng(Math.floor(rot * 100) + 3)
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const rr = 0.36 * (0.85 + r() * 0.25)
      const x = Math.cos(a) * rr
      const y = Math.sin(a) * rr * 0.85
      if (i === 0) s.moveTo(x, y)
      else s.lineTo(x, y)
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2 })
    g.rotateX(-Math.PI / 2)
    return g
  }, [rot])
  return (
    <group position={position} rotation-y={rot}>
      <mesh geometry={white}>
        <meshStandardMaterial color="#FBF8F0" roughness={0.35} />
      </mesh>
      <mesh position={[0.04, 0.05, -0.02]} scale={[1, 0.6, 1]}>
        <sphereGeometry args={[0.12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#F4A422" roughness={0.15} clearcoat={1} />
      </mesh>
    </group>
  )
}

function Sizzle({ count = 40, frozen }: { count?: number; frozen?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const t = useRef(4)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => rng(900 + i)), [count])
  const base = useMemo(() => seeds.map((r) => ({ a: r() * Math.PI * 2, rad: 0.6 + r() * 0.55, sp: 0.6 + r() * 0.8, ph: r() })), [seeds])
  useFrame((_, dt) => {
    if (!ref.current) return
    if (!frozen) t.current += dt
    base.forEach((b, i) => {
      const life = (t.current * b.sp + b.ph) % 1
      dummy.position.set(Math.cos(b.a) * b.rad, 0.15 + life * 0.55, Math.sin(b.a) * b.rad * 0.8)
      dummy.scale.setScalar((1 - life) * 0.9 + 0.1)
      dummy.updateMatrix()
      ref.current!.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[0.018, 5, 4]} />
      <meshBasicMaterial color="#FFF1D6" toneMapped={false} transparent opacity={0.85} />
    </instancedMesh>
  )
}

export function BoNePlate({ frozen }: { frozen?: boolean }) {
  const plate = useMemo(() => {
    // oval cast-iron plate: lathe, then squash
    const pts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(1.15, 0.0),
      new THREE.Vector2(1.25, 0.06),
      new THREE.Vector2(1.28, 0.14),
      new THREE.Vector2(1.2, 0.15),
      new THREE.Vector2(1.12, 0.07),
      new THREE.Vector2(0.001, 0.07),
    ]
    const g = new THREE.LatheGeometry(pts, 48)
    g.scale(1, 1, 0.78)
    g.computeVertexNormals()
    return g
  }, [])
  const steak = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.45, -0.2)
    s.bezierCurveTo(-0.5, 0.25, 0.1, 0.35, 0.42, 0.18)
    s.bezierCurveTo(0.6, 0.05, 0.45, -0.32, 0.05, -0.3)
    s.bezierCurveTo(-0.2, -0.3, -0.42, -0.3, -0.45, -0.2)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 16 })
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  return (
    <group>
      <mesh geometry={plate}>
        <meshStandardMaterial color="#2A2A2C" roughness={0.45} metalness={0.6} />
      </mesh>
      {/* wooden underliner */}
      <mesh position-y={-0.05} scale={[1, 1, 0.8]}>
        <cylinderGeometry args={[1.42, 1.42, 0.08, 40]} />
        <meshStandardMaterial color="#8A5A3A" roughness={0.7} />
      </mesh>
      <mesh geometry={steak} position={[-0.25, 0.12, 0.15]} rotation-y={0.3}>
        <meshStandardMaterial color="#5A2E1E" roughness={0.6} />
      </mesh>
      <FriedEgg position={[0.45, 0.09, -0.2]} rot={0.4} />
      <FriedEgg position={[0.5, 0.09, 0.35]} rot={1.9} />
      {/* pâté */}
      <mesh position={[-0.55, 0.14, -0.35]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[0.16, 14, 10]} />
        <meshStandardMaterial color="#9A6A4E" roughness={0.8} />
      </mesh>
      <Herbs count={8} area={0.25} y={0.22} seed={61} />
      <Sizzle frozen={frozen} />
    </group>
  )
}

/* ── Bánh mì on a paper wrapper ── */
function Fillings() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => new THREE.BoxGeometry(0.03, 0.03, 0.28), [])
  const colors = useMemo(() => ['#F08A3A', '#F4EBD0', '#4E8F2E', '#8DBF4F', '#C84B3A'], [])
  useInstanceLayout(ref, 26, (i, o) => {
    const r = rng(1200 + i * 3)
    o.position.set(-0.6 + (i / 26) * 1.2, 0.08 + r() * 0.06, (r() - 0.5) * 0.05)
    o.rotation.set((r() - 0.5) * 0.5, (r() - 0.5) * 0.8, (r() - 0.5) * 0.6)
  })
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    for (let i = 0; i < 26; i++) m.setColorAt(i, new THREE.Color(colors[i % colors.length]))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [colors])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, 26]}>
      <meshStandardMaterial roughness={0.55} />
    </instancedMesh>
  )
}

export function BanhMi() {
  const paper = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.4, 1.9, 12, 8)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      // curl the edges up a little, like a wrapper
      pos.setZ(i, Math.pow(Math.abs(y) / 0.95, 3) * 0.25 + Math.sin(x * 3) * 0.015)
    }
    g.computeVertexNormals()
    g.rotateX(-Math.PI / 2)
    return g
  }, [])
  return (
    <group>
      <mesh geometry={paper} position-y={0.01}>
        <meshStandardMaterial color="#D8BE8C" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0.25, 0]} rotation-y={0.25}>
        {/* split baguette: bottom half + fillings + tilted top */}
        <group position={[0, -0.04, 0]} scale={[1, 0.7, 1]}>
          <Bread length={1.35} radius={0.2} slashes={0} />
        </group>
        <Fillings />
        <group position={[0, 0.17, -0.08]} rotation-x={-0.45} scale={[1, 0.75, 1]}>
          <Bread length={1.35} radius={0.2} slashes={4} />
        </group>
      </group>
    </group>
  )
}

export { Dish }
