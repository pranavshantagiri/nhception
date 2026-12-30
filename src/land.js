// Draws the ground itself: the lawns, the paving, the sunken sports ground, and the walls, steps and ramps between them.
// The heights come from ground() in layout.js, which is also what your feet follow.
import * as THREE from 'three'
import { mat } from './models.js'
import { at, CLAY_GROUND, DEEP, high, HOLDING, local, LOW, lowland, MOUNDS, NORTH_ROAD, PAVING, PIT, STAIRS, STEPS, TERRACE, TURN } from './layout.js'

const { ShapeUtils, Vector2 } = THREE
const cross = ([ax, az], [bx, bz], [cx, cz]) => (bx - ax) * (cz - az) - (bz - az) * (cx - ax)
const triangles = p => ShapeUtils.triangulateShape(p.map(q => new Vector2(...q)), []).map(t => t.map(i => p[i])).filter(t => Math.abs(cross(...t)) > 1e-6)

// Cuts a convex shape along the line through a and b, into the part on each side of it
function split(p, a, b) {
  const s = p.map(q => cross(a, b, q)), sides = [[], []]
  p.forEach((q, i) => {
    const j = (i + 1) % p.length, r = p[j]
    if (s[i] >= 0) sides[0].push(q)
    if (s[i] <= 0) sides[1].push(q)
    if (s[i] * s[j] < 0) {
      const k = s[i] / (s[i] - s[j]), m = [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]
      sides[0].push(m)
      sides[1].push(m)
    }
  })
  return sides.map(v => v.length > 2 ? v : null)
}
// What is left of a shape once holes are cut out of it, as convex pieces
export function minus(shape, holes) {
  let left = triangles(shape)
  for (const hole of holes) for (const t of triangles(hole)) {
    const [a, b, c] = cross(...t) > 0 ? t : [t[0], t[2], t[1]]
    left = left.flatMap(piece => {
      const out = []
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const [inner, outer] = split(piece, p, q)
        if (outer) out.push(outer)
        if (!inner) return out
        piece = inner
      }
      return out
    })
  }
  return left
}

// Repeating patterns, tinted by the colour they are used with. Each covers `size` metres.
function pattern(size, draw) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = c.height = 256
  draw((shade, x, y, w, h) => { g.fillStyle = `rgb(${shade},${shade},${shade})`; g.fillRect(x, y, w, h) })
  const map = new THREE.CanvasTexture(c)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.setScalar(1 / size)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return map
}
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647 // the same pattern every time

