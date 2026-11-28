import * as THREE from 'three'
import { coverPoint, isWindy, PAINTED_MOON, PAINTED_SUN, screenWind, type SkyConfig } from './backdrop'

/*
 * A transparent WebGL layer over the painted background photo. Everything is
 * animated on the GPU: particles live in a 3D box in front of the camera and
 * wrap around inside the shader, so near drops are big and fast and far ones
 * small and slow, with no per-frame CPU work.
 *
 * Every material writes premultiplied colour. A pixel with alpha 0 adds light
 * to the page (glows, flashes, aurora); alpha > 0 covers it (clouds, fog).
 */

export interface SkyHandle {
  dispose(): void
}

const NOISE = /* glsl */ `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}`

const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

// Shared by the particle shaders: half the view height at a given depth (fov 60°).
const BOX = /* glsl */ `
uniform float uTime, uAspect, uH, uPR;
const float TAN = 0.57735;`

type Uniforms = Record<string, THREE.IUniform>

interface Layer {
  object: THREE.Object3D
  update?(t: number, dt: number): void
}

function material(vertexShader: string, fragmentShader: string, uniforms: Uniforms) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    premultipliedAlpha: true,
  })
}

function fullscreen(fragmentShader: string, uniforms: Uniforms, order: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material(QUAD_VERT, fragmentShader, uniforms))
  mesh.frustumCulled = false
  mesh.renderOrder = order
  return mesh
}

/** One random vec4 per particle, repeated `perParticle` times (for line segments). */
function seeds(count: number, perParticle = 1) {
  const a = new Float32Array(count * perParticle * 4)
  for (let i = 0; i < count; i++) {
    const s = [Math.random(), Math.random(), Math.random(), Math.random()]
    for (let k = 0; k < perParticle; k++) a.set(s, (i * perParticle + k) * 4)
  }
  return new THREE.BufferAttribute(a, 4)
}

function pointsGeometry(count: number) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  g.setAttribute('aSeed', seeds(count))
  return g
}

/* ── Rain ─────────────────────────────────────────────────────────────── */

function rain(shared: Uniforms, cfg: SkyConfig, wind: number, quality: number): Layer {
  const drizzle = cfg.kind === 'drizzle'
  const storm = cfg.kind === 'storm'
  const count = Math.round((drizzle ? 900 : 700 + 2300 * cfg.intensity) * quality)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3))
  g.setAttribute('aSeed', seeds(count, 2))
  const ends = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) ends[i * 2 + 1] = 1
  g.setAttribute('aEnd', new THREE.BufferAttribute(ends, 1))

  const uniforms = {
    ...shared,
    uWind: { value: wind * (storm ? 0.75 : 0.55) },
    uSpeed: { value: drizzle ? 7 : 13 },
    uLen: { value: drizzle ? 0.25 : 0.7 },
    uColor: { value: new THREE.Color(cfg.isDay ? '#d6e2f2' : '#9fb3d9') },
    uOpacity: { value: drizzle ? 0.45 : 0.75 },
  }
  const mat = material(
    /* glsl */ `
    ${BOX}
    uniform float uWind, uSpeed, uLen;
    attribute vec4 aSeed;
    attribute float aEnd;
    varying float vA;
    void main() {
      float depth = mix(1.4, 24.0, aSeed.z);
      float hh = depth * TAN, hw = hh * uAspect;
      float Ly = hh * 2.6, Lx = hw * 2.9;
      vec2 vel = vec2(uWind, -1.0) * uSpeed * (0.6 + 0.05 * depth) * (0.85 + 0.3 * aSeed.w);
      float y = hh * 1.3 - mod(aSeed.y * Ly - uTime * vel.y, Ly);
      float x = -hw * 1.45 + mod(aSeed.x * Lx + uTime * vel.x, Lx);
      vec2 p = vec2(x, y) - normalize(vel) * aEnd * uLen * (0.25 + 0.04 * depth) * (0.7 + 0.6 * aSeed.w);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, -depth, 1.0);
      vA = (1.0 - aEnd * 0.92) * mix(0.8, 0.22, aSeed.z);
    }`,
    /* glsl */ `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying float vA;
    void main() { float a = vA * uOpacity; gl_FragColor = vec4(uColor * a, a); }`,
    uniforms,
  )
  const lines = new THREE.LineSegments(g, mat)
  lines.frustumCulled = false
  lines.renderOrder = 60
  return { object: lines }
}

