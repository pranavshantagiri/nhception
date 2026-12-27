import * as THREE from 'three'
import { mat } from './models.js'
import { GROUND, HOOP } from './story.js'

const COLOUR = { college: 0xc98f6b, dormitory: 0xd9bd84, library: 0x7fa3b5, temple: 0xe08a3c }
const shape = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))
export const centre = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length)

export const LIGHT = {
  morning: { sky: 0xd6e4ea, sun: 0xffe9c8, power: 2.3, from: [110, 90, -50] },
  noon: { sky: 0xbfdcee, sun: 0xfffaf0, power: 2.8, from: [50, 160, -60] },
  evening: { sky: 0xf0b48a, sun: 0xff9a55, power: 2.6, from: [-120, 55, -60] },
}

// One window per 3.5 m floor, repeated over every wall.
function windows() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64)
  g.fillStyle = '#d8d3cc'; g.fillRect(0, 58, 64, 6)
  g.fillStyle = '#5b6b78'; g.fillRect(14, 16, 36, 28)
  g.fillStyle = '#8fa3b0'; g.fillRect(14, 16, 17, 13)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(1 / 3.5, 1 / 3.5)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function ribbon({ p, w }) {
  const shapes = []
  p.forEach(([x, z], i) => {
    const dot = new THREE.Shape()
    dot.absarc(x, -z, w / 2, 0, Math.PI * 2)
    shapes.push(dot)
    if (!i) return
    const [ax, az] = p[i - 1], len = Math.hypot(x - ax, z - az) || 1
    const nx = -(z - az) / len * w / 2, nz = (x - ax) / len * w / 2
    shapes.push(shape([[ax + nx, az + nz], [x + nx, z + nz], [x - nx, z - nz], [ax - nx, az - nz]]))
  })
  return new THREE.ShapeGeometry(shapes, 5)
}

function label(scene, text, x, y, z) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  const font = '600 44px system-ui, sans-serif'
  g.font = font
  c.width = g.measureText(text).width + 48
  c.height = 72
  g.font = font
  g.fillStyle = '#17242cdd'
  g.beginPath(); g.roundRect(0, 0, c.width, 72, 18); g.fill()
  g.fillStyle = '#fff'
  g.fillText(text, 24, 51)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, fog: false }))
  s.scale.set(c.width / 72 * 3.2, 3.2, 1)
  s.position.set(x, y, z)
  scene.add(s)
  return s
}

export function buildWorld(scene, world) {
  const flat = (geometry, color, y) => {
    const m = new THREE.Mesh(geometry.rotateX(-Math.PI / 2), mat(color))
    m.position.y = y
    m.receiveShadow = true
    scene.add(m)
    return m
  }
  const solid = (geometry, color, x, y, z) => {
    const m = new THREE.Mesh(geometry, mat(color))
    m.position.set(x, y, z)
    m.castShadow = true
    scene.add(m)
    return m
  }
  const labels = []
  flat(new THREE.PlaneGeometry(1600, 1600), 0xa9a88f, 0)
  flat(new THREE.ShapeGeometry(shape(world.campus)), 0x9db07c, 0.03)
  for (const r of world.roads) flat(ribbon(r), r.w > 2 ? 0x5f6468 : 0xbdb4a2, r.w > 2 ? 0.09 : 0.06)
  for (const f of world.pitches) {
    flat(new THREE.ShapeGeometry(shape(f.p)), f.sport ? 0xb5654a : 0xc2a878, 0.12)
    if (f.name) labels.push(label(scene, f.name, centre(f.p)[0], 6, centre(f.p)[1]))
  }

  const map = windows()
  const meshes = world.buildings.map(b => {
    const color = b.onCampus ? COLOUR[b.kind] ?? COLOUR.college : 0xb9bec0
    const wall = b.kind === 'temple' ? mat(color) : new THREE.MeshLambertMaterial({ color, map })
    const m = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape(b.p), { depth: b.h, bevelEnabled: false }).rotateX(-Math.PI / 2),
      [mat(color), wall])
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    if (b.name && (b.onCampus || b.name === 'Fidelis Food Court')) labels.push(label(scene, b.name, centre(b.p)[0], b.h + 4, centre(b.p)[1]))
    return m
  })

  // Basketball hoop
  const [hx, hz] = HOOP.at, [ox, oz] = HOOP.out
  solid(new THREE.CylinderGeometry(0.08, 0.08, 3.4), 0x33383d, hx - ox * 1.2, 1.7, hz - oz * 1.2)
  solid(new THREE.BoxGeometry(1.8, 1.05, 0.06), 0xffffff, hx - ox * 0.45, 3.4, hz - oz * 0.45).rotation.y = Math.atan2(ox, oz)
  solid(new THREE.TorusGeometry(0.24, 0.025, 8, 24).rotateX(Math.PI / 2), 0xe2572b, hx, 3.05, hz)

  // Cricket strip and stumps
  flat(new THREE.PlaneGeometry(3, 20), 0xd9c594, 0.14).position.set(GROUND[0], 0.14, GROUND[1] - 17)
  for (const z of [-8, -27]) for (const x of [-0.12, 0, 0.12]) {
    solid(new THREE.CylinderGeometry(0.02, 0.02, 0.72), 0xf4ead0, GROUND[0] + x, 0.45, GROUND[1] + z)
  }
  return { meshes, labels }
}
