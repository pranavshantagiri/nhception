// Netaji Subhash Chandra Bose Block, modelled by eye from the two Wikimedia photos credited in the README.
// Seen in them: the west end, the inner side of the L and the south side. A guess: the north sides, most of the east side and the roof.
import { mat } from './models.js'
import { byDoor, DARK, edge, GLASS, parts, WHITE } from './parts.js'

const FLOOR = 3.5, FLOORS = 4, SHADE = 0x9a9d9c

export function bose(b, { walls, boxes, sign, scene }) {
  const { put, fix, parapet, draw } = parts(boxes)
  const side = i => edge(b.p[i], b.p[i + 1])
  const floors = Array.from({ length: FLOORS }, (_, f) => f * FLOOR)

  // A window with bars, and a slim vent above the ledge
  function pane({ at, turn }, s, y, vent = true) {
    if (y < FLOOR && byDoor(at(s), 3)) return
    fix(GLASS, at(s), y + 1.65, turn, 2.1, 1.35, 0.1)
    for (const o of [-1.05, -0.35, 0.35, 1.05]) fix(DARK, at(s + o), y + 1.65, turn, 0.08, 1.4, 0.2)
    for (const o of [-0.68, 0.3, 0.68]) fix(DARK, at(s), y + 1.65 + o, turn, 2.1, 0.07, 0.2)
    if (vent) fix(DARK, at(s), y + 3, turn, 2, 0.32, 0.1)
  }
  const pier = ({ at, turn }, s) => fix(WHITE, at(s), b.h / 2 + 0.4, turn, 0.8, b.h + 0.9, 0.7)

  // Plain stretch: windows under one long ledge
  function plain(e, from, to) {
    const n = Math.round((to - from) / 3.6), gap = (to - from) / n
    for (const y of floors) {
      fix(WHITE, e.at((from + to) / 2), y + 2.65, e.turn, to - from, 0.16, 1.2)
      for (let i = 0; i < n; i++) pane(e, from + gap * (i + 0.5), y)
    }
  }

  // Arched stretch: two windows under a ledge, with a shallow arch over them
  function arched(e, from, to) {
    const mid = (from + to) / 2, half = (to - from) / 2 - 0.4, n = 10
    for (const y of floors) {
      for (const o of [-half / 2, half / 2]) pane(e, mid + o, y, false)
      fix(WHITE, e.at(mid), y + 2.5, e.turn, half * 2, 0.14, 1)
      if (y === 0) continue // the arches start on the first floor
      const rise = k => 0.85 * (1 - k * k)
      for (let i = 0; i < n; i++) {
        const k0 = i / n * 2 - 1, k1 = (i + 1) / n * 2 - 1, h0 = rise(k0), h1 = rise(k1), w = half * 2 / n
        const s = mid + (k0 + k1) / 2 * half, h = (h0 + h1) / 2
        fix(SHADE, e.at(s), y + 2.55 + h / 2, e.turn, w, h, 0.12) // shaded wall under the arch
        fix(WHITE, e.at(s), y + 2.6 + h, e.turn, Math.hypot(w, h1 - h0) + 0.03, 0.2, 1.4, Math.atan2(h0 - h1, w))
      }
      for (const o of [-half / 2, half / 2]) fix(DARK, e.at(mid + o), y + 2.78, e.turn, 2, 0.28, 0.2)
    }
  }

  // Open stairwell with a rounded balcony on every floor
  function stairs(e, mid, w) {
    fix(DARK, e.at(mid), b.h / 2, e.turn, w, b.h - 0.6, 0.06)
    for (const y of floors.slice(1)) {
      for (let i = 0; i < 6; i++) {
        const a = (i + 0.5) / 6 * Math.PI, s = mid + Math.cos(a) * w / 2
        fix(WHITE, e.at(s, Math.sin(a) * 0.7), y + 0.45, e.turn, w / 6 + 0.35, 1.1, 0.2)
      }
      fix(SHADE, e.at(mid), y + 1.9, e.turn, w * 0.5, 0.12, 0.2) // handrail of the flight behind
    }
    fix(WHITE, e.at(mid), b.h, e.turn, w + 1, 1.8, 1.4)
  }

  const body = walls(b.p, b.h, mat(WHITE))
  const [west, north1, inner, north2, east, south] = [0, 1, 2, 3, 4, 5].map(side)
  const third = (west.len - 5) / 2
  arched(west, 0, third)
  stairs(west, west.len / 2, 4.4)
  arched(west, third + 5, west.len)
  for (const s of [0.4, third, third + 5, west.len - 0.4]) pier(west, s)
  plain(inner, 0.5, 11)
  arched(inner, 11, 19.4)
  arched(inner, 19.4, inner.len)
  for (const s of [11, 19.4, inner.len - 0.4]) pier(inner, s)
  plain(north1, 0.5, north1.len - 0.5)
  plain(north2, 0.5, north2.len - 0.5)
  plain(east, 0.5, east.len - 0.5)
  plain(south, 0.5, south.len - 0.5)
  for (const s of [8.5, 26, 43.5]) pier(south, s)

  // Name panel on the roof at the inner corner
  const [px, pz] = inner.at(3.6, 0.42), text = sign('NEW HORIZON\nCOLLEGE OF ENGINEERING', { w: 5.6, h: 1.8, color: '#7a2a22' })
  put(WHITE, inner.at(3.6, -0.6), b.h + 1.5, inner.turn, 6.4, 3, 2)
  text.position.set(px, b.h + 1.7, pz)
  text.rotation.y = inner.turn
  scene.add(text)

  parapet(b)
  put(WHITE, south.at(9, -5), b.h + 1.5, south.turn, 5, 3, 4) // stair room on the roof, with a wide lid
  put(SHADE, south.at(9, -5), b.h + 3.1, south.turn, 6.2, 0.2, 5.2)
  put(SHADE, west.at(5, -6), b.h + 1.1, west.turn, 4, 2.2, 3)
  draw()
  return body
}