/* ── Snow ─────────────────────────────────────────────────────────────── */

function snow(shared: Uniforms, cfg: SkyConfig, wind: number, quality: number): Layer {
  const count = Math.round((350 + 1100 * cfg.intensity) * quality)
  const uniforms = {
    ...shared,
    uWind: { value: wind * 2.2 },
    uSpeed: { value: 0.55 + 0.35 * cfg.intensity },
    uColor: { value: new THREE.Color(cfg.isDay ? '#ffffff' : '#d7e3ff') },
  }
  const mat = material(
    /* glsl */ `
    ${BOX}
    uniform float uWind, uSpeed;
    attribute vec4 aSeed;
    varying float vA, vBlur;
    void main() {
      float depth = mix(1.2, 26.0, aSeed.z);
      float hh = depth * TAN, hw = hh * uAspect;
      float Ly = hh * 2.5, Lx = hw * 2.8;
      float fall = (0.6 + 0.6 * aSeed.w) * uSpeed * (0.7 + 0.03 * depth);
      float y = hh * 1.25 - mod(aSeed.y * Ly + uTime * fall, Ly);
      float x = -hw * 1.4 + mod(aSeed.x * Lx + uTime * uWind * (0.7 + 0.6 * aSeed.w), Lx);
      // Flakes flutter as they fall.
      x += sin(uTime * (0.4 + 0.8 * aSeed.w) + aSeed.x * 40.0) * 0.22 * (0.4 + aSeed.w);
      y += cos(uTime * (0.3 + 0.5 * aSeed.w) + aSeed.y * 30.0) * 0.06;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, -depth, 1.0);
      float px = (0.035 + 0.045 * aSeed.w) * uH / (2.0 * hh);
      gl_PointSize = clamp(px, 1.5, 30.0) * uPR;
      vBlur = smoothstep(4.0, 1.2, depth);
      vA = mix(0.95, 0.4, aSeed.z) * (1.0 - 0.45 * vBlur);
    }`,
    /* glsl */ `
    uniform vec3 uColor;
    varying float vA, vBlur;
    void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0;
      float a = smoothstep(1.0, mix(0.3, 0.0, vBlur), r) * vA;
      gl_FragColor = vec4(uColor * a, a);
    }`,
    uniforms,
  )
  const pts = new THREE.Points(pointsGeometry(count), mat)
  pts.frustumCulled = false
  pts.renderOrder = 61
  return { object: pts }
}

/* ── Wind: gust streaks and tumbling leaves ───────────────────────────── */

function windStreaks(shared: Uniforms, wind: number, isDay: boolean, quality: number): Layer {
  const streaks = Math.round(16 * quality)
  const SEG = 24
  const verts = streaks * SEG * 2
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts * 3), 3))
  g.setAttribute('aSeed', seeds(streaks, SEG * 2))
  const along = new Float32Array(verts)
  for (let s = 0; s < streaks; s++)
    for (let k = 0; k < SEG; k++) {
      along[(s * SEG + k) * 2] = k / SEG
      along[(s * SEG + k) * 2 + 1] = (k + 1) / SEG
    }
  g.setAttribute('aT', new THREE.BufferAttribute(along, 1))

  const uniforms = {
    ...shared,
    uDir: { value: wind >= 0 ? 1 : -1 },
    uOpacity: { value: (isDay ? 0.13 : 0.08) * Math.min(1, Math.abs(wind) + 0.3) },
  }
  const mat = material(
    /* glsl */ `
    ${BOX}
    uniform float uDir;
    attribute vec4 aSeed;
    attribute float aT;
    varying float vA;
    void main() {
      float depth = mix(4.0, 16.0, aSeed.z);
      float hh = depth * TAN, hw = hh * uAspect;
      float rate = 0.16 + 0.12 * aSeed.w;
      float cycle = uTime * rate + aSeed.x * 7.0;
      float life = fract(cycle);
      float rnd = fract(sin((floor(cycle) + aSeed.y * 91.0) * 12.9898) * 43758.5453);
      float L = hw * (0.22 + 0.22 * aSeed.w);
      float head = (-1.5 + 3.0 * life) * hw * uDir;
      float x = head - uDir * aT * L;
      float y = (rnd * 1.5 - 0.6) * hh
        + sin(aT * 5.0 + uTime * 1.7 + aSeed.w * 6.0) * hh * 0.02
        + sin(aT * 2.0 + rnd * 6.0) * hh * 0.03;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, -depth, 1.0);
      vA = sin(3.14159 * aT) * smoothstep(0.0, 0.2, life) * smoothstep(1.0, 0.75, life) * mix(1.0, 0.5, aSeed.z);
    }`,
    /* glsl */ `
    uniform float uOpacity;
    varying float vA;
    void main() { float a = vA * uOpacity; gl_FragColor = vec4(vec3(a), a * 0.6); }`,
    uniforms,
  )
  const lines = new THREE.LineSegments(g, mat)
  lines.frustumCulled = false
  lines.renderOrder = 70
  return { object: lines }
}

