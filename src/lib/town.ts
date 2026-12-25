import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { STOPS } from './stops'

const GAP = 38
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
const side = (i: number) => (i % 2 ? -1 : 1) // 1: building on the right, text on the left
const stopZ = (i: number) => -30 - i * GAP
const END = stopZ(STOPS.length) - 6

// The day passes as you scroll: morning, noon, sunset, night.
const SKY = [
  { at: 0, top: '#5fb4d9', low: '#ffe3b8', sun: '#ffe2b0', power: 2.6, fill: 1.5 },
  { at: 2.5, top: '#3f9fd6', low: '#d8f0ee', sun: '#fff4dc', power: 2.9, fill: 1.7 },
  { at: 4.6, top: '#6b4c9a', low: '#ff9a5c', sun: '#ff9a4d', power: 2.5, fill: 1.2 },
  { at: 6, top: '#2b1b52', low: '#a34a6e', sun: '#c98bd0', power: 1.3, fill: .95 },
  { at: 7, top: '#0f1233', low: '#38306b', sun: '#8fa4ff', power: 1.1, fill: .8 },
].map(s => ({ ...s, top: new THREE.Color(s.top), low: new THREE.Color(s.low), sun: new THREE.Color(s.sun) }))

const CRATES = [['#d7263d', '#fff1d6'], ['#12805c', '#fff1d6'], ['#ffc53d', '#3a1440'], ['#2b59c3', '#fff1d6'], ['#ff6b35', '#2b0b30'], ['#1b9aaa', '#fffaf0'], ['#ff8fa3', '#3a1440']]

