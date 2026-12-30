// Everything that stands about outdoors: gates, the red gateway, planting, the court, the sports ground, buses and so on.
// Modelled by eye from three campus tour videos. Where each thing is comes from layout.js, so you bump into what you see.
import * as THREE from 'three'
import { mat } from './models.js'
import { DARK, edge, GLASS, parts, WHITE } from './parts.js'
import * as L from './layout.js'
import { HOOP } from './story.js'

const { at, ground, TURN } = L
const RED = 0xb0604e, LEAF = 0x4f8a35, LIME = 0x8db83a, DEEP_GREEN = 0x2f5f2c, IRON = 0x24282c, NAVY = 0x22305f, STEEL = 0xb4bac0, TIMBER = 0x7a4a34, TAN = 0xc79a5c, YELLOW = 0xf2b51d
const WEST = TURN - Math.PI / 2, NORTH = TURN + Math.PI

export function campus(scene, world, { many, boxes, sign, solid }) {
  const { put, draw } = parts(boxes), blobs = new Map(), rounds = new Map()
  // A box standing `y` metres above the ground at [a, c]: w along the blocks, d across them
  const box = (color, a, c, y, w, h, d, turn = 0) => put(color, at(a, c), ground(at(a, c)) + y + h / 2, TURN + turn, w, h, d)
  const add = (map, color, item) => map.has(color) ? map.get(color).push(item) : map.set(color, [item])
  const blob = (color, a, c, y, r, tall = r) => add(blobs, color, { p: at(a, c), y: ground(at(a, c)) + y, r, tall })
  const pole = (color, a, c, y, r, h) => add(rounds, color, { p: at(a, c), y: ground(at(a, c)) + y + h / 2, r, h })
  const text = (words, [x, z], y, turn, options) => {
    const m = sign(words, options)
    m.position.set(x, y, z)
    m.rotation.y = turn
    scene.add(m)
    return m
  }
  const wobble = i => (i * 7 % 5) / 5 - 0.4 // so that rows of plants do not look copied

  // A railing between two places. Heights are of the ground at each end.
  function railing(color, from, to, y0, y1, gap = 1.6) {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.round(len / gap), turn = Math.atan2(from[1] - to[1], to[0] - from[0]), tilt = Math.atan2(y1 - y0, len)
    const p = k => at(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k)
    for (let i = 0; i <= n; i++) put(color, p(i / n), y0 + (y1 - y0) * i / n + 0.55, TURN + turn, 0.07, 1.1, 0.07)
    for (const y of [0.15, 1.1]) put(color, p(0.5), (y0 + y1) / 2 + y, TURN + turn, Math.hypot(len, y1 - y0), 0.06, 0.06, tilt)
    for (let i = 0; i < n * 5; i++) put(color, p((i + 0.5) / n / 5), y0 + (y1 - y0) * (i + 0.5) / n / 5 + 0.6, TURN + turn, 0.03, 0.95, 0.03)
  }

  // The main gate on the ring road. The tower, the roof over the gate and the leaning pillar.
  const gate = (color, x, z, y, w, h, d, turn = 0, roll = 0) => put(color, [x, z], y + h / 2, turn, w, h, d, roll)
  gate(WHITE, -123, 51.4, 0, 4, 10, 4)
  gate(GLASS, -123, 51.4, 6.4, 4.06, 0.9, 4.06)
  for (let i = -2; i <= 2; i++) { gate(WHITE, -123 + i * 0.95, 51.4, 6.4, 0.12, 0.9, 4.1); gate(WHITE, -123, 51.4 + i * 0.95, 6.4, 4.1, 0.9, 0.12) }
  gate(GLASS, -123, 51.4, 1.1, 4.06, 1.2, 2.4)
  gate(WHITE, -123, 51.4, 0.9, 4.5, 0.15, 3)
  gate(IRON, -122.6, 56.9, 5.5, 4.4, 0.7, 14.4)
  gate(STEEL, -122.6, 56.9, 5.35, 4, 0.16, 14)
  gate(WHITE, -123, 62.7, 0, 1.2, 5.6, 1.4)
  gate(WHITE, -123, 61.9, 2.4, 1.2, 3.4, 1.2, Math.PI / 2, 0.26)
  for (const z of [53.8, 61.6]) { // both leaves stand open
    for (let i = 0; i <= 10; i++) gate(IRON, -121 + i * 0.32, z, 0.1, 0.05, 1.9, 0.05)
    for (const y of [0.15, 1, 1.95]) gate(IRON, -119.4, z, y, 3.3, 0.07, 0.07)
  }
  gate(WHITE, -123.1, 70.6, 1.6, 0.3, 1.9, 9)
  text('NEW HORIZON\nKNOWLEDGE PARK', [-123.3, 70.6], 2.55, -Math.PI / 2, { w: 8.4, h: 1.6, color: '#22305f' })
  // The recruiters' board by the bank. The plates are blank: no company logos.
  const board = [-119.3, 39.6], east = Math.atan2(0.95, -0.32)
  put(0x1c4a72, board, 1.45, east, 9, 2.4, 0.5)
  for (let y = 0; y < 6; y++) for (let i = 0; i < 12; i++) put(WHITE, [board[0] + Math.cos(east) * (i - 5.5) * 0.7, board[1] - Math.sin(east) * (i - 5.5) * 0.7], 0.5 + y * 0.28, east, 0.56, 0.17, 0.54)
  text('OUR RECRUITERS', [board[0] + 0.27, board[1] - 0.09], 2.35, east, { w: 4, h: 0.38, color: '#ffffff' })
  // The guard room at the south-west gate
  gate(0xa8442f, -96.8, 127, 0, 3.6, 4, 4)
  gate(WHITE, -96.8, 127, 2.7, 4.6, 0.25, 5)
  gate(GLASS, -96.8, 127, 1.1, 3.66, 1.2, 2.6)

  // The north gate is a guess. No video shows it from the road.
  const posts = [[-48.6, -148], [-57.2, -140.8]], mid = [-52.9, -144.4], angle = Math.atan2(posts[0][1] - posts[1][1], posts[1][0] - posts[0][0])
  for (const p of posts) put(0xc4683c, p, 3, 0, 1.2, 6, 1.2)
  put(WHITE, mid, 6, angle, 12, 1.5, 0.5)
  for (const flip of [0, Math.PI]) text('NEW HORIZON COLLEGE OF ENGINEERING', [mid[0] + Math.sin(angle + flip) * 0.27, mid[1] + Math.cos(angle + flip) * 0.27], 6, angle + flip, { w: 11, h: 1.1, back: '#232f7a', font: '700 130px system-ui, sans-serif' })

  // The arch of creepers behind the main gate, with a screen and a map board under it
  const arch = L.ARCH
  for (const c of arch.posts) box(0xa0523f, arch.a, c, 0, 0.7, 3.2, 0.7)
  box(0xa0523f, arch.a, 21.5, 3, 0.7, 0.4, 8.6)
  box(0x14171a, arch.a, 19.5, 0.7, 0.3, 2.1, 3.2)
  box(WHITE, arch.a, 23.5, 0.7, 0.3, 2.1, 3.2)
  box(0x9cc29a, arch.a - 0.17, 22.8, 0.9, 0.04, 1.7, 1.4)
  for (let c = 17; c < 39; c += 0.9) if (c < 26.4 || c > 33.8) { blob(c % 2 < 1 ? LEAF : LIME, arch.a + wobble(c * 10) * 0.6, c, 3.6 + wobble(c * 30) * 0.4, 0.9, 0.65); blob(LEAF, arch.a + 0.8, c, 2.4, 0.5, 0.8) }

  // The red stone gateway in front of the wide steps
  const { a: pa, slab, posts: pillars } = L.PORTAL, slabMid = (slab[0] + slab[1]) / 2
  box(RED, pa, slabMid, 0, 1.2, 5, slab[1] - slab[0])
  for (const c of pillars) box(RED, pa, c, 0, 1, 5, 1)
  box(RED, pa, (slab[1] + 53.4) / 2, 4.1, 1, 0.9, 53.4 - slab[1])
  for (const y of [1.6, 3.2]) box(0x97503f, pa, slabMid, y, 1.24, 0.05, slab[1] - slab[0])
  box(WHITE, pa - 0.6, slabMid, 1.7, 0.1, 1.2, 4.4)
  text('NEW HORIZON\nCOLLEGE OF ENGINEERING', at(pa - 0.67, slabMid), 2.3, WEST, { w: 4.2, h: 1.05, color: '#22305f' })
  for (let c = 52.6; c < 57; c += 0.8) for (const a of [-71, -69, -67]) blob(a % 4 ? LEAF : LIME, a, c, 0.5, 0.7, 0.6)

  // Clipped hedges, and beds of leafy plants along the walls
  for (const [a, c, w, d] of L.HEDGES) {
    box(LEAF, a, c, 0, w, 0.85, d)
    box(0x74a83c, a, c, 0.8, w + 0.08, 0.14, d + 0.08)
  }
  for (const [n, a0, c0, a1, c1] of [[34, -56, 56.4, -8, 56.4], [16, -93, 56.6, -76, 56.6], [20, -56, 26.9, -33, 26.9], [22, -118, 62, -119, 80], [12, -90, 94.6, -70, 94.4], [12, -22.6, 4, -22.8, 18]]) {
    for (let i = 0; i < n; i++) blob([LEAF, LIME, DEEP_GREEN][i % 3], a0 + (a1 - a0) * i / (n - 1), c0 + (c1 - c0) * i / (n - 1), 0.25, 0.55 + wobble(i) * 0.2, 0.5 + wobble(i * 3) * 0.3)
  }

  // "I love New Horizon", in front of its bamboo
  const { turn: facing, off } = L.LOVE
  put(0x4a4d50, off(0, 0), 0.25, facing, 10, 0.5, 1.2)
  text('I ♥ NEW\nHORIZON', off(0, 0.2), 1.75, facing, { w: 9, h: 2.5, color: '#2a2a7c', font: '900 118px system-ui, sans-serif' }).castShadow = true
  for (let i = 0; i < 26; i++) { const p = off(-4.6 + (i % 13) * 0.77, -1.2 - (i > 12 ? 0.7 : 0)); add(blobs, i % 2 ? 0x6da33a : LIME, { p, y: 1.5 + wobble(i) * 0.3, r: 0.85, tall: 1.6 }) }
  // Low brick beds on the lawn behind it
  for (const [a, c, w, d] of [[-34.2, 17, 7, 0.35], [-37.5, 20, 0.35, 6], [-33.6, 21, 4.5, 0.35], [-46, 18, 0.35, 8], [-41, 23.6, 9, 0.35]]) { box(0x8a4638, a, c, 0, w, 0.22, d); box(0xcfc6b4, a, c, 0.2, w + 0.1, 0.07, d + 0.1) }
  for (const [a, c] of [[-55, 14], [-55, 17], [-55, 20]]) pole(STEEL, a, c, 0, 0.05, 9)

  // Bose Block's stage, and the outdoor gym beside the ramp
  box(0x3a3d40, L.STAGE[0], L.STAGE[1], 0, L.STAGE[2], 0.95, L.STAGE[3])
  box(0x8e8f8c, L.STAGE[0], L.STAGE[1], 0.9, L.STAGE[2], 0.1, L.STAGE[3])
  for (let a = -44; a < -17; a += 4.4) {
    pole(0x2f9a4d, a, 56.1, 0, 0.08, 1.5)
    box(0x2f9a4d, a, 56.1, 1.3, 1.1, 0.07, 0.07)
    box(IRON, a + 0.5, 56.1, 1.1, 0.07, 0.4, 0.07)
  }

  // Seats and tables
  for (const [a, c] of L.BENCHES) box(0xb3aea2, a, c, 0, 1.9, 0.48, 0.7)
  for (const [a, c] of L.TABLES) {
    if (c > 90) { // tan stone, outside the hostels
      box(TAN, a, c, 0.68, 0.7, 0.1, 1.5)
      box(TAN, a - 0.28, c, 0, 0.1, 0.7, 1.4)
      box(TAN, a + 0.75, c, 0.36, 0.5, 0.1, 1.5)
      box(TAN, a + 0.75, c, 0, 0.4, 0.4, 0.2)
      box(TAN, a - 0.78, c, 0, 0.4, 0.45, 1.5)
    } else { // picnic tables
      box(TIMBER, a, c, 0.7, 2, 0.08, 0.8)
      for (const o of [-0.68, 0.68]) box(TIMBER, a, c + o, 0.42, 2, 0.07, 0.3)
      for (const o of [-0.7, 0.7]) { box(IRON, a + o, c, 0.05, 0.07, 0.66, 0.4); box(IRON, a + o, c, 0.36, 0.06, 0.06, 1.5) }
    }
  }
  const paint = [0x2f7fb8, 0xd9553d, 0xe0a92e, 0x3f9a6a, 0x7a4fa0, 0xd8703a]
  L.PLANTERS.forEach(([a, c], i) => {
    box(paint[i], a, c, 0, 2.6, 0.55, 2.6)
    box(paint[(i + 2) % 6], a, c, 0.15, 2.64, 0.18, 2.64)
    box(0x5b4634, a, c, 0.5, 2.2, 0.08, 2.2)
  })

  // Umbrellas strung over the lane between Patel Block and Bhagat Singh Block
  const colours = [0xf0c419, 0xd9344a, 0x2f62b5, 0x9ad12f, 0xf3f1ea, 0xd6439b, 0xf08a24]
  colours.forEach((color, k) => {
    const list = []
    for (let i = 0; i < 4 * 24; i++) if (i % 7 === k) list.push([59.5 + Math.floor(i / 4) * 1.7, 59.6 + (i % 4) * 1.6 + Math.floor(i / 4) * 0.02, 4.3 + wobble(i) * 0.3])
    many(new THREE.ConeGeometry(0.95, 0.45, 8, 1, true), color, list, (o, [a, c, y]) => { const [x, z] = at(a, c); o.position.set(x, y, z) }, true, THREE.DoubleSide)
  })

  // The giant fingers round the big tree
  const [fa, fc] = L.FINGER_TREE
  many(new THREE.CapsuleGeometry(0.42, 1.2, 6, 14), 0xe9e8e2, [0, 1, 2, 3, 4], (o, i) => {
    const t = i / 5 * Math.PI * 2 + 0.5, [x, z] = at(fa + Math.cos(t) * 2, fc + Math.sin(t) * 2)
    o.position.set(x, 0.75, z)
    o.rotation.set(0, -t, i % 2 ? 0.16 : -0.12)
    o.scale.setScalar(0.85 + (i % 3) * 0.16)
  })

  // The iron rider on a long motorbike, by the court
  const [sa, sc] = L.SCULPTURE, rust = 0x3a2b24
  box(0xd8d4c8, sa, sc, 0, 2.4, 0.4, 5)
  for (const o of [-1.5, 1.7]) solid(new THREE.TorusGeometry(0.42, 0.09, 8, 20).rotateY(TURN + Math.PI / 2), rust, at(sa, sc + o)[0], 0.9, at(sa, sc + o)[1])
  for (const [c, y, h, d] of [[-0.6, 0.85, 0.35, 1.7], [-0.2, 1.2, 0.2, 0.8], [0.9, 1.3, 0.08, 1.4], [-1.3, 1.25, 0.1, 0.8]]) box(rust, sa, sc + c, y, 0.3, h, d)
  box(rust, sa, sc + 0.75, 1.95, 0.9, 0.07, 0.07)
  for (const y of [1.45, 1.6, 1.75, 1.9]) box(rust, sa, sc - 0.55, y, 0.42, 0.07, 0.28)
  box(rust, sa, sc - 0.6, 1.35, 0.08, 0.75, 0.08)
  for (const o of [-0.25, 0.25]) box(rust, sa + o, sc + 0.1, 1.95, 0.07, 0.07, 1.3)
  add(blobs, rust, { p: at(sa, sc - 0.5), y: 2.3, r: 0.19, tall: 0.22 })

  // The basketball court: light blue, orange keys and white lines, laid out from the hoop
  const [ox, oz] = HOOP.out, way = Math.atan2(ox, oz), floor = L.PIT.depth
  const spot = (out, side) => [HOOP.at[0] + ox * out + Math.cos(way) * side, HOOP.at[1] + oz * out - Math.sin(way) * side]
  const mark = (color, out, side, w, d, y) => put(color, spot(out, side), floor + y, way, w, 0.02, d)
  mark(0x79bdd6, 9.6, 0, 14, 23, 0.02)
  for (const o of [1.6, 17.6]) {
    mark(0xe2703a, o, 0, 4.4, 5.6, 0.03)
    mark(WHITE, o + (o < 9 ? 2.8 : -2.8), 0, 4.4, 0.08, 0.04)
  }
  mark(WHITE, 9.6, 0, 14, 0.08, 0.04)
  for (const o of [-1.8, 21]) mark(WHITE, o, 0, 14, 0.08, 0.04)
  for (const s of [-6.9, 6.9]) mark(WHITE, 9.6, s, 0.08, 22.8, 0.04)
  const rings = [[spot(9.6, 0), 1.8], [spot(4.4, 0), 1.8], [spot(14.8, 0), 1.8]]
  many(new THREE.RingGeometry(0.96, 1, 40).rotateX(-Math.PI / 2), WHITE, rings, (o, [[x, z], r]) => { o.position.set(x, floor + 0.055, z); o.scale.setScalar(r) }, false)
  for (const [out, turn] of [[0, 0], [19.2, Math.PI]]) hoop(spot(out, 0), way + turn)
  function hoop([x, z], turn) {
    const s = Math.sin(turn), c = Math.cos(turn), cream = 0xe6d68e, back = d => [x - s * d, z - c * d]
    put(cream, back(2.3), floor + 1.3, turn, 0.3, 2.6, 0.3)
    put(cream, back(2.2), floor + 0.1, turn, 1.2, 0.2, 1.6)
    for (const [d, y] of [[1.9, 2.75], [1.45, 2.95], [1, 3.1], [0.6, 3.2]]) put(cream, back(d), floor + y, turn, 0.18, 0.24, 0.6)
    put(0xdfe7ea, back(0.45), floor + 3.4, turn, 1.8, 1.05, 0.06)
    put(0xd8512c, back(0.4), floor + 3.3, turn, 0.6, 0.45, 0.04)
    put(0xdfe7ea, back(0.38), floor + 3.3, turn, 0.5, 0.35, 0.04)
    solid(new THREE.TorusGeometry(0.24, 0.025, 8, 24).rotateX(Math.PI / 2), 0xe2572b, x, floor + 3.05, z)
  }

  // Munch, on the corner by the way through to the sports ground
  const munch = world.buildings.find(b => b.kind === 'kiosk'), [nw, , se, sw] = munch.p, front = edge(sw, nw), south = edge(se, sw)
  put(0x1c1d20, front.at(front.len / 2, -0.45), 1.75, front.turn, 3.8, 1.5, 1)
  put(WHITE, front.at(front.len / 2, 0.05), 0.95, front.turn, 4, 0.1, 0.5)
  for (let i = 0; i < 12; i++) put(i % 2 ? 0x4f7a5c : WHITE, front.at(0.35 + i * 0.42, 0.7), 2.95, front.turn, 0.42, 0.08, 1.6)
  text('MUNCH', front.at(front.len / 2, 0.06), 3.15, front.turn, { w: 1.8, h: 0.42, back: '#1c2a4a', font: '800 170px system-ui, sans-serif' })
  for (const y of [1.25, 2.55]) {
    put(0x1d3354, south.at(south.len - 2.6, -0.45), y, south.turn, 4, 1.15, 1.02)
    for (let i = 0; i < 4; i++) { put([0xd9a03a, 0xc4483a, 0x4a8fc0, 0xd8d8d0][(i + Math.round(y)) % 4], south.at(south.len - 4.1 + i, -0.45), y - 0.1, south.turn, 0.3, 0.55, 1.05); put(0xc58a66, south.at(south.len - 4.1 + i, -0.45), y + 0.28, south.turn, 0.18, 0.18, 1.05) }
  }
  text("SPORTS ACHIEVERS' WALL", south.at(south.len - 2.6, 0.08), 3.03, south.turn, { w: 3.6, h: 0.22, color: '#ffffff' })

  // The little cafe on the shady drive
  const [ka, kc] = L.CAFE
  box(0x5a3226, ka, kc, 0, 5, 2.7, 3)
  box(IRON, ka, kc - 0.4, 2.7, 5.8, 0.18, 4.4)
  box(YELLOW, ka - 1.9, kc, 0.1, 1, 2.4, 3.06)
  box(0x1c1d20, ka + 0.6, kc, 1, 2.6, 1.2, 3.06)
  text('CAFE', at(ka + 0.6, kc - 1.56), 2.45, NORTH, { w: 1.6, h: 0.4, color: '#f3d9a0' })

  // Black lamp posts along the paths
  for (const [a, c] of [[-85, 81], [-66, 81], [-47, 81], [-28, 81], [-74, 94.3], [-40, 95], [15, 84.2], [47, 8], [47, 22], [47, 36], [46.8, 63], [48.8, 80], [22, 29], [9, 24], [27, 48], [36.8, 66], [-90, 38], [-84, 30], [-108, 12]]) {
    pole(IRON, a, c, 0, 0.055, 3.9)
    pole(IRON, a, c, 3.85, 0.34, 0.07)
  }

  // Railings above the sports ground and down the stairs
  const { top, bottom, north } = L.STAIRS
  for (const w of L.HOLDING.filter(w => w.rail)) railing(IRON, w.from, w.to, 0.1, 0.1)
  railing(IRON, [top, north], [bottom, north], 0, L.DEEP)
  railing(IRON, [-5.4, north], [top, north], 0, 0)
  railing(IRON, [top, -11.3], [bottom, -11.3], 0, L.DEEP)
  box(IRON, 37.7, -10.95, -1.9, 45, 1.9, 0.7) // dark netting along the top of the red wall

  // The sports ground: line of posts by the parking, nets, goals and lines
  for (let c = -96; c < -18; c += 6) pole(0x1f4a35, 18, c, 0, 0.06, 5)
  box(0x1f4a35, 18, -58, 4.9, 0.05, 0.05, 78)
  box(0x8f8b80, 17.3, -58, 0, 0.5, 0.03, 78)
  const goal = (a, c, w, turn) => {
    const s = Math.sin(turn), k = Math.cos(turn), p = (u, v) => [a + k * u + s * v, c - s * u + k * v]
    for (const u of [-w / 2, w / 2]) { box(WHITE, ...p(u, 0), 0, 0.1, 2.1, 0.1, turn); box(WHITE, ...p(u, 1), 0, 0.06, 0.06, 2, turn) }
    box(WHITE, ...p(0, 0), 2.05, w, 0.1, 0.1, turn)
  }
  goal(58, -95, 5, Math.PI)
  goal(76, -18, 3.4, 0)
  goal(82, -18, 3.4, 0)
  for (const [a, c, w, d] of [[62, -24, 58, 0.1], [62, -92, 58, 0.1], [33, -58, 0.1, 68], [91, -58, 0.1, 68]]) box(0xe8dcc8, a, c, 0.02, w, 0.015, d)
  for (const [a, c] of [[25.5, -22], [25.5, -34]]) { // volleyball
    for (const o of [-4.6, 4.6]) { pole(0x2f62b5, a, c + o, 0, 0.07, 2.5); box(0x8f8b80, a, c + o, 0, 0.7, 0.06, 0.7) }
    for (const y of [1.45, 2.4]) box(WHITE, a, c, y, 0.04, 0.07, 9.2)
    for (let y = 1.6; y < 2.4; y += 0.2) box(0x55524c, a, c, y, 0.015, 0.015, 9.2)
    for (let o = -4.4; o < 4.5; o += 0.4) box(0x55524c, a, c + o, 1.5, 0.015, 0.9, 0.015)
  }

  // Red stands under a creeper on the east side, in front of the yellow wall
  const [ea, ec, ed] = [101.6, -45, 62]
  for (let i = 0; i < 3; i++) { box(0x8d3029, ea - 1.4 + i * 1.4, ec, 0, 1.4, 0.45 * (i + 1), ed); box(0xc9b9a4, ea - 1.5 + i * 1.4, ec, 0.45 * (i + 1), 1.1, 0.05, ed) }
  for (let c = -75; c <= -14; c += 6.1) {
    pole(0x2c5138, 99, c, 0, 0.08, 3.7)
    box(0x2c5138, 101.6, c, 3.65, 5.4, 0.07, 0.07)
    for (let i = 0; i < 3; i++) blob(LEAF, 99, c, 0.9 + i * 0.9, 0.28, 0.5)
  }
  box(0x2c5138, 99, -44.5, 3.65, 0.07, 0.07, 61)
  for (let i = 0; i < 90; i++) blob([LEAF, DEEP_GREEN, 0x6b9a3a][i % 3], 99.6 + (i % 5) * 1.1, -75 + i * 0.68, 3.85 + wobble(i) * 0.3, 1.1, 0.35)
  for (let i = 0; i < 8; i++) blob(0xc02f86, 103.4, -70 + i * 7, 4.2, 0.5, 0.4)

  // Yellow school buses, and cars
  for (const [a, c] of L.BUSES) {
    box(YELLOW, a, c, 0.45, 2.5, 1.2, 9.4)
    box(0x22282d, a, c, 1.6, 2.44, 0.9, 9.3)
    box(YELLOW, a, c, 2.45, 2.5, 0.45, 9.4)
    box(0x3d8a3a, a, c, 1.3, 2.53, 0.1, 9.42)
    for (const o of [-3.6, -2.2, -0.8, 0.6, 2, 3.4]) box(YELLOW, a, c + o, 1.6, 2.5, 0.9, 0.14)
    for (const o of [-3, 3]) for (const s of [-1.05, 1.05]) add(rounds, 0x1b1d20, { p: at(a + s, c + o), y: ground(at(a, c)) + 0.48, r: 0.48, h: 0.36, axle: true })
    text('NEW HORIZON', at(a + 1.29, c), ground(at(a, c)) + 0.95, TURN + Math.PI / 2, { w: 4, h: 0.45, color: '#22305f' })
  }
  const bodies = [WHITE, 0x7c1f2c, 0x2a2e33, 0xd8d8d6, 0xb8342c, 0x5c6a75]
  L.CARS.forEach(([a, c], i) => {
    const across = c > 0 ? Math.PI / 2 : 0, long = (w, d) => across ? [d, w] : [w, d]
    const part = (color, y, w, h, d) => { const [x, z] = long(w, d); box(color, a, c, y, x, h, z) }
    part(bodies[i % 6], 0.35, 1.75, 0.55, 3.9)
    part(0x26333d, 0.88, 1.55, 0.5, 2.2)
    part(bodies[i % 6], 1.36, 1.5, 0.08, 1.9)
    for (const o of [-1.2, 1.2]) for (const s of [-0.75, 0.75]) { const [x, z] = long(s, o); add(rounds, 0x1b1d20, { p: at(a + x, c + z), y: ground(at(a, c)) + 0.32, r: 0.32, h: 0.24, axle: true, across }) }
  })

  draw()
  for (const [color, list] of blobs) many(new THREE.IcosahedronGeometry(1, 1), color, list, (o, { p, y, r, tall }) => { o.position.set(p[0], y, p[1]); o.rotation.y = p[0] * 9; o.scale.set(r, tall, r) })
  for (const [color, list] of rounds) many(new THREE.CylinderGeometry(1, 1, 1, 12), color, list, (o, { p, y, r, h, axle, across = 0 }) => {
    o.position.set(p[0], y, p[1])
    o.rotation.set(0, axle ? TURN + across : 0, axle ? Math.PI / 2 : 0, 'YXZ')
    o.scale.set(r, h, r)
  })
}