function leaves(shared: Uniforms, wind: number, isDay: boolean, quality: number): Layer {
  const count = Math.round(46 * quality)
  const uniforms = {
    ...shared,
    uDir: { value: wind >= 0 ? 1 : -1 },
    uWind: { value: Math.abs(wind) },
    uShade: { value: isDay ? 1 : 0.35 },
  }
  const mat = material(
    /* glsl */ `
    ${BOX}
    uniform float uDir, uWind;
    attribute vec4 aSeed;
    varying float vRot, vFlip, vA;
    varying vec3 vCol;
    void main() {
      float depth = mix(1.6, 14.0, aSeed.z);
      float hh = depth * TAN, hw = hh * uAspect;
      float Ly = hh * 2.6, Lx = hw * 3.0;
      float speed = (1.8 + 2.5 * uWind) * (0.7 + 0.6 * aSeed.w) * (0.5 + 0.06 * depth);
      float x = uDir * (-hw * 1.5 + mod(aSeed.x * Lx + uTime * speed, Lx));
      float y = hh * 1.3 - mod(aSeed.y * Ly + uTime * (0.35 + 0.4 * aSeed.w) * (0.6 + 0.05 * depth), Ly);
      y += sin(uTime * (1.2 + aSeed.w * 2.0) + aSeed.x * 20.0) * hh * 0.06;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, -depth, 1.0);
      gl_PointSize = clamp(0.09 * uH / (2.0 * hh), 3.0, 34.0) * uPR;
      float spin = (aSeed.y > 0.5 ? 1.0 : -1.0) * (2.0 + 4.0 * aSeed.w);
      vRot = uTime * spin + aSeed.x * 6.28;
      vFlip = cos(uTime * (1.5 + 2.0 * aSeed.z) + aSeed.y * 9.0);
      vA = mix(1.0, 0.55, aSeed.z);
      vec3 gold = vec3(0.86, 0.55, 0.16), rust = vec3(0.62, 0.24, 0.1), green = vec3(0.42, 0.55, 0.18);
      vCol = aSeed.w < 0.45 ? gold : aSeed.w < 0.8 ? rust : green;
    }`,
    /* glsl */ `
    uniform float uShade;
    varying float vRot, vFlip, vA;
    varying vec3 vCol;
    void main() {
      vec2 p = gl_PointCoord - 0.5;
      float c = cos(vRot), s = sin(vRot);
      p = mat2(c, -s, s, c) * p;
      p.y /= max(abs(vFlip), 0.2);          // tumbling: the leaf turns edge-on
      float d = (p.x * p.x) / 0.2 + (p.y * p.y) / 0.035;
      float a = smoothstep(1.0, 0.75, d) * vA;
      float vein = 1.0 - 0.25 * smoothstep(0.02, 0.0, abs(p.y));
      vec3 col = vCol * vein * (0.75 + 0.25 * sign(vFlip)) * uShade;
      gl_FragColor = vec4(col * a, a);
    }`,
    uniforms,
  )
  const pts = new THREE.Points(pointsGeometry(count), mat)
  pts.frustumCulled = false
  pts.renderOrder = 71
  return { object: pts }
}

