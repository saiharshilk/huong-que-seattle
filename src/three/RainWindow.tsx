import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { makeLiteRainTextures } from './textures'

/*
 * Rain on a fogged window — an original shader written for this site.
 *  • street(): a procedural, blurred, cool-toned city street (sky, building blocks, bokeh lights).
 *  • beads: a grid of static droplets that fade in and out.
 *  • runners: drops that slide down in columns, wobbling, leaving a clear trail.
 *  • fog: condensation over everything, cleared by drops, trails and the viewer's "wipes".
 * Desktop: rendered every frame into a HALF-RESOLUTION render target.
 * Lite (mobile / low-power): the street + fog are rendered ONCE; a tiny shader scrolls a droplet
 * texture painted once on a 2D canvas.
 */

export const MAX_WIPES = 24
export interface WipeStore {
  pts: THREE.Vector3[] // x, y (uv), strength
  ages: number[]
  add: (u: number, v: number) => void
}

export function useWipeStore(): WipeStore {
  return useMemo(() => {
    const pts = Array.from({ length: MAX_WIPES }, () => new THREE.Vector3(-10, -10, 0))
    const ages = Array.from({ length: MAX_WIPES }, () => 999)
    let cursor = 0
    let last = new THREE.Vector2(-10, -10)
    return {
      pts,
      ages,
      add(u: number, v: number) {
        if (last.distanceTo(new THREE.Vector2(u, v)) < 0.012) return
        last = new THREE.Vector2(u, v)
        pts[cursor].set(u, v, 1)
        ages[cursor] = 0
        cursor = (cursor + 1) % MAX_WIPES
      },
    }
  }, [])
}

const STREET = /* glsl */ `
  float hash1(float n){ return fract(sin(n) * 43758.5453123); }
  float hash2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
  float box(vec2 p, vec2 c, vec2 h, float b){
    vec2 d = abs(p - c) - h;
    float o = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    return 1.0 - smoothstep(-b, b, o);
  }
  // uv in 0..1 across the window, aspect = width/height
  vec3 street(vec2 uv, float blur, float aspect){
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec3 col = mix(vec3(0.42, 0.50, 0.55), vec3(0.74, 0.79, 0.81), smoothstep(0.15, 0.95, uv.y));
    // far buildings
    for (int i = 0; i < 7; i++){
      float fi = float(i);
      float cx = (fi + 0.3 + hash1(fi * 3.1) * 0.4) * aspect / 6.5;
      float w = 0.08 + hash1(fi * 7.7) * 0.16;
      float h = 0.38 + hash1(fi * 1.9) * 0.38;
      float m = box(p, vec2(cx, h * 0.5), vec2(w, h * 0.5), 0.01 + blur);
      vec3 bc = mix(vec3(0.30, 0.36, 0.40), vec3(0.40, 0.44, 0.47), hash1(fi * 5.3));
      col = mix(col, bc, m * 0.85);
      // lit windows
      vec2 g = (p - vec2(cx - w, 0.0)) * vec2(26.0, 30.0);
      float lit = step(0.72, hash2(floor(g) + fi)) * m;
      float win = box(fract(g), vec2(0.5), vec2(0.22, 0.25), 0.05 + blur * 6.0);
      col += vec3(1.0, 0.78, 0.45) * win * lit * 0.35;
    }
    // street + sidewalk
    col = mix(col, vec3(0.20, 0.23, 0.25), 1.0 - smoothstep(0.12 - blur, 0.16 + blur, uv.y));
    // wet reflections
    col += vec3(0.9, 0.75, 0.5) * 0.08 * (1.0 - smoothstep(0.0, 0.14, uv.y)) * (0.5 + 0.5 * sin(p.x * 18.0));
    // bokeh lights
    for (int i = 0; i < 14; i++){
      float fi = float(i);
      vec2 c = vec2(hash1(fi * 12.9) * aspect, 0.06 + hash1(fi * 4.3) * 0.55);
      float r = 0.012 + hash1(fi * 9.1) * 0.03 + blur * 0.35;
      float d = length(p - c);
      float k = 1.0 - smoothstep(r * 0.55, r, d);
      vec3 lc = hash1(fi * 2.2) > 0.72 ? vec3(0.95, 0.35, 0.3) : (hash1(fi * 6.6) > 0.4 ? vec3(1.0, 0.76, 0.42) : vec3(0.7, 0.85, 1.0));
      col += lc * k * (0.55 - blur * 2.0);
    }
    return col;
  }
`

