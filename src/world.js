import * as THREE from 'three'
import { mat } from './models.js'
import { nearest } from './collide.js'
import { ROOMS } from './rooms.js'
import { GROUND, HOOP } from './story.js'

const shape = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))
export const centre = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length)

export const LIGHT = {
  morning: { sky: 0xd6e4ea, sun: 0xffe9c8, power: 2.3, from: [110, 90, -50] },
  noon: { sky: 0xbfdcee, sun: 0xfffaf0, power: 2.8, from: [50, 160, -60] },
  evening: { sky: 0xf0b48a, sun: 0xff9a55, power: 2.6, from: [-120, 55, -60] },
  night: { sky: 0x0d1626, sun: 0x9db4e0, power: 0.55, from: [70, 120, 60], fill: 0.45 },
}

// One 7 m wide bay of one 3.5 m floor, repeated over a wall.
function facade(draw) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d')
  draw((color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h) })
  const map = new THREE.CanvasTexture(c)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(1 / 7, 1 / 3.5)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return color => new THREE.MeshLambertMaterial({ map, color })
}
function panes(rect, x, y, w, h, n) {
  rect('#33404b', x, y, w, h)
  rect('#6d8494', x, y, w, h * 0.3)
  for (let i = 0; i <= n; i++) rect('#dcdad4', x + w * i / n - 2, y, 4, h)
}
const faces = () => ({
  white: facade(rect => {
    rect('#f1efe9', 0, 0, 256, 128)
    rect('#cfccc4', 0, 120, 256, 8)
    rect('#d9d6ce', 22, 26, 212, 8)
    panes(rect, 28, 36, 200, 48, 4)
  }),
  blue: facade(rect => {
    rect('#e6e6e3', 0, 0, 256, 128)
    rect('#c5c6c4', 0, 120, 256, 8)
    panes(rect, 10, 36, 140, 46, 3)
    rect('#5f86b8', 172, 0, 64, 128)
    for (const y of [0, 42, 84]) rect('#86a8d2', 172, y, 64, 3)
    rect('#86a8d2', 203, 0, 3, 128)
  }),
  grey: facade(rect => {
    rect('#e9e7e1', 0, 0, 256, 128)
    rect('#85888b', 24, 14, 208, 114)
    rect('#f1efe9', 38, 28, 180, 64)
    panes(rect, 44, 34, 168, 52, 4)
  }),
  metal: facade(rect => {
    rect('#666a6f', 0, 0, 256, 128)
    for (const x of [0, 128]) rect('#7d8186', x, 0, 3, 128)
    rect('#7d8186', 0, 0, 256, 3)
    rect('#f1efe9', 60, 26, 136, 70)
    panes(rect, 68, 34, 120, 54, 3)
  }),
  plain: facade(rect => {
    rect('#8b8f93', 0, 0, 256, 128)
    for (const x of [0, 64, 128, 192]) rect('#75797d', x, 0, 2, 128)
    for (const y of [0, 64]) rect('#a2a6a9', 0, y, 256, 2)
  }),
  brick: facade(rect => {
    rect('#c06a35', 0, 0, 256, 128)
    for (let y = 0; y < 128; y += 8) rect('#a85a2b', 0, y, 256, 2)
  }),
})

// The rounded ends of Shivaji Block: which corners of its outline, and the way the metal shell faces.
const TOWERS = [{ from: 0, to: 10, out: [-0.97, 0.22] }, { from: 19, to: 30, out: [0.97, -0.22] }]

