// The fronts of every block except Bose and Shivaji, modelled by eye from three campus tour videos.
// Seen in them: the sides facing the paths, the court and the sports ground. A guess: the backs, and the floor counts of the hostels behind the ground.
import * as THREE from 'three'
import { mat } from './models.js'
import { byDoor, DARK, edge, GLASS, parts, WHITE } from './parts.js'
import { DEEP, PIT } from './layout.js'

const FLOOR = 3.5, RED = 0x9d3a2c, MAROON = 0x7c2a22, NAVY = 0x22305f, GREY = 0x8d9298, PALE = 0xc9ced2
const BLUE = 0x3f74b8, SKY = 0x7fa9d8, SMOKE = 0x565c66, SLATE = 0x39414b, METAL = 0xb4bac0, BROWN = 0x6e5138

const corners = b => { const [nw, sw, se, ne] = b.p; return { north: edge(nw, ne), east: edge(ne, se), south: edge(se, sw), west: edge(sw, nw) } }

function kit(b, { walls, boxes, sign, scene }) {
  const { put, fix, parapet, draw } = parts(boxes)
  // Two panes in a dark frame, and a concrete lid if `hood`
  const window = (e, s, y, w = 1.6, h = 1.6, hood = false) => {
    if (y < 3 && byDoor(e.at(s), w / 2 + 1.6)) return
    fix(DARK, e.at(s), y, e.turn, w, h, 0.12)
    for (const o of [-w / 4, w / 4]) fix(GLASS, e.at(s + o), y, e.turn, w / 2 - 0.12, h - 0.16, 0.18)
    if (hood) fix(WHITE, e.at(s), y + h / 2 + 0.2, e.turn, w + 0.6, 0.3, 1.1)
  }
  const rows = (e, from, to, gap, floors, y0, opts = {}) => {
    const n = Math.max(1, Math.round((to - from) / gap))
    for (const f of floors) for (let i = 0; i < n; i++) window(e, from + (to - from) * (i + 0.5) / n, y0 + f * FLOOR, opts.w, opts.h, opts.hood)
  }
  const panel = (color, e, s, y, w, h, d = 0.2) => fix(color, e.at(s), y, e.turn, w, h, d)
  const text = (words, e, s, y, w, h, color = '#22305f', off = 0.2, back = null) => {
    const m = sign(words, { w, h, color, back }), [x, z] = e.at(s, off)
    m.position.set(x, y, z)
    m.rotation.y = e.turn
    scene.add(m)
  }
  // Steps up to a door: solid boxes, lowest furthest out
  const steps = (e, s, w, n, rise = 0.16, color = MAROON) => { for (let i = 0; i < n; i++) put(color, e.at(s, (n - i) * 0.14), rise * (i + 0.5), e.turn, w, rise * (i + 1), (n - i) * 0.28) }
  const body = (y = 0, wall = mat(WHITE)) => walls(b.p, b.h - y, wall, y)
  return { put, fix, parapet, draw, window, rows, panel, text, steps, body }
}

