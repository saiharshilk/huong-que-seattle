import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { makeBowlTexture } from './textures'

/* Seeded random so every render / poster is identical. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const dummy = new THREE.Object3D()

/** Fill an InstancedMesh with matrices from a callback. */
export function useInstanceLayout(
  ref: React.RefObject<THREE.InstancedMesh | null>,
  count: number,
  place: (i: number, o: THREE.Object3D) => void,
  deps: unknown[] = [],
) {
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    for (let i = 0; i < count; i++) {
      dummy.position.set(0, 0, 0)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 1, 1)
      place(i, dummy)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* ── Bowl geometry ───────────────────────────────────────── */
const PROFILE_CTRL: [number, number][] = [
  [0.001, 0.03],
  [0.4, 0.03],
  [0.46, 0.0],
  [0.49, 0.07],
  [0.47, 0.13],
  [0.66, 0.22],
  [0.9, 0.38],
  [1.07, 0.56],
  [1.17, 0.74],
  [1.21, 0.86],
  [1.205, 0.9], // rim top
  [1.16, 0.88],
  [1.11, 0.76],
  [1.01, 0.58],
  [0.84, 0.41],
  [0.6, 0.27],
  [0.3, 0.2],
  [0.001, 0.19],
]

export function makeBowlGeometry(segments = 64) {
  const curve = new THREE.SplineCurve(PROFILE_CTRL.map(([x, y]) => new THREE.Vector2(x, y)))
  const pts = curve.getSpacedPoints(90)
  let rimIdx = 0
  pts.forEach((p, i) => {
    if (p.y > pts[rimIdx].y) rimIdx = i
  })
  let footIdx = 0
  for (let i = 0; i < 20; i++) if (pts[i].y < pts[footIdx].y) footIdx = i
  const n = pts.length - 1
  const geo = new THREE.LatheGeometry(pts, segments)
  geo.computeVertexNormals()
  return {
    geo,
    bands: { outerRim: (rimIdx - 1) / n, innerRim: (rimIdx + 1) / n, foot: footIdx / n },
  }
}

/** Inner radius of the bowl at height y (for placing broth). */
export const BROTH_Y = 0.72
export const BROTH_R = 1.07

/* ── Broth shader: golden, shimmering, slightly translucent ── */
const brothVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const brothFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uDeep;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorld;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
  }
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    float t = uTime * 0.35;
    // caustic-like shimmer
    float n = noise(p * 9.0 + vec2(t, -t * 0.7)) * 0.6 + noise(p * 17.0 - vec2(t * 0.8, t)) * 0.4;
    float shimmer = smoothstep(0.62, 0.9, n);
    // fat droplets on the surface
    vec2 q = p * 14.0 + vec2(sin(t*0.6), cos(t*0.5)) * 0.4;
    float d = noise(q);
    float oil = smoothstep(0.78, 0.82, d) * 0.6;
    vec3 col = mix(uColor, uDeep, smoothstep(0.2, 1.0, r) * 0.6);
    col += vec3(1.0, 0.86, 0.55) * (shimmer * 0.35 + oil * 0.5);
    // fresnel-ish highlight from the window side
    vec3 V = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
    col += vec3(0.62, 0.71, 0.75) * fres * 0.35;
    gl_FragColor = vec4(col, uOpacity);
    #include <colorspace_fragment>
  }
