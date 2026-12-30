import { ground, SOLIDS } from './layout.js'

export function inside([x, z], poly) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[j]
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit
  }
  return hit
}

// Distance from a point to a polygon's outline, and the nearest point on it.
export function nearest([x, z], poly) {
  let best = { d: Infinity }
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j], dx = poly[i][0] - ax, dz = poly[i][1] - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz)
    if (d < best.d) best = { d, x: px, z: pz }
  }
  return best
}

// b.box is [west, north, east, south].
export const close = ([x, z], b, gap) => x > b.box[0] - gap && z > b.box[1] - gap && x < b.box[2] + gap && z < b.box[3] + gap

export const block = (p, h) => {
  const x = p.map(q => q[0]), z = p.map(q => q[1])
  return { p, h, box: [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)] }
}
// Everything you can bump into: buildings, the campus wall, tree trunks and whatever else stands about outside.
export const solids = world => [
  ...SOLIDS.map(s => block(s.p, s.h)),
  ...world.buildings.map(b => ({ ...b, ...block(b.p, b.h) })),
  ...world.walls.map(([[ax, az], [bx, bz]]) => {
    const len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len * 0.15, nz = (bx - ax) / len * 0.15
    return block([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], 2 + ground([(ax + bx) / 2, (az + bz) / 2]))
  }),
  ...world.trees.map(([x, z]) => block([[x - 0.25, z - 0.25], [x + 0.25, z - 0.25], [x + 0.25, z + 0.25], [x - 0.25, z + 0.25]], 3 + ground([x, z]))),
]

export const RADIUS = 0.5

// One step must stay shorter than the radius or it could pass through a wall. If a corner
// between two buildings is too tight to fit, the step is refused.
export function step(from, dx, dz, buildings, radius = RADIUS) {
  const to = [from[0] + dx, from[1] + dz]
  buildings = buildings.filter(b => close(to, b, radius * 4))
  for (let pass = 0; pass < 2; pass++) {
    for (const b of buildings) {
      const n = nearest(to, b.p)
      if (n.d >= radius || n.d === 0) continue
      const k = radius / n.d
      to[0] = n.x + (to[0] - n.x) * k
      to[1] = n.z + (to[1] - n.z) * k
    }
  }
  return buildings.some(b => nearest(to, b.p).d < radius - 0.01 || inside(to, b.p)) ? from : to
}

// Any distance, cut into safe steps.
// shortcut: an invisible edge 330 m out, add real boundaries when the gates are known
export function travel(from, dx, dz, buildings, radius = RADIUS) {
  const n = Math.ceil(Math.hypot(dx, dz) / (radius * 0.8))
  for (let i = 0; i < n; i++) {
    const to = step(from, dx / n, dz / n, buildings, radius)
    if (Math.hypot(...to) < 330) from = to
  }
  return from
}