// Sardar Vallabhbhai Patel Block: open corridors round the court, with coloured metal screens hung over them.
function patel(b, ctx) {
  const k = kit(b, ctx), { p } = b, up = [1, 2, 3], low = PIT.depth
  const mesh = k.body(DEEP)
  const screens = [[SKY, 2, 3], [SMOKE, 1, 2], [BLUE, 1.6, 2.6], [SKY, 1, 2], [BLUE, 2, 3], [SMOKE, 1.4, 2.6], [SKY, 2, 2.9], [BLUE, 1, 2.2]]
  const court = (e, seed, from = 0.4, to = e.len - 0.4) => {
    const len = to - from, mid = (from + to) / 2
    k.panel(GREY, e, mid, 1.5, len, 4, 0.1) // tiled ground floor
    k.rows(e, from + 1, to - 1, 5, [0], 1.5, { w: 1.6, h: 1.1 })
    for (const f of up) {
      k.panel(SLATE, e, mid, f * FLOOR + 2.05, len, 1.7, 0.06) // the shaded corridor
      k.panel(PALE, e, mid, f * FLOOR + 0.35, len, 1.5, 0.9)
      k.panel(DARK, e, mid, f * FLOOR + 1.45, len, 0.06, 0.9)
      k.panel(DARK, e, mid, f * FLOOR + 1.28, len, 0.04, 0.9)
      for (let s = from + 1; s < to; s += 3.4) k.panel(BROWN, e, s, f * FLOOR + 1.9, 0.9, 1.6, 0.1)
      for (let s = from + 2.5; s < to; s += 3.4) k.panel(GLASS, e, s, f * FLOOR + 2.1, 1.4, 0.9, 0.12)
    }
    k.panel(PALE, e, mid, b.h + 0.1, len, 1.3, 0.9)
    const n = Math.round(len / 5)
    for (let i = 0; i < n; i++) {
      const [color, from2, to2] = screens[(i + seed) % screens.length], s = from + len * (i + 0.5) / n
      k.panel(color, e, s, (from2 + to2) / 2 * FLOOR + 0.9, 1.9, (to2 - from2) * FLOOR + 1.6, 1.3)
      for (const o of [-0.6, 0.6]) k.panel(BLUE, e, s + o, b.h / 2 + 2, 0.07, b.h - 4, 1.2)
    }
  }
  const north = edge(p[2], p[1]), east = edge(p[3], p[2]), south = edge(p[4], p[3])
  court(north, 0)
  court(east, 3)
  court(south, 5)
  k.text('SARDAR VALLABHBHAI PATEL BLOCK', east, east.len / 2, b.h + 1.3, 15, 1, '#22305f', 0.5)
  k.panel(0x1f5a45, north, 12, 2.7, 7, 0.7, 0.3)
  k.text('CENTRE OF EXCELLENCE', north, 12, 2.7, 6.4, 0.6, '#ffffff', 0.32)
  // The round stairs in the corner of the court
  const c = south.at(27, 2.4)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, b.h, 10), mat(PALE))
  post.position.set(c[0], b.h / 2 + low, c[1])
  ctx.scene.add(post)
  for (const f of up) {
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1, 18), mat(PALE))
    deck.position.set(c[0], f * FLOOR + 0.2, c[1])
    deck.castShadow = true
    ctx.scene.add(deck)
  }
  for (let i = 0; i < 48; i++) {
    const a = i / 16 * Math.PI * 2
    k.put(SLATE, [c[0] + Math.sin(a) * 1.1, c[1] + Math.cos(a) * 1.1], low + 0.2 + i * 0.22, a, 0.5, 0.1, 1.5)
  }
  // The end wall by the lawn: a big dark board over the open canteen
  const board = edge(p[5], p[4]), mid = board.len / 2
  k.panel(DARK, board, mid, 1.6, board.len - 1, 3.2, 0.06)
  k.panel(SLATE, board, mid, 9.2, board.len - 0.2, 10.6, 0.6)
  for (const [s, color] of [[1, BLUE], [mid - 2.4, 0xe0876f], [mid + 2.4, 0x59b3c4], [board.len - 1, BLUE]]) k.panel(color, board, s, 1.7, 0.7, 3.4, 0.7)
  for (const s of [3, mid, board.len - 3]) k.panel(BROWN, board, s, 0.9, 2.6, 0.12, 0.6)
  for (const [y, words] of [[13.6, 'INTERNATIONAL COLLABORATION'], [11.2, 'INDUSTRY SPONSORED LABS'], [8, 'INDUSTRY COLLABORATION']]) {
    k.panel(WHITE, board, mid, y, 10.6, 0.7, 0.68)
    k.text(words, board, mid, y, 9.6, 0.6, '#b3261e', 0.36)
  }
  for (const y of [12.4, 10, 9, 6.8, 5.7, 4.7]) for (let i = 0; i < 5; i++) k.panel(WHITE, board, mid + (i - 2) * 2.3, y, 1.7, 0.7, 0.66) // blank plates: no company logos
  // The canteen side of the south wing, under the umbrellas
  const lane = edge(p[6], p[5])
  k.rows(lane, 1, lane.len - 1, 4.4, up, 1.8)
  k.panel(DARK, lane, lane.len - 9, 1.5, 16, 3, 0.06)
  for (let i = 0; i < 5; i++) k.panel(i % 2 ? 0x59b3c4 : 0xe0876f, lane, lane.len - 1 - i * 4, 1.6, 0.6, 3.2, 0.6)
  // The north wing's end, and its long wall over the sports ground, one floor deeper than the court
  k.rows(edge(p[1], p[0]), 1, 7, 3, up, 1.8)
  const field = edge(p[0], p[7])
  for (let f = 0; f < 5; f++) for (let s = 3; s < field.len - 1; s += 4.4) k.window(field, s, DEEP + 1.9 + f * FLOOR, 1.7, 1.5)
  for (let i = 0; i < 9; i++) k.panel([PALE, SKY, METAL][i % 3], field, 5 + i * 5.2, 3 + (i * 5 % 4) * 2.6, 2, 5, 1.2)
  for (const s of [14, 34]) k.panel(BLUE, field, s, DEEP + 1.15, 1.3, 2.3, 0.3)
  k.panel(NAVY, field, 24, DEEP + 3.4, 9, 0.8, 0.3)
  k.text('NEW HORIZON FITNESS CENTER', field, 24, DEEP + 3.4, 8.6, 0.7, '#ffffff', 0.32)
  k.rows(edge(p[7], p[6]), 1, 62, 5, [0, ...up], 1.8)
  k.parapet(b)
  k.draw()
  return mesh
}