const RAIN_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform vec3 uWipes[${MAX_WIPES}];
  uniform float uFog;
  varying vec2 vUv;
  ${STREET}

  // static beads that fade in and out
  vec3 beads(vec2 uv, float t){
    vec2 g = vec2(uAspect * 34.0, 34.0);
    vec2 id = floor(uv * g);
    vec2 f = fract(uv * g) - 0.5;
    float h = hash2(id);
    vec2 pos = (vec2(hash2(id + 3.1), hash2(id + 7.7)) - 0.5) * 0.6;
    float life = fract(t * 0.05 + h);
    float r = (0.12 + 0.22 * hash2(id + 1.7)) * smoothstep(0.0, 0.15, life) * (1.0 - smoothstep(0.75, 1.0, life));
    vec2 d = f - pos;
    float m = 1.0 - smoothstep(r * 0.7, r, length(d));
    m *= step(0.45, h);
    return vec3(d / max(r, 1e-3) * m, m);
  }

  // drops running down in columns; returns (normal.xy, dropMask, trailMask)
  vec4 runners(vec2 uv, float t){
    const float COLS = 16.0;
    vec4 acc = vec4(0.0);
    float col = floor(uv.x * COLS);
    for (int dx = -1; dx <= 1; dx++){
      float c = col + float(dx);
      for (int k = 0; k < 2; k++){
        float seed = c * 7.13 + float(k) * 31.7;
        if (hash1(seed) < 0.35) continue;
        float speed = 0.05 + hash1(seed + 1.0) * 0.09;
        float phase = hash1(seed + 2.0);
        // stop-start motion, like real drops
        float tt = t * speed + phase;
        float y = 1.15 - fract(tt) * 1.35 - 0.04 * sin(tt * 40.0) * step(0.5, hash1(seed + 4.0));
        float xc = (c + 0.5 + (hash1(seed + 3.0) - 0.5) * 0.6) / COLS;
        float wob = sin(uv.y * 23.0 + seed) * 0.004 + sin(uv.y * 57.0 + seed * 2.0) * 0.002;
        float x = xc + wob;
        vec2 d = (uv - vec2(x, y)) * vec2(uAspect, 1.0);
        float r = 0.012 + hash1(seed + 5.0) * 0.008;
        d.y *= 0.82;
        float m = 1.0 - smoothstep(r * 0.75, r, length(d));
        acc.xy += d / r * m;
        acc.z = max(acc.z, m);
        // trail above the drop
        float above = uv.y - y;
        float len = 0.35 + hash1(seed + 6.0) * 0.4;
        float tw = r * 0.55 * (1.0 - clamp(above / len, 0.0, 1.0));
        float tr = (1.0 - smoothstep(tw * 0.5, tw, abs((uv.x - x) * uAspect))) * step(0.0, above) * step(above, len);
        acc.w = max(acc.w, tr);
        // tiny beads left behind in the trail
        float bead = 1.0 - smoothstep(0.0025, 0.0045, length(vec2((uv.x - x) * uAspect, mod(above, 0.045) - 0.02)));
        acc.z = max(acc.z, bead * step(0.0, above) * step(above, len * 0.8) * 0.9);
      }
    }
    return acc;
  }

  void main(){
    vec2 uv = vUv;
    float t = uTime;
    vec3 b = beads(uv, t);
    vec4 rn = runners(uv, t);
    vec2 n = b.xy + rn.xy;
    float drop = max(b.z, rn.z);

    // wipes
    float wipe = 0.0;
    for (int i = 0; i < ${MAX_WIPES}; i++){
      vec3 w = uWipes[i];
      float d = length((uv - w.xy) * vec2(uAspect, 1.0));
      float edge = 0.085 + 0.02 * sin(atan(uv.y - w.y, uv.x - w.x) * 5.0 + float(i));
      wipe = max(wipe, w.z * (1.0 - smoothstep(edge * 0.55, edge, d)));
    }

    float fog = uFog * (1.0 - wipe) * (1.0 - rn.w * 0.5) * (1.0 - drop * 0.8);
    // through drops the street is refracted (flipped, magnified) and sharp
    vec2 ruv = uv - n * 0.035;
    vec3 sharp = street(ruv, 0.004, uAspect);
    vec3 soft = street(uv, 0.045, uAspect);
    vec3 col = mix(sharp, soft, clamp(fog * 1.2, 0.0, 1.0));
    // condensation: milky, lit warm from inside
    vec3 fogCol = vec3(0.86, 0.87, 0.86);
    col = mix(col, fogCol, fog * 0.62);
    // drop highlights + rims
    col += vec3(1.0) * drop * smoothstep(0.2, 0.9, -n.y) * 0.25;
    col *= 1.0 - drop * smoothstep(0.6, 1.0, length(n)) * 0.25;
    // authored in display space → store linear; the window material encodes back to sRGB
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);
  }
