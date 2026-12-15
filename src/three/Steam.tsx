import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { makeSoftSprite } from './textures'

const VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uDensity;
  uniform float uRise;
  uniform float uSpread;
  uniform float uDrift;
  varying float vAlpha;
  varying vec2 vUv;
  varying float vSpin;
  void main(){
    float speed = 0.07 + 0.05 * fract(aSeed * 5.31);
    float life = fract(uTime * speed + aSeed * 7.13);
    vec3 p = vec3(0.0);
    float ang = aSeed * 6.2831;
    float rad = uSpread * sqrt(fract(aSeed * 3.71));
    p.x = cos(ang) * rad;
    p.z = sin(ang) * rad;
    p.y = life * uRise;
    // curl-like drift: two crossed sine fields that bend the column as it rises
    float s1 = sin(life * 3.1 + aSeed * 10.0 + uTime * 0.31);
    float s2 = cos(life * 2.3 + aSeed * 6.0 - uTime * 0.23);
    p.x += (s1 * 0.32 + s2 * 0.12) * life;
    p.z += (s2 * 0.22) * life - life * life * uDrift; // drifts back toward the window
    float size = mix(0.28, 1.25, life) * (0.75 + 0.5 * fract(aSeed * 9.7));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    mv.xy += position.xy * size;
    gl_Position = projectionMatrix * mv;
    vAlpha = smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.5, 1.0, life)) * uDensity;
    vUv = uv;
    vSpin = aSeed * 6.2831 + life * 1.5;
  }
`
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  varying float vAlpha;
  varying vec2 vUv;
  varying float vSpin;
  void main(){
    vec2 c = vUv - 0.5;
    float cs = cos(vSpin), sn = sin(vSpin);
    c = mat2(cs, -sn, sn, cs) * c;
    float a = texture2D(uMap, c * vec2(1.0, 1.6) + 0.5).r;
    // wispy breakup
    a *= 0.65 + 0.35 * sin(c.x * 14.0 + vSpin * 2.0) * sin(c.y * 11.0 - vSpin);
    gl_FragColor = vec4(uColor, a * vAlpha * 0.17);
  }
`

/** Instanced soft sprites rising from a bowl. `density` thickens the steam (scroll). */
export function Steam({
  count = 36,
  position = [0, 0.75, 0] as [number, number, number],
  densityRef,
  frozen,
  rise = 2.4,
  spread = 0.6,
  drift = 1.1,
  startTime = 12,
}: {
  count?: number
  position?: [number, number, number]
  densityRef?: { current: number }
  frozen?: boolean
  rise?: number
  spread?: number
  drift?: number
  startTime?: number
}) {
  const { geo, mat } = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    const g = new THREE.InstancedBufferGeometry()
    g.index = base.index
    g.setAttribute('position', base.attributes.position)
    g.setAttribute('uv', base.attributes.uv)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) seeds[i] = (i + 0.5) / count + Math.sin(i * 12.9898) * 0.01
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1))
    g.instanceCount = count
    const m = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uTime: { value: startTime },
        uDensity: { value: 1 },
        uRise: { value: rise },
        uSpread: { value: spread },
        uDrift: { value: drift },
        uMap: { value: makeSoftSprite() },
        uColor: { value: new THREE.Color(1.25, 1.2, 1.12) },
      },
    })
    return { geo: g, mat: m }
  }, [count, rise, spread, drift, startTime])

  useFrame((_, dt) => {
    if (!frozen) mat.uniforms.uTime.value += dt
    if (densityRef) mat.uniforms.uDensity.value = densityRef.current
  })

  return <mesh geometry={geo} material={mat} position={position} frustumCulled={false} renderOrder={5} />
}