// Amar Jawan Block: the library, the auditorium and the indoor court on top.
function jawan(b, ctx) {
  const k = kit(b, ctx), { north, east, west, south } = corners(b), mid = north.len / 2 - 0.5, wide = 15
  const mesh = k.body()
  // White wings with a jutting upper floor and red stripes under it
  for (const [from, to] of [[0.3, mid - wide / 2], [mid + wide / 2, north.len - 0.3]]) {
    const m = (from + to) / 2, w = to - from
    k.panel(WHITE, north, m, 11.4, w, 3.8, 2.6)
    for (const y of [8.4, 8.9, 9.4]) k.panel(0xb8443f, north, m, y, w, 0.14, 0.9 + (y - 8.4) * 1.4)
    for (let s = from + 1.4; s < to; s += 2.8) { k.window(north, s, 1.9, 1.2, 1.7); k.window(north, s, 5.9, 1, 2) }
    for (let s = from + 1.6; s < to; s += 3.4) k.panel(DARK, north, s, 11.5, 0.8, 1.4, 2.7)
    k.panel(METAL, north, m, 15.6, w, 4.6, 2.5)
  }
  for (let s = 1; s < north.len; s += 3.6) k.panel(GREY, north, s, 15.6, 0.12, 4.6, 2.65)
  // The middle: red stone library door, a curve of blue glass, the name, then the mural
  k.panel(RED, north, mid, 1.9, wide, 3.8, 0.5)
  for (const y of [0.9, 1.7, 2.5, 3.3]) k.panel(MAROON, north, mid, y, wide, 0.08, 0.56)
  for (const s of [-5.8, -3.6, 3.6, 5.8]) k.window(north, mid + s, 1.9, 1.5, 1.7)
  k.panel(GLASS, north, mid, 1.6, 3.4, 3, 0.56)
  k.steps(north, mid, 6, 3)
  k.text('LIBRARY AND INFORMATION CENTRE', north, mid, 3.45, 8, 0.5, '#f3d9a0', 0.32)
  for (let i = -4; i <= 4; i++) { // each slice sticks out a little more towards the middle
    const out = 2.8 - (i / 4) ** 2 * 1.4
    k.panel(0x4fa3b5, north, mid + i * wide / 9, 5.9, wide / 9 + 0.02, 3.4, out)
    k.panel(PALE, north, mid + i * wide / 9, 8.5, wide / 9 + 0.02, 1.8, out + 0.5)
    k.panel(PALE, north, mid + i * wide / 9, 4.1, wide / 9 + 0.02, 0.4, out + 0.5)
    k.panel(DARK, north, mid + (i + 0.5) * wide / 9, 5.9, 0.07, 3.4, out + 0.08)
  }
  k.text('AMAR JAWAN BLOCK   अमर जवान खंड', north, mid, 8.5, 11.6, 1.1, '#22305f', 1.72)
  const art = [0xe0a92e, 0x4c9a55, 0x2f5fa8, 0xc23b34, 0x57a05a, 0x2d4f8f, 0xd04538, 0x3f8f57]
  art.forEach((color, i) => k.panel(color, north, mid + (i - 3.5) * wide / 8, 11.8, wide / 8, 4, 2.9))
  for (let i = 0; i < 24; i++) k.panel(0xe8a83a, north, mid - 5.4 + i * 0.5, 11.6 + Math.sin(i / 3.4) * 0.8, 0.56, 0.9, 3) // the yellow ribbon through the mural
  for (let i = 0; i < 9; i++) k.panel(i % 2 ? DARK : WHITE, north, mid - 2.6 + i * 0.3, 10.5 + i * 0.05, 0.28, 1, 3.05)
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat(0xb5542f)), [bx, bz] = north.at(mid - 6.2, 1.3)
  ball.position.set(bx, 12, bz)
  ctx.scene.add(ball)
  // The auditorium's shutter at the east end, and the health centre at the other
  const door = north.len - 3.2
  k.panel(0x9aa0a4, north, door, 1.8, 4.4, 3.6, 0.3)
  for (let y = 2.3; y < 3.6; y += 0.22) k.panel(SMOKE, north, door, y, 4, 0.06, 0.36)
  k.text('✚', north, 2.2, 3.7, 0.9, 0.9, '#c8261e', 0.16)
  for (const e of [east, west, south]) { k.rows(e, 1, e.len - 1, 4.5, [0, 1, 2], 2); k.panel(METAL, e, e.len / 2, 15.6, e.len, 4.6, 0.4) }
  k.parapet(b)
  k.draw()
  return mesh
}