export function sign(text, { w, h, color = '#fff', back = null, font = '800 100px system-ui, sans-serif' }) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.height = 256
  c.width = 256 * w / h
  if (back) { g.fillStyle = back; g.fillRect(0, 0, c.width, 256) }
  g.fillStyle = color
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  text.split('\n').forEach((line, i, all) => g.fillText(line, c.width / 2, 256 * (i + 0.55) / all.length, c.width * 0.96))
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map, transparent: !back, alphaTest: back ? 0 : 0.4, side: THREE.DoubleSide }))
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
  flat(new THREE.ShapeGeometry(shape(world.campus)), 0x86a85a, 0.03)
  for (const r of world.roads) flat(ribbon(r), r.w > 2 ? 0x5f6468 : 0xc48a70, r.w > 2 ? 0.09 : 0.06)
  for (const f of world.pitches) {
    flat(new THREE.ShapeGeometry(shape(f.p)), f.sport ? 0xbab3a6 : 0xc98f55, 0.12)
    if (f.name) labels.push(label(scene, f.name, centre(f.p)[0], 6, centre(f.p)[1]))
  }

  const face = faces()
  const extrude = (p, h) => new THREE.ExtrudeGeometry(shape(p), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2)
  const walls = (p, h, wall, y = 0, roof = 0xd6d3cb) => {
    const m = new THREE.Mesh(extrude(p, h), [mat(roof), wall])
    m.position.y = y
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    return m
  }
  const grow = (p, k) => { const [x, z] = centre(p); return p.map(q => [x + (q[0] - x) * k, z + (q[1] - z) * k]) }

  const meshes = world.buildings.map(b => {
    const [x, z] = centre(b.p)
    if (b.onCampus && b.name) labels.push(label(scene, b.name, x, b.h + (b.kind === 'temple' ? 7 : b.face === 'grey' ? 8 : 4), z))
    if (b.kind === 'temple') return temple(b)
    if (b.kind === 'kiosk') return kiosk(b)
    if (b.face === 'grey') for (const t of TOWERS) tower(b.p.slice(t.from, t.to), t.out)
    return walls(b.p, b.h, b.onCampus ? face[b.face ?? 'white'](0xffffff) : face.white(0xb4bcc2), 0, b.onCampus ? 0xd6d3cb : 0xa9afb3)
  })

  function tower(p, [ox, oz]) {
    walls(grow(p, 1.02), 3.5, mat(0xefece5))
    walls(grow(p, 1.015), 5, face.brick(0xffffff), 3.5)
    walls(grow(p, 1.08), 10.5, face.metal(0xffffff), 8.5)
    walls(grow(p, 1.05), 4, face.white(0xffffff), 19)
    const [x, z] = centre(p), shell = [] // the tall curved metal shell on the outside
    for (let a = -1.1; a <= 1.11; a += 0.2) {
      const dir = Math.atan2(oz, ox) + a
      shell.push([x + Math.cos(dir) * 12.2, z + Math.sin(dir) * 12.2])
    }
    walls([...shell, [x, z]], 17, face.plain(0xffffff), 8)
  }

  function temple(b) {
    const [x, z] = centre(b.p.slice(0, 4)), white = 0xf6f4ee
    const base = walls(b.p, 0.7, mat(0xc4683c))
    walls(grow(b.p.slice(0, 4), 0.55), 3, mat(white), 0.7)
    for (const [px, pz] of grow(b.p.slice(0, 4), 0.88)) solid(new THREE.BoxGeometry(0.6, 3, 0.6), white, px, 2.2, pz)
    walls(grow(b.p.slice(0, 4), 1.12), 0.35, mat(white), 3.7, white)
    for (const [i, a] of b.p.slice(0, 4).entries()) for (let k = 0; k < 5; k++) { // little domes along the roof edge
      const c = b.p[i + 1]
      solid(new THREE.SphereGeometry(0.35, 10, 8), white, a[0] + (c[0] - a[0]) * k / 5, 4.3, a[1] + (c[1] - a[1]) * k / 5)
    }
    const spire = [[1.9, 0], [2, 1], [1.95, 2.4], [1.6, 3.6], [1, 4.3], [1.2, 4.5], [1.1, 4.9], [0.3, 5.3], [0, 5.4]]
    solid(new THREE.LatheGeometry(spire.map(q => new THREE.Vector2(...q)), 16), white, x, 4, z)
    solid(new THREE.ConeGeometry(0.14, 0.9, 8), 0xd9a520, x, 9.7, z)
    return base
  }

  function kiosk(b) {
    const [x, z] = centre(b.p), front = b.p[0][1]
    solid(new THREE.BoxGeometry(5, 1.4, 0.1), 0x1c1d20, x, 1.8, front - 0.02)
    solid(new THREE.BoxGeometry(7.6, 0.12, 1.8), 0x5d6b52, x, 3.1, front - 0.8).rotation.x = -0.2
    const s = sign('MUNCH', { w: 2.4, h: 0.7, back: '#232f7a', font: '800 170px system-ui, sans-serif' })
    s.position.set(x, 3.75, front - 0.5)
    s.rotation.y = Math.PI
    scene.add(s)
    return walls(b.p, b.h, mat(0xf0ece0))
  }

  // Bose Block entrance and the big sign in front of it
  const door = [-13.5, 32.7], out = [-0.87, -0.5], turn = Math.atan2(...out)
  const porch = solid(new THREE.BoxGeometry(13, 3.4, 9), 0xf1efe9, door[0] + out[0] * 3.5, 5.6, door[1] + out[1] * 3.5)
  porch.rotation.y = turn
  for (const side of [-5.5, 5.5]) solid(new THREE.CylinderGeometry(0.35, 0.35, 4), 0xf1efe9, door[0] + out[0] * 7 + out[1] * side, 2, door[1] + out[1] * 7 - out[0] * side)
  const love = sign('I ♥ NEW\nHORIZON', { w: 9, h: 3, color: '#1d2a5c', font: '900 118px system-ui, sans-serif' })
  love.position.set(door[0] + out[0] * 24, 2, door[1] + out[1] * 24)
  love.rotation.y = turn
  love.castShadow = true
  scene.add(love)
  solid(new THREE.BoxGeometry(10, 0.5, 1.2), 0x33383d, love.position.x, 0.25, love.position.z).rotation.y = turn

  // The gate is a guess until someone sends a photo
  const posts = [[-48.6, -148], [-57.2, -140.8]], mid = centre(posts), angle = Math.atan2(posts[0][1] - posts[1][1], posts[1][0] - posts[0][0])
  for (const [x, z] of posts) solid(new THREE.BoxGeometry(1.2, 6, 1.2), 0xc4683c, x, 3, z)
  solid(new THREE.BoxGeometry(12, 1.5, 0.5), 0xf1efe9, mid[0], 6, mid[1]).rotation.y = angle
  for (const flip of [0, Math.PI]) {
    const board = sign('NEW HORIZON COLLEGE OF ENGINEERING', { w: 11, h: 1.1, back: '#232f7a', font: '700 130px system-ui, sans-serif' })
    board.position.set(mid[0] + Math.sin(angle + flip) * 0.27, 6, mid[1] + Math.cos(angle + flip) * 0.27)
    board.rotation.y = angle + flip
    scene.add(board)
  }

  // A way in to every room, on the nearest wall
  for (const { name, door: at } of ROOMS) {
    const n = world.buildings.map(b => nearest(at, b.p)).sort((a, b) => a.d - b.d)[0], turn = Math.atan2(at[0] - n.x, at[1] - n.z)
    const put = (m, y, off) => {
      m.position.set(n.x + Math.sin(turn) * off, y, n.z + Math.cos(turn) * off)
      m.rotation.y = turn
      scene.add(m)
    }
    put(new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 0.3), mat(0xf1efe9)), 1.35, 0.1)
    put(new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.4, 0.34), mat(0x5a3322)), 1.2, 0.12)
    put(sign(name, { w: 3.4, h: 0.6, back: '#232f7a', font: '700 150px system-ui, sans-serif' }), 3.05, 0.35)
  }

  // Many copies of one shape, drawn in one go
  const many = (geometry, color, list, place) => {
    const m = new THREE.InstancedMesh(geometry, mat(color), list.length), o = new THREE.Object3D()
    list.forEach((item, i) => { o.scale.set(1, 1, 1); place(o, item); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    scene.add(m)
  }
  many(new THREE.BoxGeometry(1, 2, 0.3), 0xe3dfd5, world.walls, (o, [a, b]) => {
    o.position.set((a[0] + b[0]) / 2, 1, (a[1] + b[1]) / 2)
    o.rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0])
    o.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1])
  })
  many(new THREE.CylinderGeometry(0.16, 0.25, 3.2, 7), 0x6b4f3a, world.trees, (o, [x, z]) => o.position.set(x, 1.6, z))
  for (const [dx, dy, dz, size, color] of [[0, 4.6, 0, 2.1, 0x4f7a35], [1, 3.9, 0.6, 1.5, 0x5c8a3e], [-0.9, 4, -0.7, 1.6, 0x456d2f]]) {
    many(new THREE.IcosahedronGeometry(1, 1), color, world.trees, (o, [x, z, k]) => {
      o.position.set(x + dx * k, dy * k + 0.3, z + dz * k)
      o.scale.setScalar(size * k)
    })
  }

  // Basketball hoop
  const [hx, hz] = HOOP.at, [ox, oz] = HOOP.out
  solid(new THREE.CylinderGeometry(0.08, 0.08, 3.4), 0xe0b93a, hx - ox * 1.2, 1.7, hz - oz * 1.2)
  solid(new THREE.BoxGeometry(1.8, 1.05, 0.06), 0xffffff, hx - ox * 0.45, 3.4, hz - oz * 0.45).rotation.y = Math.atan2(ox, oz)
  solid(new THREE.TorusGeometry(0.24, 0.025, 8, 24).rotateX(Math.PI / 2), 0xe2572b, hx, 3.05, hz)

  // Cricket strip and stumps
  flat(new THREE.PlaneGeometry(3, 20), 0xd9c594, 0.14).position.set(GROUND[0], 0.14, GROUND[1] - 17)
  for (const z of [-8, -27]) for (const x of [-0.12, 0, 0.12]) {
    solid(new THREE.CylinderGeometry(0.02, 0.02, 0.72), 0xf4ead0, GROUND[0] + x, 0.45, GROUND[1] + z)
  }
  return { meshes, labels }
}