`

export type BowlKind = 'namvang' | 'pho' | 'bokho'

const BROTH: Record<BowlKind, { color: string; deep: string; opacity: number }> = {
  namvang: { color: '#E2B24E', deep: '#B9822A', opacity: 0.82 },
  pho: { color: '#D9A85A', deep: '#A86E2C', opacity: 0.8 },
  bokho: { color: '#C9562A', deep: '#8E3018', opacity: 0.96 },
}

function Broth({ kind, frozen }: { kind: BowlKind; frozen?: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: brothVert,
        fragmentShader: brothFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 3.2 },
          uColor: { value: new THREE.Color(BROTH[kind].color) },
          uDeep: { value: new THREE.Color(BROTH[kind].deep) },
          uOpacity: { value: BROTH[kind].opacity },
        },
      }),
    [kind],
  )
  useFrame((_, dt) => {
    if (!frozen) mat.uniforms.uTime.value += dt
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={BROTH_Y} renderOrder={2} material={mat}>
      <circleGeometry args={[BROTH_R, 48]} />
    </mesh>
  )
}

/* ── Noodles (instanced wavy tubes) ─────────────────────── */
function Noodles({ flat = false, egg = false, count = 22, seed = 3 }: { flat?: boolean; egg?: boolean; count?: number; seed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {
    const r = rng(seed)
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 9; i++) {
      const x = -0.75 + i * 0.19
      pts.push(new THREE.Vector3(x, (r() - 0.5) * 0.05, Math.sin(i * 1.3) * 0.12 + (r() - 0.5) * 0.08))
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, egg ? 0.016 : 0.014, 4, false)
    if (flat) g.scale(1, 0.35, 2.2)
    return g
  }, [flat, egg, seed])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(100 + i * 7 + seed)
    const a = r() * Math.PI * 2
    const rad = r() * 0.38
    o.position.set(Math.cos(a) * rad, BROTH_Y - 0.035 + r() * 0.045, Math.sin(a) * rad)
    o.rotation.set((r() - 0.5) * 0.15, r() * Math.PI * 2, (r() - 0.5) * 0.15)
    const s = 0.8 + r() * 0.45
    o.scale.set(s, 1, 1)
  }, [count, seed])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} renderOrder={1}>
      <meshStandardMaterial
        color={egg ? '#F2CE6B' : '#F5F0E2'}
        roughness={0.45}
        transparent
        opacity={egg ? 0.97 : 0.86}
        emissive={egg ? '#6b4a10' : '#3a362c'}
        emissiveIntensity={0.25}
      />
    </instancedMesh>
  )
}

/* ── Toppings ───────────────────────────────────────────── */
function Slices({ count, color, edge, radius = 0.21, thick = 0.028, seed = 9, ring = 0.55 }: { count: number; color: string; edge: string; radius?: number; thick?: number; seed?: number; ring?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(radius, radius * 0.96, thick, 18, 1)
    g.scale(1, 1, 0.62)
    // colour the rim slightly darker (seared edge)
    const col = new THREE.Color(color)
    const ed = new THREE.Color(edge)
    const pos = g.attributes.position
    const colors = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const isEdge = Math.abs(pos.getY(i)) < thick * 0.49 ? 1 : 0
      const c = isEdge ? ed : col
      colors.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [color, edge, radius, thick])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(seed * 31 + i)
    const a = (i / count) * Math.PI * 1.2 + 0.4 + r() * 0.2
    o.position.set(Math.cos(a) * ring, BROTH_Y + 0.02 + i * 0.006, Math.sin(a) * ring)
    o.rotation.set((r() - 0.5) * 0.25, -a + Math.PI / 2, 0.12 + (r() - 0.5) * 0.2)
  }, [count, seed, ring])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial vertexColors roughness={0.6} />
    </instancedMesh>
  )
}

function Shrimp({ count = 3 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => new THREE.TorusGeometry(0.1, 0.038, 8, 18, Math.PI * 1.35), [])
  useInstanceLayout(ref, count, (i, o) => {
    const a = -0.9 - i * 0.55
    o.position.set(Math.cos(a) * 0.5, BROTH_Y + 0.035, Math.sin(a) * 0.5)
    o.rotation.set(-Math.PI / 2 + 0.25, 0, a + 1.2)
  }, [count])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color="#F08A5D" roughness={0.42} emissive="#7a2410" emissiveIntensity={0.15} />
    </instancedMesh>
  )
}

function QuailEgg({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation-y={0.6}>
      <mesh scale={[1, 0.75, 1.3]} rotation-x={Math.PI}>
        <sphereGeometry args={[0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FBF7EE" roughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.001} scale={[1, 1.3, 1]}>
        <circleGeometry args={[0.1, 20]} />
        <meshStandardMaterial color="#FBF7EE" roughness={0.4} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
        <circleGeometry args={[0.055, 18]} />
        <meshStandardMaterial color="#F2A93B" roughness={0.5} />
      </mesh>
    </group>
  )
}

export function leafGeometry(len = 0.12, width = 0.06) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(width, len * 0.45, 0, len)
  s.quadraticCurveTo(-width, len * 0.45, 0, 0)
  const g = new THREE.ShapeGeometry(s, 4)
  g.rotateX(-Math.PI / 2)
  return g
}

export function Herbs({ count, area = 0.65, y = BROTH_Y + 0.03, seed = 5, color = '#5C9E3A' }: { count: number; area?: number; y?: number; seed?: number; color?: string }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => leafGeometry(), [])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(seed * 13 + i * 3)
    const a = r() * Math.PI * 2
    const rad = Math.sqrt(r()) * area
    o.position.set(Math.cos(a) * rad, y + r() * 0.03, Math.sin(a) * rad)
    o.rotation.set((r() - 0.5) * 0.6, r() * Math.PI * 2, (r() - 0.5) * 0.6)
    const s = 0.6 + r() * 0.7
    o.scale.setScalar(s)
  }, [count, area, y, seed])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color={color} roughness={0.55} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

function GreenOnion({ count, seed = 2, color = '#7CB342', radius = 0.03 }: { count: number; seed?: number; color?: string; radius?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => new THREE.TorusGeometry(radius, radius * 0.32, 5, 10), [radius])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(seed * 17 + i * 5)
    const a = r() * Math.PI * 2
    const rad = Math.sqrt(r()) * 0.75
    o.position.set(Math.cos(a) * rad, BROTH_Y + 0.02, Math.sin(a) * rad)
    o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.4, 0, r())
  }, [count, seed])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color={color} roughness={0.5} />
    </instancedMesh>
  )
}

function Crumbs({ count, color, seed = 4, size = 0.018, area = 0.8 }: { count: number; color: string; seed?: number; size?: number; area?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => new THREE.IcosahedronGeometry(size, 0), [size])
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(seed * 23 + i * 11)
    const a = r() * Math.PI * 2
    const rad = Math.sqrt(r()) * area
    o.position.set(Math.cos(a) * rad, BROTH_Y + 0.012, Math.sin(a) * rad)
    o.rotation.set(r() * 3, r() * 3, r() * 3)
  }, [count, seed])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color={color} roughness={0.6} />
    </instancedMesh>
  )
}

function Chunks({ count, color, kind, seed = 8 }: { count: number; color: string; kind: 'carrot' | 'beef'; seed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(
    () => (kind === 'carrot' ? new THREE.CylinderGeometry(0.09, 0.1, 0.11, 10) : new THREE.DodecahedronGeometry(0.12, 0)),
    [kind],
  )
  useInstanceLayout(ref, count, (i, o) => {
    const r = rng(seed * 29 + i * 7)
    const a = r() * Math.PI * 2
    const rad = 0.15 + r() * 0.6
    o.position.set(Math.cos(a) * rad, BROTH_Y + (kind === 'beef' ? 0.0 : 0.02), Math.sin(a) * rad)
    o.rotation.set(r() * 1.2, r() * 3, r() * 1.2)
    o.scale.set(1, kind === 'beef' ? 0.75 : 1, 1)
  }, [count, seed, kind])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color={color} roughness={kind === 'beef' ? 0.75 : 0.45} />
    </instancedMesh>
  )
}

/* ── The bowl ───────────────────────────────────────────── */
export function Bowl({
  kind = 'namvang',
  frozen = false,
  lite = false,
  pattern = 'wave',
  onHover,
}: {
  kind?: BowlKind
  frozen?: boolean
  lite?: boolean
  pattern?: 'wave' | 'lotus'
  onHover?: (key: string | null) => void
}) {
  const { geo, tex } = useMemo(() => {
    const { geo, bands } = makeBowlGeometry(lite ? 48 : 72)
    return { geo, tex: makeBowlTexture(bands, pattern) }
  }, [lite, pattern])

  const hoverProps = onHover
    ? {
        onPointerOver: (e: { stopPropagation: () => void }) => {
          e.stopPropagation()
          onHover('item_bowl')
        },
        onPointerOut: () => onHover(null),
      }
    : {}

  return (
    <group {...hoverProps}>
      <mesh geometry={geo} castShadow={false}>
        <meshPhysicalMaterial
          map={tex}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>
      {kind === 'namvang' && (
        <>
          <Noodles count={lite ? 14 : 22} seed={3} />
          <Noodles count={lite ? 4 : 7} egg seed={11} />
          <Slices count={4} color="#E7B9A3" edge="#A4553A" />
          <Shrimp count={3} />
          <QuailEgg position={[-0.12, BROTH_Y + 0.04, 0.34]} />
          <GreenOnion count={lite ? 18 : 30} />
          <Herbs count={lite ? 12 : 22} area={0.55} />
          <Crumbs count={lite ? 20 : 40} color="#C98A3A" />
        </>
      )}
      {kind === 'pho' && (
        <>
          <Noodles count={lite ? 14 : 22} flat seed={5} />
          <Slices count={5} color="#B97A69" edge="#7c4436" radius={0.25} thick={0.018} seed={4} ring={0.4} />
          <GreenOnion count={lite ? 16 : 26} seed={7} />
          <GreenOnion count={10} seed={12} color="#EDE6F2" radius={0.07} />
          <Herbs count={lite ? 10 : 18} area={0.6} seed={9} />
        </>
      )}
      {kind === 'bokho' && (
        <>
          <Chunks count={lite ? 6 : 9} color="#E8772E" kind="carrot" />
          <Chunks count={lite ? 6 : 9} color="#6B3A26" kind="beef" seed={14} />
          <Herbs count={lite ? 6 : 12} area={0.5} seed={21} y={BROTH_Y + 0.07} />
          <GreenOnion count={10} seed={31} />
        </>
      )}
      <Broth kind={kind} frozen={frozen} />
    </group>
  )
}