// The white hostels: windows under concrete lids, with deep slots between them.
function hostel(b, ctx, front) {
  const k = kit(b, ctx), sides = corners(b), floors = Array.from({ length: Math.round(b.h / FLOOR) }, (_, i) => i)
  const mesh = k.body()
  for (const e of Object.values(sides)) {
    k.rows(e, 0.6, e.len - 0.6, 5, floors, 2.1, { hood: true })
    for (let s = 5.6; s < e.len - 3; s += 10) k.panel(0xbdb9ae, e, s, b.h / 2, 0.8, b.h - 1, 0.04)
  }
  front(k, sides)
  k.parapet(b)
  k.draw()
  return mesh
}
const door = (k, e, s, y, w = 1.6) => { k.panel(DARK, e, s, y + 1.3, w, 2.6, 0.38); for (const o of [-1.9, 1.9]) k.panel(GLASS, e, s + o, y + 1.4, 1.2, 1.8, 0.38) }

const visvesvaraya = (b, ctx) => hostel(b, ctx, (k, { north }) => {
  // Tango Cafeteria in the west end, behind roller shutters
  k.panel(WHITE, north, 6.3, 2.4, 11.4, 4.8, 0.36)
  k.panel(0x8f8d88, north, 6.3, 1.9, 10.4, 3.8, 0.5)
  for (const s of [3.7, 8.9]) k.panel(0x20262b, north, s, 1.7, 4.4, 3.2, 0.62)
  k.text('TANGO\nCAFETERIA', north, 6.3, 4.28, 4.4, 0.85, '#1c1d20', 0.3)
  k.steps(north, 24, 6.4, 5, 0.17, 0x4a4d50)
  k.panel(WHITE, north, 24, 2.2, 7.4, 4, 0.3)
  door(k, north, 24, 0.85)
  k.panel(WHITE, north, 24, 3.9, 8, 1, 2.4)
  k.text('SIR M VISVESVARAYA BLOCK', north, 24, 3.9, 7.4, 0.7, '#22305f', 1.24)
})

const bhagat = (b, ctx) => hostel(b, ctx, (k, { west }) => {
  // The painted panel down the middle: a road running up to a red car
  const s = west.len / 2, top = b.h + 2.4
  k.panel(0x1f4f4a, west, s, top / 2, 4.4, top, 1)
  k.panel(0x4e9a86, west, s, top - 3, 4.4, 6, 1.02)
  for (let i = 0; i < 12; i++) k.panel(0x3a3f45, west, s + Math.sin(i / 3) * 0.7, 0.55 + i, 2.6 - i * 0.12, 1.12, 1.08)
  for (let i = 0; i < 9; i++) k.panel(WHITE, west, s + Math.sin((i + 1) / 3) * 0.7, 2 + i, 0.16, 0.55, 1.14)
  for (let i = -3; i <= 3; i++) k.panel(WHITE, west, s + i * 0.4, 0.5, 0.2, 0.9, 1.16)
  k.panel(0xc42b36, west, s + 0.2, 12.6, 2.9, 0.9, 1.4)
  k.panel(0xc42b36, west, s + 0.1, 13.3, 1.7, 0.8, 1.4)
  k.panel(GLASS, west, s + 0.1, 13.35, 1.3, 0.5, 1.5)
  for (const o of [-0.8, 1.1]) k.panel(DARK, west, s + o, 12.1, 0.6, 0.6, 1.5)
  k.panel(DARK, west, s - 3.2, 1.3, 1.6, 2.6, 0.3) // the way in, beside it
  k.text('BHAGAT SINGH BLOCK', west, s - 3.2, 3.05, 2.2, 0.4, '#ffffff', 0.62, '#22305f')
  // The placement board
  k.panel(NAVY, west, 3, 3.4, 5, 4, 0.9)
  for (let y = 0; y < 6; y++) for (let i = 0; i < 6; i++) k.panel(WHITE, west, 3 + (i - 2.5) * 0.8, 1.8 + y * 0.52, 0.68, 0.4, 0.98)
})