/* ── Clouds and fog ───────────────────────────────────────────────────── */

function clouds(shared: Uniforms, cfg: SkyConfig, wind: number): Layer {
  const dark = cfg.kind === 'storm' || cfg.kind === 'rain'
  const look: Record<string, [cover: number, opacity: number]> = {
    partly: [0.45, cfg.isDay ? 0.35 : 0.6],
    overcast: [0.75, 0.45],
    fog: [0.7, 0.3],
    drizzle: [0.7, 0.4],
    rain: [0.7, 0.45],
    storm: [0.8, 0.6],
    snow: [0.65, 0.35],
  }
  const [cover, opacity] = look[cfg.kind] ?? [0, 0]
  const lit = cfg.isDay ? (dark ? '#8d97a8' : cfg.kind === 'snow' ? '#e6ebf5' : '#dfe4ee') : '#4a5680'
  const shade = cfg.isDay ? (dark ? '#3c4454' : '#8a93a6') : '#1c2442'
  const drift = (0.012 + Math.abs(wind) * 0.05) * (wind >= 0 ? 1 : -1)
  const uniforms = {
    ...shared,
    uDrift: { value: new THREE.Vector2(drift, 0.002) },
    uCover: { value: cover },
    uOpacity: { value: opacity },
    uLit: { value: new THREE.Color(lit) },
    uShade: { value: new THREE.Color(shade) },
    uFlash: shared.uFlash,
    uMoonLit: { value: !cfg.isDay && cfg.kind === 'partly' ? 1 : 0 },
  }
  const mesh = fullscreen(
    /* glsl */ `
    uniform float uTime, uAspect, uCover, uOpacity, uFlash, uMoonLit;
    uniform vec2 uDrift, uMoon;
    uniform vec3 uLit, uShade;
    varying vec2 vUv;
    ${NOISE}
    void main() {
      vec2 p = vec2(vUv.x * uAspect, vUv.y * 1.6) * 1.8 + uDrift * uTime * 3.0;
      float warp = fbm(p * 0.6 + vec2(uTime * 0.01, 0.0));
      float n = fbm(p + vec2(warp * 0.9, warp * 0.3));
      float th = mix(0.62, 0.32, uCover);
      float d = smoothstep(th, th + 0.2, n);
      float band = smoothstep(0.32, 0.62, vUv.y);
      float a = d * band * uOpacity;
      vec3 col = mix(uLit, uShade, smoothstep(0.35, 0.85, n));
      col += vec3(0.75, 0.8, 1.0) * uFlash * 0.8 * d;    // lightning lights the cloud base
      vec2 m = vUv - uMoon; m.x *= uAspect;
      col += vec3(0.55, 0.62, 0.85) * uMoonLit * exp(-length(m) * 5.0) * (1.0 - smoothstep(0.4, 0.8, n)) * 0.9; // moonlit edges
      gl_FragColor = vec4(col * a, a);
    }`,
    uniforms,
    40,
  )
  return { object: mesh }
}

function fog(shared: Uniforms, cfg: SkyConfig, wind: number, strength: number): Layer {
  const uniforms = {
    ...shared,
    uDrift: { value: 0.01 + Math.abs(wind) * 0.03 },
    uOpacity: { value: strength },
    uColor: { value: new THREE.Color(cfg.isDay ? '#c9d0da' : '#2b3550') },
  }
  const mesh = fullscreen(
    /* glsl */ `
    uniform float uTime, uAspect, uDrift, uOpacity;
    uniform vec3 uColor;
    varying vec2 vUv;
    ${NOISE}
    void main() {
      vec2 p = vec2(vUv.x * uAspect * 1.3 + uTime * uDrift, vUv.y * 4.0);
      float n = fbm(p + vec2(fbm(p * 0.7 - uTime * 0.02), 0.0));
      float bank = smoothstep(0.62, 0.15, vUv.y);
      float a = smoothstep(0.3, 0.75, n) * bank * uOpacity;
      gl_FragColor = vec4(uColor * a, a);
    }`,
    uniforms,
    50,
  )
  return { object: mesh }
}

/* ── Light: sun rays, moon halo, lightning ────────────────────────────── */