`

const LITE_STATIC_FRAG = /* glsl */ `
  uniform float uAspect;
  varying vec2 vUv;
  ${STREET}
  void main(){
    vec3 sharp = street(vUv, 0.004, uAspect);
    vec3 soft = street(vUv, 0.045, uAspect);
    gl_FragColor = vec4(pow(max(mix(sharp, soft, 0.5), 0.0), vec3(2.2)), 1.0);
  }
`

const LITE_FRAG = /* glsl */ `
  uniform sampler2D uBg;
  uniform sampler2D uBeads;
  uniform sampler2D uStreaks;
  uniform float uTime;
  uniform float uAspect;
  uniform float uFog;
  uniform vec3 uWipes[${MAX_WIPES}];
  varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    vec4 bd = texture2D(uBeads, uv * vec2(uAspect * 1.4, 1.4));
    vec4 st = texture2D(uStreaks, vec2(uv.x * uAspect * 1.2, uv.y * 0.8 + uTime * 0.06));
    vec4 st2 = texture2D(uStreaks, vec2(uv.x * uAspect * 0.9 + 0.37, uv.y * 0.6 + uTime * 0.035));
    float drop = clamp(bd.a + st.a + st2.a * 0.7, 0.0, 1.0);
    float wipe = 0.0;
    for (int i = 0; i < ${MAX_WIPES}; i++){
      vec3 w = uWipes[i];
      float d = length((uv - w.xy) * vec2(uAspect, 1.0));
      wipe = max(wipe, w.z * (1.0 - smoothstep(0.05, 0.09, d)));
    }
    vec3 bg = texture2D(uBg, uv + (bd.rg - 0.5) * 0.01).rgb;
    float fog = uFog * (1.0 - wipe) * (1.0 - drop * 0.8);
    vec3 col = mix(bg, vec3(0.70, 0.72, 0.70), fog * 0.6);
    col += drop * 0.12;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const FS_VERT = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