const vivekananda = (b, ctx) => hostel(b, ctx, (k, { north }) => {
  const s = 30.5
  k.steps(north, s, 7, 7, 0.16)
  k.panel(WHITE, north, s, 2.6, 7, 3.4, 0.3)
  door(k, north, s, 1.1)
  k.panel(WHITE, north, s, 3.95, 8, 0.24, 1.6)
  k.text('SWAMI VIVEKANANDA BLOCK', north, s, 4.42, 7, 0.6, '#22305f', 0.2)
  k.text('DINING HALL', north, 24.2, 3.75, 2.6, 0.45, '#ffffff', 0.3, '#22305f')
})

// Amar Hemu Kalani Block: grey stone corners, a white middle and a red ground floor up a few steps.
function hemu(b, ctx) {
  const k = kit(b, ctx), { north, east, south, west } = corners(b), mid = north.len / 2, up = [1, 2, 3]
  const mesh = k.body(0, mat(0xa9b0b8))
  k.panel(WHITE, north, mid, 7.6, 14, 7.4, 0.8)
  k.panel(RED, north, mid, 1.9, 14, 3.8, 0.4)
  for (const s of [1.8, north.len - 1.8]) k.panel(0xb9b3a6, north, s, 5, 3.4, 10, 0.3)
  k.steps(north, mid, 8, 5, 0.17, 0x8d8579)
  k.panel(GLASS, north, mid, 2.3, 3.4, 2.9, 0.5)
  for (const o of [-4.6, 4.6]) k.window(north, mid + o, 2.2, 1.8, 1.9)
  k.panel(WHITE, north, mid, 4.3, 14, 1.1, 2.4)
  k.text('AMAR HEMU KALANI BLOCK', north, mid, 4.3, 9.6, 0.85, '#22305f', 1.24)
  for (const o of [-3.8, 3.8]) for (const y of [1.2, 1.5, 1.8]) k.panel(METAL, north, mid + o, y, 0.06, 0.06, 2.2)
  for (const f of up) for (let i = -2; i <= 2; i++) k.window(north, mid + i * 2.7, f * FLOOR + 2.4, 1.7, 1.6)
  for (const e of [east, south, west]) k.rows(e, 0.8, e.len - 0.8, 3.6, [0, ...up], 2, { w: 2 })
  for (const s of [3.2, north.len - 3.2]) k.rows(north, s - 1.4, s - 1.2, 1, [0, ...up], 2, { w: 1.3 })
  k.panel(WHITE, west, 5, 3.4, 6, 1.5, 0.5)
  k.text('NEW HORIZON\nCOLLEGE', west, 5, 3.4, 4.4, 1.3, '#22305f', 0.28)
  k.parapet(b)
  k.draw()
  return mesh
}

// The two blocks behind the sports ground. Only their upper walls show in the videos.
function behind(b, ctx) {
  const k = kit(b, ctx), n = b.p.length - 1
  const mesh = k.body(DEEP)
  for (let i = 0; i < n; i++) { // the outline of one runs the other way round, so look for the outside
    const e = edge(b.p[i], b.p[i + 1]), c = [0, 1].map(j => b.p.slice(0, n).reduce((s, q) => s + q[j], 0) / n), out = e.at(e.len / 2, 1), into = e.at(e.len / 2, -1)
    const far = q => Math.hypot(q[0] - c[0], q[1] - c[1]), f = far(out) > far(into) ? e : edge(b.p[i + 1], b.p[i])
    for (let y = DEEP + 2; y < b.h - 1; y += FLOOR) for (let s = 2; s < f.len - 1; s += 4) k.window(f, s, y, 1.3, 1.4)
  }
  k.parapet(b)
  k.draw()
  return mesh
}

export const BLOCKS = {
  672510453: patel, 672517239: jawan, 672517539: visvesvaraya, 672517660: bhagat, 672510640: vivekananda, 672510665: hemu, 1070107458: behind, 1070107459: behind,
}
