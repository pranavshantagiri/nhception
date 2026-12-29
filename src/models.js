import * as THREE from 'three'

export const mat = color => new THREE.MeshLambertMaterial({ color })
export function add(group, geometry, color, x, y, z) {
  const m = new THREE.Mesh(geometry, mat(color))
  m.position.set(x, y, z)
  m.castShadow = true
  group.add(m)
  return m
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)

// People and vehicles all face -z.
export function person({ shirt = 0x2f5d8c, bag = 0xd8483e, legs = 0x2a3240, skin = 0x8d5f43 } = {}) {
  const g = new THREE.Group()
  add(g, box(0.44, 0.62, 0.26), shirt, 0, 1.12, 0)
  add(g, new THREE.SphereGeometry(0.17, 16, 12), skin, 0, 1.62, 0)
  add(g, new THREE.SphereGeometry(0.185, 16, 8, 0, Math.PI * 2, 0, 1.5), 0x1d1512, 0, 1.66, 0.03)
  for (const x of [-0.06, 0.06]) add(g, new THREE.SphereGeometry(0.025, 8, 6), 0x111111, x, 1.61, -0.155)
  if (bag !== null) add(g, box(0.34, 0.44, 0.16), bag, 0, 1.15, 0.22)
  const limb = (x, y, w, len, color) => add(g, box(w, len, w).translate(0, -len / 2, 0), color, x, y, 0)
  g.userData = {
    legs: [limb(-0.12, 0.82, 0.17, 0.82, legs), limb(0.12, 0.82, 0.17, 0.82, legs)],
    arms: [limb(-0.29, 1.4, 0.12, 0.62, shirt), limb(0.29, 1.4, 0.12, 0.62, shirt)],
  }
  return g
}

export function pose(g, { swing = 0, seated = false, armsUp = 0 }) {
  const { legs, arms } = g.userData
  legs.forEach((l, i) => { l.rotation.x = seated ? 1.35 : i ? -swing : swing })
  arms.forEach((a, i) => { a.rotation.x = seated ? 1 : armsUp || (i ? swing : -swing) })
}

function wheel(g, r, w, x, z) {
  add(g, new THREE.CylinderGeometry(r, r, w, 18).rotateZ(Math.PI / 2), 0x1b1d20, x, r, z)
}

export function vehicle(kind) {
  const g = new THREE.Group()
  if (kind === 'car') {
    add(g, box(1.7, 0.6, 3.8), 0xb8342c, 0, 0.65, 0)
    add(g, box(1.5, 0.55, 2), 0x26333d, 0, 1.2, 0.2)
    for (const x of [-0.8, 0.8]) for (const z of [-1.2, 1.2]) wheel(g, 0.33, 0.22, x, z)
  } else {
    const bike = kind === 'bike', r = bike ? 0.33 : 0.24, colour = bike ? 0x20242a : 0x2a9d8f
    wheel(g, r, 0.13, 0, -0.65)
    wheel(g, r, 0.13, 0, 0.65)
    add(g, box(0.3, 0.34, bike ? 0.8 : 0.75), colour, 0, 0.55, bike ? 0 : 0.35)
    if (bike) add(g, box(0.34, 0.24, 0.5), 0xe2572b, 0, 0.84, -0.2)
    else add(g, box(0.36, 0.08, 0.7), colour, 0, 0.28, -0.2)
    add(g, box(0.27, 0.1, 0.75), 0x15171a, 0, 0.77, 0.35)
    add(g, box(bike ? 0.12 : 0.4, 0.75, 0.1), colour, 0, 0.65, -0.58)
    add(g, box(0.66, 0.05, 0.05), 0x15171a, 0, 1.05, -0.5)
    add(g, new THREE.SphereGeometry(0.1, 12, 8), 0xfff3c4, 0, 0.92, -0.62)
  }
  return g
}