function crateFace(text: string, [bg, ink]: string[], font: string) {
  const c = document.createElement('canvas')
  c.width = 768; c.height = 288
  const g = c.getContext('2d')!
  g.fillStyle = bg; g.fillRect(0, 0, 768, 288)
  g.strokeStyle = ink; g.lineWidth = 7; g.strokeRect(20, 20, 728, 248)
  g.fillStyle = ink
  for (const x of [20, 748]) for (const y of [20, 268]) { g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill() }
  let size = 130
  do { g.font = `700 ${size}px ${font}`; size -= 4 } while (g.measureText(text).width > 620)
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 384, 152)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,214,130,1)'); r.addColorStop(.25, 'rgba(255,180,80,.45)'); r.addColorStop(1, 'rgba(255,150,60,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/** The model file is gzipped by hand because not every host compresses GLB files. */
async function loadModels() {
  const res = await fetch('/town.bin')
  if (!res.ok || !res.body) throw new Error(`Models did not load (${res.status})`)
  const data = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  return new GLTFLoader().parseAsync(data, '')
}

export type Town = { dispose(): void }

/** `getU` returns the scroll position in stops: 0 is the intro, 1 the first building, and so on. */
export async function startTown(canvas: HTMLCanvasElement, getU: () => number, still: boolean, onReady: () => void): Promise<Town> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const gltf = await loadModels()
  await document.fonts.ready
  const font = getComputedStyle(document.body).fontFamily

  const paint = new THREE.MeshLambertMaterial({ vertexColors: true })
  const geo: Record<string, THREE.BufferGeometry> = {}
  gltf.scene.traverse(o => { if (o instanceof THREE.Mesh) geo[o.name] = o.geometry })
  const make = (name: string, parent: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => {
    const m = new THREE.Mesh(geo[name], paint)
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true
    parent.add(m); return m
  }

  const scene = new THREE.Scene()
  const fog = scene.fog = new THREE.Fog('#fff', 45, 190)
  const camera = new THREE.PerspectiveCamera(40, 1, .5, 500)
  const fill = new THREE.HemisphereLight('#fff', '#c9a37a', 1.5); scene.add(fill)
  const sun = new THREE.DirectionalLight('#fff', 2.6)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .06; sun.shadow.bias = -.0004
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 })
  scene.add(sun, sun.target)
  const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(.0,.42,h)),1.); \n#include <colorspace_fragment>\n }',
  }))
  scene.add(sky)

  // Ground, fields and road
  const flat = (w: number, d: number, color: string, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ color }))
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m
  }
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  flat(700, 700, '#dcc08a', 0, -.06, -130)
  for (let z = 30; z > END - 70; z -= 24) for (const s of [-1, 1]) for (let k = 0; k < 3; k++)
    flat(26, 21, ['#8fb255', '#e3bd3c', '#6f9f4c', '#a9c066'][Math.floor(rnd() * 4)], s * (48 + k * 29), -.03, z)
  const path = new THREE.CatmullRomCurve3([
    V(-11, 0, 3), V(-6.5, 0, 10), V(0, 0, 11), V(3, 0, 4), V(1, 0, -8),
    ...STOPS.flatMap((_, i) => [V(side(i) * 3, 0, stopZ(i) + 2), V(0, 0, stopZ(i) - GAP / 2 + 2)]), V(0, 0, END + 12), V(0, 0, END),
  ], false, 'centripetal')
  const ribbon = (half: number, y: number, color: string, from = 0, to = 1, n = 500) => {
    const pos: number[] = [], idx: number[] = []
    for (let i = 0; i <= n; i++) {
      const t = from + (to - from) * i / n, p = path.getPointAt(t), d = path.getTangentAt(t)
      pos.push(p.x + d.z * half, y, p.z - d.x * half, p.x - d.z * half, y, p.z + d.x * half)
      if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m)
  }
  ribbon(3.1, 0, '#c79f6b'); ribbon(2.4, .02, '#5a4a5c')
  const len = path.getLength()
  for (let d = 2; d < len - 14; d += 5) ribbon(.09, .04, '#fff1d6', d / len, (d + 2) / len, 4)
  const plate = (r: number, y: number, color: string) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshLambertMaterial({ color }))
    m.rotation.x = -Math.PI / 2; m.position.set(0, y, END - 8); m.receiveShadow = true; scene.add(m)
  }
  plate(10.4, .01, '#c79f6b'); plate(9.7, .03, '#5a4a5c')
  flat(9, 420, '#3fa7b8', -33, 0, -130)

  // Buildings with their crates
  type Spot = { pos: THREE.Vector3; look: THREE.Vector3; side: number; t: number }
  const spots: Spot[] = []
  const nearest = (z: number) => { let best = 0, bd = 1e9; for (let i = 60; i <= 1000; i++) { const p = path.getPointAt(i / 1000), d = Math.abs(p.z - z); if (d < bd) { bd = d; best = i / 1000 } } return best }
  spots.push({ pos: V(-1.5, 2.6, 21), look: V(-5.6, 2.1, 8), side: 1, t: .035 })
  const crates: { m: THREE.Mesh; stop: number; n: number; y: number }[] = []
  const box = new THREE.BoxGeometry(3.05, 1.14, 1.14)
  const buildings: THREE.Group[] = []
  const textures: THREE.Texture[] = []
  STOPS.forEach((stop, i) => {
    const s = side(i), at = V(s * 13, 0, stopZ(i)), F = V(-s * .8, 0, .6), ry = Math.atan2(F.x, F.z)
    const g = new THREE.Group(); g.position.copy(at); g.rotation.y = ry; scene.add(g); buildings.push(g)
    make(stop.asset, g)
    const n = stop.tech.length, rows = n === 3 ? [2, 1] : Array.from({ length: Math.ceil(n / 3) }, (_, r) => Math.min(3, n - r * 3))
    let k = 0
    rows.forEach((count, r) => { for (let c = 0; c < count; c++, k++) {
      const map = crateFace(stop.tech[k], CRATES[(k + i * 2) % CRATES.length], font); textures.push(map)
      const m = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ map }))
      m.castShadow = m.receiveShadow = true
      m.position.set((c - (count - 1) / 2) * 3.2 + s * 1.7, 0, 5.2); m.rotation.y = (rnd() - .5) * .14
      g.add(m); crates.push({ m, stop: i + 1, n: k, y: .58 + r * 1.15 })
    } })
    spots.push({ pos: at.clone().addScaledVector(F, 23).setY(6.6), look: at.clone().setY(3.5), side: s, t: nearest(stopZ(i) + 1.9) })
  })
  make('chowk', scene, 0, 0, END - 8)
  spots.push({ pos: V(-3, 5, END + 21), look: V(0, 5.2, END - 8), side: 1, t: .975 })
  const gear = make('gear', buildings[3], -1.2, 6.7, .6)
  const rings = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(geo.signal, new THREE.MeshBasicMaterial({ color: '#ffc53d', transparent: true, depthWrite: false }))
    m.position.y = 12.9; m.rotation.x = 0; buildings[1].add(m); return m
  })

  // Houses, trees and lamps fill in the town, away from the road and the buildings
  const free = (x: number, z: number, r: number) => STOPS.every((_, i) => Math.hypot(x - side(i) * 13, z - stopZ(i)) > r) && Math.hypot(x, z - END + 8) > 13
  const scatter = (name: string, spotsAt: number[][], tint?: string[]) => {
    const mesh = new THREE.InstancedMesh(geo[name], paint, spotsAt.length), o = new THREE.Object3D()
    spotsAt.forEach(([x, z, ry, k], i) => {
      o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(k); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix)
      if (tint) mesh.setColorAt(i, new THREE.Color(tint[i % tint.length]))
    })
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh)
  }
  const houses: number[][] = [], trees: number[][] = [], palms: number[][] = [], lamps: number[][] = []
  for (let z = -4; z > END - 34; z -= 6.2) for (const s of [-1, 1]) for (const col of [15.5, 21.5]) {
    const x = s * (col + rnd() * 1.6), zz = z + rnd() * 1.5
    if (!free(x, zz, 10.5)) continue
    if (rnd() < .72) houses.push([x, zz, s > 0 ? -Math.PI / 2 : Math.PI / 2, .9 + rnd() * .35]); else trees.push([x, zz, rnd() * 6, .9 + rnd() * .5])
  }
  for (let x = -26; x <= 26; x += 6) houses.push([x, END - 30 - rnd() * 3, 0, 1 + rnd() * .4])
  for (let i = 0; i < 90; i++) { const s = rnd() < .5 ? -1 : 1, x = s * (27 + rnd() * 50), z = 10 - rnd() * 290; if (Math.abs(x + 33) > 6.5) (rnd() < .6 ? trees : palms).push([x, z, rnd() * 6, .8 + rnd() * .7]) }
  for (let d = 40; d < len - 20; d += 15) {
    const p = path.getPointAt(d / len), s = Math.floor(d / 15) % 2 ? 1 : -1, x = p.x + s * 4.1
    if (STOPS.every((_, i) => side(i) !== s || Math.abs(p.z - stopZ(i)) > 11)) lamps.push([x, p.z, s > 0 ? -Math.PI / 2 : Math.PI / 2, 1])
  }
  scatter('house', houses, ['#ffe9cf', '#f7b7a3', '#bfe3dc', '#ffd98a', '#f3c6d3', '#c9d8f5'])
  scatter('tree', trees); scatter('palm', palms); scatter('lamp', lamps)
  scatter('boat', [[-33, -20, .1, 1], [-32, -78, -.2, 1.1], [-34, -140, .15, 1], [-32, -196, 0, 1.2]])

  const glow = new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })
  const shine = (x: number, y: number, z: number, k: number) => { const g = new THREE.Sprite(glow); g.position.set(x, y, z); g.scale.setScalar(k); scene.add(g) }
  lamps.forEach(([x, z]) => shine(x - Math.sign(x || 1) * .5, 3.5, z, 5))
  houses.forEach(([x, z, , k], i) => { if (i % 2 === 0 && z < -120) shine(x - Math.sign(x || 1) * 2 * k, 2 * k, z + (z < END - 25 ? 2 : 0), 3.4) })
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; shine(Math.cos(a) * 4.6, 1.3, END - 8 + Math.sin(a) * 4.6, 2.6) }
  const plaza = new THREE.PointLight('#ffb35c', 0, 34, 1.4); plaza.position.set(-3, 5, END + 1); scene.add(plaza)

  const kites = Array.from({ length: 9 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.1, 4), new THREE.MeshBasicMaterial({ color: CRATES[i % 7][0], side: THREE.DoubleSide }))
    m.position.set((i % 2 ? 1 : -1) * (6 + rnd() * 16), 17 + rnd() * 7, -14 - i * 25); m.scale.set(.85, 1.15, 1); scene.add(m); return m
  })

  // Rickshaw
  const rick = new THREE.Group(); scene.add(rick)
  const body = make('rickshaw', rick)
  const wheels = [[0, 1.42], [-.8, -.95], [.8, -.95]].map(([x, z]) => make('wheel', rick, x, .4, z))
  const beam = new THREE.PointLight('#ffd28a', 0, 14, 1.6); beam.position.set(0, 1.2, 3.2); rick.add(beam)

  const camPath = (key: 'pos' | 'look', u: number, out: THREE.Vector3) => {
    const i = Math.min(Math.floor(u), spots.length - 2), f = u - i
    return out.lerpVectors(spots[i][key], spots[i + 1][key], f)
  }
  let w = 0, h = 0, portrait = false
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; portrait = w / h < .85
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.setSize(w, h, false)
    camera.aspect = w / h; camera.fov = portrait ? 54 : 40
  }
  size(); addEventListener('resize', size)

  let u = -1, last = performance.now(), frame = 0, lastT = 0
  const pos = V(0, 0, 0), look = V(0, 0, 0), dir = V(0, 0, 0)
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const dt = Math.min(.05, (now - last) / 1000), time = still ? 0 : now / 1000; last = now
    const target = Math.min(spots.length - 1, Math.max(0, still ? Math.round(getU()) : getU()))
    u = u < 0 || still ? target : u + (target - u) * (1 - Math.exp(-dt * 6))
    // Hold at each stop, then travel to the next.
    const i = Math.min(Math.floor(u), spots.length - 2), f = smooth((u - i - .16) / .68), e = i + f

    const t = spots[i].t + (spots[i + 1].t - spots[i].t) * f
    path.getPointAt(t, rick.position); path.getTangentAt(t, dir)
    rick.rotation.y = Math.atan2(dir.x, dir.z)
    const moved = (t - lastT) * len; lastT = t
    wheels.forEach(m => { m.rotation.x += moved / .36 })
    body.position.y = Math.sin(time * 22) * .008 + Math.min(.05, Math.abs(moved) * .12) * Math.sin(time * 31)

    camPath('pos', e, pos); camPath('look', e, look)
    const lift = Math.sin(f * Math.PI)
    pos.y += lift * 3.2
    if (portrait) pos.sub(look).multiplyScalar(e < 1 ? 1.15 + e * .3 : 1.45).add(look)
    camera.position.copy(pos); camera.position.y += Math.sin(time * .5) * .08
    camera.lookAt(look)
    const lean = spots[i].side + (spots[i + 1].side - spots[i].side) * f
    camera.setViewOffset(w, h, portrait ? 0 : -lean * w * .19, portrait ? h * .2 : 0, w, h)

    let k = 0; while (k < SKY.length - 2 && e > SKY[k + 1].at) k++
    const a = SKY[k], b = SKY[k + 1], m = Math.min(1, Math.max(0, (e - a.at) / (b.at - a.at)))
    skyU.top.value.lerpColors(a.top, b.top, m); skyU.low.value.lerpColors(a.low, b.low, m)
    fog.color.copy(skyU.low.value); sky.position.copy(camera.position)
    sun.color.lerpColors(a.sun, b.sun, m); sun.intensity = a.power + (b.power - a.power) * m; fill.intensity = a.fill + (b.fill - a.fill) * m
    fill.color.copy(skyU.top.value).lerp(new THREE.Color('#fff'), .55)
    const focus = look.clone().lerp(pos, .3).setY(0)
    sun.target.position.copy(focus); sun.position.copy(focus).add(V(-26 + e * 5, 44, 34))
    const night = smooth((e - 4.6) / 1.6)
    glow.opacity = night; plaza.intensity = night * 85; beam.intensity = night * 40

    crates.forEach(c => {
      const p = smooth((e - c.stop + .62 - c.n * .035) / .3)
      c.m.position.y = c.y + (1 - p) * (1 - p) * 16; c.m.visible = p > 0
    })
    gear.rotation.z = time * .5
    rings.forEach((r, j) => { const p = (time * .45 + j / 3) % 1; r.scale.setScalar(.6 + p * 3); (r.material as THREE.MeshBasicMaterial).opacity = 1 - p })
    kites.forEach((q, j) => { q.rotation.set(-.3, Math.sin(time * .7 + j) * .4, Math.sin(time + j * 2) * .25); q.position.x += Math.cos(time * .6 + j) * .004 })
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(now => { draw(now); onReady() })

  return { dispose() {
    cancelAnimationFrame(frame); removeEventListener('resize', size)
    scene.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
    textures.forEach(t => t.dispose()); renderer.dispose()
  } }
}