export function RainWindow({
  width,
  height,
  lite,
  frozen,
  wipes,
  interactive,
  onHover,
  startTime = 7,
}: {
  width: number
  height: number
  lite: boolean
  frozen: boolean
  wipes: WipeStore
  interactive: 'hover' | 'tap' | 'none'
  onHover?: (k: string | null) => void
  startTime?: number
}) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const aspect = width / height
  const fsQuad = useMemo(() => new THREE.PlaneGeometry(2, 2), [])
  const fsCam = useMemo(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), [])

  const res = useMemo(() => {
    // half resolution of a ~2K window → 1024 x (1024 / aspect)
    const w = lite ? 512 : 1024
    const rt = new THREE.WebGLRenderTarget(w, Math.round(w / aspect), { depthBuffer: false })
    rt.texture.colorSpace = THREE.LinearSRGBColorSpace
    return rt
  }, [aspect, lite])

  const rainMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FS_VERT,
        fragmentShader: lite ? LITE_STATIC_FRAG : RAIN_FRAG,
        uniforms: {
          uTime: { value: startTime },
          uAspect: { value: aspect },
          uWipes: { value: wipes.pts },
          uFog: { value: 0.95 },
        },
        depthTest: false,
        depthWrite: false,
      }),
    [aspect, lite, wipes, startTime],
  )
  const fsScene = useMemo(() => {
    const s = new THREE.Scene()
    s.add(new THREE.Mesh(fsQuad, rainMat))
    return s
  }, [fsQuad, rainMat])

  const liteMat = useMemo(() => {
    if (!lite) return null
    const { beads, streaks } = makeLiteRainTextures()
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: LITE_FRAG,
      uniforms: {
        uBg: { value: res.texture },
        uBeads: { value: beads },
        uStreaks: { value: streaks },
        uTime: { value: startTime },
        uAspect: { value: aspect },
        uFog: { value: 0.95 },
        uWipes: { value: wipes.pts },
      },
    })
  }, [lite, res, aspect, wipes, startTime])

  const renderedOnce = useRef(false)
  const renderRT = () => {
    const prev = gl.getRenderTarget()
    gl.setRenderTarget(res)
    gl.render(fsScene, fsCam)
    gl.setRenderTarget(prev)
  }

  useEffect(() => {
    renderedOnce.current = false
    invalidate()
  }, [res, invalidate])

  useEffect(
    () => () => {
      res.dispose()
      rainMat.dispose()
      liteMat?.dispose()
    },
    [res, rainMat, liteMat],
  )

  useFrame((_, dt) => {
    // age wipes → slowly re-fog
    let anyWipe = false
    for (let i = 0; i < MAX_WIPES; i++) {
      if (wipes.ages[i] < 999) {
        wipes.ages[i] += frozen ? 0.016 : dt
        const s = Math.max(0, 1 - Math.max(0, wipes.ages[i] - 2.5) / 5)
        wipes.pts[i].z = s
        if (s > 0) anyWipe = true
        else wipes.ages[i] = 999
      }
    }
    if (lite) {
      if (!renderedOnce.current) {
        renderRT()
        renderedOnce.current = true
      }
      if (liteMat && !frozen) liteMat.uniforms.uTime.value += dt
    } else {
      if (!frozen) rainMat.uniforms.uTime.value += dt
      if (!frozen || anyWipe || !renderedOnce.current) {
        renderRT()
        renderedOnce.current = true
      }
    }
    if (frozen && anyWipe) invalidate()
  })

  const handleMove = (e: ThreeEvent<PointerEvent>) => {
    if (interactive === 'hover' && e.uv) {
      wipes.add(e.uv.x, e.uv.y)
      invalidate()
    }
  }
  const handleDown = (e: ThreeEvent<PointerEvent>) => {
    if (interactive !== 'none' && e.uv) {
      wipes.add(e.uv.x, e.uv.y)
      invalidate()
    }
  }

  return (
    <mesh
      onPointerMove={interactive !== 'none' ? handleMove : undefined}
      onPointerDown={interactive !== 'none' ? handleDown : undefined}
      onPointerOver={onHover ? () => onHover('item_window') : undefined}
      onPointerOut={onHover ? () => onHover(null) : undefined}
    >
      <planeGeometry args={[width, height]} />
      {lite && liteMat ? (
        <primitive object={liteMat} attach="material" />
      ) : (
        <meshBasicMaterial map={res.texture} toneMapped={false} />
      )}
    </mesh>
  )
}