function sunRays(shared: Uniforms, strength: number): Layer {
  const uniforms = { ...shared, uOpacity: { value: strength } }
  const mesh = fullscreen(
    /* glsl */ `
    uniform float uTime, uAspect, uOpacity;
    uniform vec2 uSun;
    varying vec2 vUv;
    void main() {
      vec2 d = vUv - uSun;
      d.x *= uAspect;
      float r = length(d);
      float ang = atan(d.y, d.x);
      float rays = (0.5 + 0.5 * sin(ang * 11.0 + uTime * 0.12)) * (0.5 + 0.5 * sin(ang * 7.0 - uTime * 0.09 + 1.3));
      rays = pow(rays, 2.0) * exp(-r * 3.2);
      float glow = exp(-r * 7.0) * (0.85 + 0.15 * sin(uTime * 0.7));
      vec3 c = vec3(1.0, 0.85, 0.55) * (rays * 0.14 + glow * 0.22) * uOpacity;
      gl_FragColor = vec4(c, 0.0);
    }`,
    uniforms,
    30,
  )
  return { object: mesh }
}

function moonHalo(shared: Uniforms): Layer {
  const mesh = fullscreen(
    /* glsl */ `
    uniform float uTime, uAspect;
    uniform vec2 uMoon;
    varying vec2 vUv;
    void main() {
      vec2 d = vUv - uMoon;
      d.x *= uAspect;
      float r = length(d);
      float halo = exp(-r * 10.0) * 0.16;
      halo *= 0.85 + 0.15 * sin(uTime * 0.5);
      gl_FragColor = vec4(vec3(0.6, 0.72, 1.0) * halo, 0.0);
    }`,
    shared,
    20,
  )
  return { object: mesh }
}