export function land(scene, world) {
  const random = dice(7)
  const speckle = pattern(5, rect => {
    rect(236, 0, 0, 256, 256)
    for (let i = 0; i < 2600; i++) rect(214 + Math.floor(random() * 41), random() * 256, random() * 256, 5, 5)
  })
  const pavers = pattern(1.8, rect => {
    rect(196, 0, 0, 256, 256)
    for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) rect(228 + Math.floor(random() * 27), x * 85.4 + (y % 2) * 42 + 2, y * 64 + 2, 81, 60)
  })
  const stones = pattern(3, rect => {
    rect(150, 0, 0, 256, 256)
    for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) rect(196 + Math.floor(random() * 59), x * 64 + (y * 23) % 64 + 2, y * 32 + 2, 60, 28)
  })
  const shiny = (color, map, layer = 0) => new THREE.MeshLambertMaterial({ color, map, polygonOffset: layer > 0, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer * 4 })

  // Convex pieces lying at height y, or following y(point)
  const lay = (pieces, material, y) => {
    const position = [], uv = [], up = typeof y === 'function' ? y : () => y
    for (const p of pieces) for (let i = 1; i < p.length - 1; i++) {
      const t = [p[0], p[i], p[i + 1]]
      if (cross(...t) > 0) t.reverse() // facing up
      for (const q of t) { position.push(q[0], up(q), q[1]); uv.push(...local(q)) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return show(new THREE.Mesh(g, material))
  }
  const show = m => {
    m.receiveShadow = true
    scene.add(m)
    return m
  }
  // A shape drawn on paper as [along, up], then stood on its edge and made `thick` deep, from one place to another
  const slab = (outline, from, to, thick, material) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(q => new Vector2(...q))), { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2)
    const m = show(new THREE.Mesh(g, material))
    m.position.set(from[0], 0, from[1])
    m.rotation.y = Math.atan2(from[1] - to[1], to[0] - from[0])
    m.castShadow = true
    return m
  }
  const curtain = (outline, low, material) => { // the sides of a sunken place
    const position = [], uv = []
    outline.forEach((a, i) => {
      const b = outline[(i + 1) % outline.length], len = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (const [q, y, s] of [[a, low(a), 0], [b, low(b), len], [b, 0, len], [a, low(a), 0], [b, 0, len], [a, 0, 0]]) { position.push(q[0], y, q[1]); uv.push(s, y) }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    material.side = THREE.DoubleSide
    return show(new THREE.Mesh(g, material))
  }

  const pit = [[PIT.edge, PIT.north], [PIT.east, PIT.north], [PIT.east, PIT.south], [PIT.edge, PIT.south]].map(q => at(...q))
  const far = [[-800, -800], [800, -800], [800, 800], [-800, 800]]
  lay(minus(far, [LOW, pit]), shiny(0xb4b39a, speckle), 0)
  lay(minus(world.campus.slice(0, -1), [LOW, pit]), shiny(0x86a94e, speckle, 1), 0.03)

  // The sports ground, with the north road climbing out of it. Cut where the slope starts, so it stays exact.
  const { from, to } = NORTH_ROAD, foot = [from[0] + (from[1] - to[1]), from[1] + (to[0] - from[0])]
  const bend = pieces => pieces.flatMap(p => split(p, from, foot)).filter(Boolean)
  lay(bend(triangles(LOW)), shiny(CLAY_GROUND, speckle), lowland)
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]), side = [(to[1] - from[1]) / len * 3.6, (from[0] - to[0]) / len * 3.6]
  lay([[[from, 1], [to, 1], [to, -1], [from, -1]].map(([q, k]) => [q[0] + side[0] * k, q[1] + side[1] * k])], shiny(0xb98a74, pavers, 2), p => lowland(p) + 0.04)
  const cliffs = curtain(LOW, lowland, shiny(0xb3a78f, stones))

  // Paving. Neighbours of one colour are drawn together, and each lot lies on top of the ones before.
  const lots = []
  for (const { colour, p } of PAVING) {
    const outline = p.map(q => at(...q)), y = lowland(outline[0]) < 0 && p.every(([a, c]) => a > 60 && c < 0) ? DEEP : 0
    if (lots.at(-1)?.colour !== colour || lots.at(-1).y !== y) lots.push({ colour, y, pieces: [] })
    lots.at(-1).pieces.push(...triangles(outline))
  }
  lots.forEach(({ colour, y, pieces }, i) => lay(pieces, shiny(colour, pavers, i + 2), y + 0.05))

  // The basketball court: three steps down, then grey paving. campus.js paints the markings.
  lay(triangles(pit), shiny(0xa9a8a2, pavers), PIT.depth + 0.01)
  curtain(pit, () => PIT.depth, mat(0xe6e0d4))
  const step = (a0, a1, c0, c1, top, bottom, color) => {
    const m = show(new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, top - bottom, c1 - c0), mat(color))), [x, z] = at((a0 + a1) / 2, (c0 + c1) / 2)
    m.position.set(x, (top + bottom) / 2, z)
    m.rotation.y = TURN
    m.castShadow = a1 - a0 > 3 // not every single stair
    return m
  }
  for (let i = 0; i < 3; i++) step(PIT.edge, PIT.edge + 0.4 * (i + 1), 10, PIT.south, -0.125 * i - 0.12, PIT.depth, 0xbfb6a2)

  // Walls that hold the ground up
  const walls = HOLDING.map(w => {
    const ends = high(w), run = Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1]), tops = ends.map(e => Math.max(...e) + w.above), base = ends.map(e => Math.min(...e) - 0.3)
    const plain = w.above < 2 && w.colour === 0xe6e0d4 || w.colour === 0xd9b04a || w.colour === 0x9c3b34
    if (w.cap) slab([[0, tops[0]], [run, tops[1]], [run, tops[1] + 0.12], [0, tops[0] + 0.12]], at(...w.from), at(...w.to), 0.62, mat(0xb5604f))
    return slab([[0, base[0]], [run, base[1]], [run, tops[1]], [0, tops[0]]], at(...w.from), at(...w.to), 0.5, plain ? mat(w.colour) : shiny(w.colour, stones))
  })

  // The walkway in front of Shivaji Block, seen from the side as a low hill with a flat top
  const [[a0, a1], [a3, a2]] = [TERRACE.ramps[1], TERRACE.ramps[0]], middle = (TERRACE.north + TERRACE.south) / 2
  const terrace = slab([[0, 0], [a1 - a0, TERRACE.height], [a2 - a0, TERRACE.height], [a3 - a0, 0]].map(([s, y]) => [s, y + 0.06]), at(a0, middle), at(a3, middle), TERRACE.south - TERRACE.north, [mat(0xe6e0d4), shiny(0xc3b9aa, pavers)])
  slab([[-0.2, TERRACE.height], [a2 - a1, TERRACE.height], [a2 - a1, TERRACE.height + 0.09], [-0.2, TERRACE.height + 0.09]], at(a1, middle + 0.6), at(a2, middle + 0.6), 2.4, [mat(0xc9927c), shiny(0xc9927c, pavers)])

  // The wide steps up to it, a landing, and the planted bed beside them
  const risers = 12, tread = (STEPS.top - STEPS.bottom) / risers
  for (let i = 0; i < risers; i++) step(STEPS.bottom + tread * i, STEPS.top, STEPS.north + 0.2, STEPS.south, TERRACE.height * (i + 1) / risers, 0, i % 2 ? 0xa35a48 : 0x99523f)
  const landing = step(STEPS.top, STEPS.end, STEPS.north, TERRACE.north, TERRACE.height + 0.05, 0, 0xc3a596)
  step(STEPS.bottom, STEPS.top, STEPS.south, TERRACE.north, 1.95, 0, 0xb0604e)
  step(STEPS.bottom + 0.3, STEPS.top - 0.3, STEPS.south + 0.3, TERRACE.north - 0.3, 2, 0, 0x5b4634)

  // The stairs down to the sports ground, with a landing by Bose Block
  const flight = 24, going = (STAIRS.bottom - STAIRS.top) / flight
  for (let i = 0; i < flight; i++) step(STAIRS.top + going * i, STAIRS.top + going * (i + 1), STAIRS.north, STAIRS.south, DEEP * (i + 0.5) / flight + 0.04, DEEP, i % 2 ? 0xb9ab90 : 0xc6b99f)
  const deck = step(-5.4, STAIRS.top, STAIRS.north, STAIRS.south + 0.4, 0.05, DEEP, 0xc6b99f)

  for (const m of MOUNDS) {
    const g = new THREE.RingGeometry(0, m.r, 36, 8).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, [x, z] = at(m.a, m.c)
    for (let i = 0; i < p.count; i++) {
      p.setY(i, m.h * (1 - Math.min(1, Math.hypot(p.getX(i), p.getZ(i)) / m.r) ** 2) ** 2)
      uv.setXY(i, p.getX(i), p.getZ(i))
    }
    g.computeVertexNormals()
    show(new THREE.Mesh(g, shiny(0x86a94e, speckle, 1))).position.set(x, 0.035, z)
  }
  return [cliffs, terrace, landing, deck, ...walls]
}