function lightning(shared: Uniforms): Layer {
  const flashMesh = fullscreen(
    /* glsl */ `
    uniform float uFlash, uBoltX;
    varying vec2 vUv;
    void main() {
      float local = exp(-abs(vUv.x - uBoltX) * 4.0) * smoothstep(0.2, 1.0, vUv.y);
      float f = uFlash * (0.22 + 0.5 * local);
      gl_FragColor = vec4(vec3(0.78, 0.84, 1.0) * f, f * 0.12);
    }`,
    shared,
    80,
  )

  const g = new THREE.BufferGeometry()
  const boltMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uBolt; void main() { gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * uBolt, 0.0); }`,
    uniforms: shared,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    premultipliedAlpha: true,
  })
  const bolt = new THREE.LineSegments(g, boltMat)
  bolt.frustumCulled = false
  bolt.renderOrder = 81

  const group = new THREE.Group()
  group.add(flashMesh, bolt)

  // A jagged main channel from the cloud base toward the horizon, with forks.
  const strikeGeometry = (x0: number) => {
    const pts: number[] = []
    const channel = (x: number, y: number, yEnd: number, step: number, spread: number, forks: number) => {
      while (y > yEnd) {
        const nx = x + (Math.random() - 0.5) * spread
        const ny = y - step * (0.5 + Math.random())
        pts.push(x, y, 0, nx, ny, 0)
        if (forks > 0 && Math.random() < 0.12) {
          channel(nx, ny, ny - 0.25 - Math.random() * 0.2, step * 0.8, spread * 1.2, forks - 1)
        }
        x = nx
        y = ny
      }
    }
    channel(x0, 0.95, -0.42, 0.06, 0.09, 2)
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3))
  }

  let next = 1.5 + Math.random() * 3
  let start = -1
  // Flash envelope: bright stroke, dim, re-strike, fade.
  const PULSES: [time: number, level: number][] = [[0, 1], [0.07, 0.25], [0.14, 0.9], [0.24, 0.35], [0.42, 0]]
  const level = (s: number) => {
    for (let i = 1; i < PULSES.length; i++) {
      const [t1, l1] = PULSES[i]
      const [t0, l0] = PULSES[i - 1]
      if (s <= t1) return l0 + ((l1 - l0) * (s - t0)) / (t1 - t0)
    }
    return 0
  }

  return {
    object: group,
    update(t) {
      if (start < 0 && t > next) {
        start = t
        const x = 0.1 + Math.random() * 0.8
        shared.uBoltX.value = x
        strikeGeometry(x * 2 - 1)
      }
      if (start >= 0) {
        const s = t - start
        const l = level(s)
        shared.uFlash.value = l
        shared.uBolt.value = s < 0.3 ? l : 0
        if (s > 0.45) {
          start = -1
          next = t + 3 + Math.random() * 8
          shared.uFlash.value = 0
          shared.uBolt.value = 0
        }
      }
    },
  }
}

/* ── Night sky: twinkling stars, shooting stars, aurora ───────────────── */

function stars(shared: Uniforms, quality: number): Layer {
  const count = Math.round(170 * quality)
  const g = new THREE.BufferGeometry()
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    pos[i * 3] = Math.random() * 2 - 1
    pos[i * 3 + 1] = -0.25 + Math.pow(Math.random(), 0.8) * 1.25
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aSeed', seeds(count))
  const mat = material(
    /* glsl */ `
    uniform float uTime, uPR;
    attribute vec4 aSeed;
    varying float vA;
    void main() {
      gl_Position = vec4(position.xy, 0.0, 1.0);
      float tw = 0.5 + 0.5 * sin(uTime * (1.0 + 3.0 * aSeed.x) + aSeed.y * 30.0);
      vA = mix(0.25, 1.0, pow(tw, 3.0)) * mix(0.4, 1.0, aSeed.z) * smoothstep(-0.3, 0.0, position.y);
      gl_PointSize = (1.2 + 1.8 * aSeed.w * aSeed.w) * uPR;
    }`,
    /* glsl */ `
    varying float vA;
    void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0;
      float a = smoothstep(1.0, 0.0, r) * vA;
      gl_FragColor = vec4(vec3(0.9, 0.94, 1.0) * a, a);
    }`,
    shared,
  )
  const pts = new THREE.Points(g, mat)
  pts.frustumCulled = false
  pts.renderOrder = 10
  return { object: pts }
}

function shootingStars(): Layer {
  const uniforms = {
    uStart: { value: new THREE.Vector2() },
    uDir: { value: new THREE.Vector2() },
    uProg: { value: -1 },
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3))
  g.setAttribute('aEnd', new THREE.BufferAttribute(new Float32Array([0, 1]), 1))
  const mat = material(
    /* glsl */ `
    uniform vec2 uStart, uDir;
    uniform float uProg;
    attribute float aEnd;
    varying float vA;
    void main() {
      vec2 head = uStart + uDir * uProg;
      vec2 p = head - uDir * aEnd * 0.35 * min(uProg * 3.0, 1.0);
      gl_Position = vec4(p, 0.0, 1.0);
      vA = (1.0 - aEnd) * sin(3.14159 * clamp(uProg, 0.0, 1.0));
    }`,
    /* glsl */ `
    varying float vA;
    void main() { gl_FragColor = vec4(vec3(1.0, 0.97, 0.9) * vA, 0.0); }`,
    uniforms,
  )
  const line = new THREE.LineSegments(g, mat)
  line.frustumCulled = false
  line.renderOrder = 11
  let next = 2 + Math.random() * 4
  let start = -1
  return {
    object: line,
    update(t) {
      if (start < 0 && t > next) {
        start = t
        const fromLeft = Math.random() < 0.5
        uniforms.uStart.value.set(fromLeft ? -0.9 + Math.random() * 0.8 : 0.1 + Math.random() * 0.8, 0.55 + Math.random() * 0.4)
        const ang = (fromLeft ? -0.35 : Math.PI + 0.35) + (Math.random() - 0.5) * 0.3
        uniforms.uDir.value.set(Math.cos(ang), Math.sin(ang)).multiplyScalar(0.55)
      }
      if (start >= 0) {
        const p = (t - start) / 0.9
        uniforms.uProg.value = p
        if (p > 1) {
          start = -1
          uniforms.uProg.value = -1
          next = t + 5 + Math.random() * 9
        }
      }
    },
  }
}

function aurora(shared: Uniforms, strength: number): Layer {
  const uniforms = { ...shared, uStrength: { value: strength } }
  const mesh = fullscreen(
    /* glsl */ `
    uniform float uTime, uAspect, uStrength;
    varying vec2 vUv;
    ${NOISE}
    void main() {
      float t = uTime * 0.045;
      float x = vUv.x * uAspect;
      vec3 acc = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        // Each curtain hangs from a slowly folding baseline.
        float base = 0.6 + 0.07 * fi
          + 0.09 * sin(x * (2.1 + 0.5 * fi) + t * 3.0 + fi * 2.1)
          + 0.05 * sin(x * (4.3 - 0.7 * fi) - t * 4.0 + fi)
          + 0.12 * (fbm(vec2(x * 1.1 + t * 1.5 + fi * 7.0, t + fi)) - 0.5);
        float d = vUv.y - base;
        float curtain = d < 0.0 ? exp(-d * d * 2200.0) : exp(-d * (9.0 + 3.0 * fi));
        // Vertical rays that shimmer sideways.
        float rays = fbm(vec2(x * 30.0 + fi * 5.0 + t * 9.0, d * 1.5 - t * 3.0));
        rays = 0.2 + 1.3 * rays * rays;
        float patchy = smoothstep(0.3, 0.68, fbm(vec2(x * 1.4 - t * 2.5 + fi * 3.0, fi * 4.0 + t * 0.5)));
        vec3 green = vec3(0.15, 1.0, 0.55);
        vec3 teal = vec3(0.1, 0.75, 0.85);
        vec3 violet = vec3(0.65, 0.3, 0.95);
        vec3 c = mix(green, teal, clamp(fi * 0.5 + d * 2.0, 0.0, 1.0));
        c = mix(c, violet, smoothstep(0.08, 0.3, d));
        acc += c * curtain * rays * patchy * (1.0 - 0.25 * fi);
      }
      float horizon = smoothstep(0.3, 0.48, vUv.y);
      float pulse = 0.85 + 0.15 * sin(uTime * 0.35);
      vec3 col = acc * horizon * pulse * uStrength * 0.75;
      gl_FragColor = vec4(col, 0.0);
    }`,
    uniforms,
    15,
  )
  return { object: mesh }
}

/* ── Daytime: drifting pollen / dust catching the light ───────────────── */

function motes(shared: Uniforms, quality: number): Layer {
  const count = Math.round(70 * quality)
  const mat = material(
    /* glsl */ `
    ${BOX}
    attribute vec4 aSeed;
    varying float vA;
    void main() {
      float depth = mix(1.5, 10.0, aSeed.z);
      float hh = depth * TAN, hw = hh * uAspect;
      float Ly = hh * 2.4, Lx = hw * 2.6;
      float y = -hh * 1.2 + mod(aSeed.y * Ly + uTime * (0.03 + 0.05 * aSeed.w), Ly);
      float x = -hw * 1.3 + mod(aSeed.x * Lx + uTime * 0.04, Lx) + sin(uTime * 0.3 + aSeed.w * 20.0) * 0.15;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, -depth, 1.0);
      gl_PointSize = clamp(0.02 * uH / (2.0 * hh), 1.5, 9.0) * uPR;
      float glint = pow(0.5 + 0.5 * sin(uTime * (0.8 + aSeed.w) + aSeed.x * 50.0), 4.0);
      vA = (0.15 + 0.6 * glint) * mix(1.0, 0.5, aSeed.z);
    }`,
    /* glsl */ `
    varying float vA;
    void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0;
      float a = smoothstep(1.0, 0.0, r) * vA;
      gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * a, 0.0);
    }`,
    shared,
  )
  const pts = new THREE.Points(pointsGeometry(count), mat)
  pts.frustumCulled = false
  pts.renderOrder = 65
  return { object: pts }
}

/* ── Mounting ─────────────────────────────────────────────────────────── */

function buildLayers(cfg: SkyConfig, shared: Uniforms, quality: number): Layer[] {
  const wind = screenWind(cfg.windSpeed, cfg.windDirection)
  const windy = isWindy(cfg.windSpeed)
  const night = !cfg.isDay
  const layers: Layer[] = []
  const { kind } = cfg

  if (night && (kind === 'clear' || kind === 'partly')) {
    layers.push(stars(shared, quality), shootingStars())
    if (!cfg.aurora) layers.push(moonHalo(shared))
  }
  if (cfg.aurora) layers.push(aurora(shared, cfg.aurora))
  if (!night && (kind === 'clear' || kind === 'partly')) {
    layers.push(sunRays(shared, kind === 'clear' ? 1 : 0.45), motes(shared, quality))
  }
  if (kind !== 'clear') layers.push(clouds(shared, cfg, wind))
  if (kind === 'fog') layers.push(fog(shared, cfg, wind, 0.85))
  if (kind === 'drizzle' || kind === 'rain' || kind === 'storm') {
    layers.push(rain(shared, cfg, wind, quality))
    layers.push(fog(shared, cfg, wind, kind === 'storm' ? 0.35 : 0.22))
  }
  if (kind === 'snow') layers.push(snow(shared, cfg, wind, quality), fog(shared, cfg, wind, 0.25))
  if (kind === 'storm') layers.push(lightning(shared))
  if (windy && !cfg.aurora) {
    layers.push(windStreaks(shared, wind, cfg.isDay, quality))
    if (kind !== 'snow') layers.push(leaves(shared, wind, cfg.isDay, quality))
  }
  return layers
}

export function mountSky(container: HTMLElement, cfg: SkyConfig, opts: { reducedMotion: boolean }): SkyHandle | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  } catch {
    return null
  }
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s ease'
  container.appendChild(canvas)

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
  const scene = new THREE.Scene()

  const area = window.innerWidth * window.innerHeight
  const cores = navigator.hardwareConcurrency ?? 4
  const quality = Math.max(0.35, Math.min(1, area / (1600 * 900))) * (cores <= 4 ? 0.7 : 1)

  const shared: Uniforms = {
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uH: { value: 1 },
    uPR: { value: 1 },
    uSun: { value: new THREE.Vector2(0.8, 0.85) },
    uMoon: { value: new THREE.Vector2(0.8, 0.8) },
    uFlash: { value: 0 },
    uBolt: { value: 0 },
    uBoltX: { value: 0.5 },
  }

  const layers = buildLayers(cfg, shared, quality)
  for (const l of layers) scene.add(l.object)

  // Resolution scale, lowered by the frame-time governor below on slow GPUs.
  // Everything here is soft (glows, fog, particles), so a lower resolution barely shows.
  let scale = 1
  const resize = () => {
    const w = container.clientWidth || window.innerWidth
    const h = container.clientHeight || window.innerHeight
    const pr = Math.min(window.devicePixelRatio || 1, 1.5) * scale
    renderer.setPixelRatio(pr)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    shared.uAspect.value = w / h
    shared.uH.value = h
    shared.uPR.value = pr
    shared.uSun.value.fromArray(coverPoint(PAINTED_SUN[0], PAINTED_SUN[1], w / h))
    shared.uMoon.value.fromArray(coverPoint(PAINTED_MOON[0], PAINTED_MOON[1], w / h))
  }
  resize()
  window.addEventListener('resize', resize)

  let raf = 0
  let last = performance.now()
  let t = 20 + Math.random() * 40 // start mid-flow so particles are already spread out
  let frames = 0
  let windowMs = 0
  const frame = (now: number) => {
    const ms = now - last
    const dt = Math.min(0.1, ms / 1000)
    last = now
    // Governor: if frames average slower than ~40 fps, drop the resolution a step.
    // Only ever steps down, so it can't oscillate. The first frames (shader compile) don't count.
    if (++frames > 30 && ms < 250) {
      windowMs += ms
      if (frames % 60 === 0) {
        if (windowMs / 60 > 25 && scale > 0.5) {
          scale = Math.max(0.5, scale - 0.15)
          resize()
        }
        windowMs = 0
      }
    }
    t += dt
    shared.uTime.value = t
    for (const l of layers) l.update?.(t, dt)
    renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }

  const start = () => {
    if (raf || opts.reducedMotion) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const onVisibility = () => (document.hidden ? stop() : start())
  document.addEventListener('visibilitychange', onVisibility)

  shared.uTime.value = t
  renderer.render(scene, camera)
  requestAnimationFrame(() => (canvas.style.opacity = '1'))
  start()

  return {
    dispose() {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | undefined
        mat?.dispose()
      })
      renderer.dispose()
      canvas.remove()
    },
  }
}
