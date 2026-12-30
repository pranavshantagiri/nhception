// Chhatrapati Shivaji Block, modelled by eye from the two Wikimedia photos credited in the README and three campus tour videos.
// Seen in them: the end towers, the front (north) side and the lower floors of the back. A guess: the roof and the exact place of the front portal.
import { block, nearest } from './collide.js'
import { mat } from './models.js'
import { TERRACE } from './layout.js'
import { byDoor, DARK, edge, GLASS, parts, WHITE } from './parts.js'

const GREY = 0x7d8186, STONE = 0x3a3c40, WOOD = 0x90704c, YELLOW = 0xe0a528
const FLOOR = 3.5

// Which corners of the outline are each tower, and the way its metal shell faces.
const TOWERS = [{ from: 0, to: 10, out: [-0.97, 0.22], brickBase: true }, { from: 19, to: 30, out: [0.97, -0.22] }]
// Straight stretches of wall. `slots` marks the white end with tall thin windows.
const FRONT = [
  { a: [-55.27, 77.94], b: [-0.57, 64.6], portal: true },
  { a: [-75.5, 82.88], b: [-57.1, 78.57], slots: true },
]
const BACK = [
  { a: [-50.74, 95.38], b: [-72.96, 100.31] },
  { a: [-19.19, 84.77], b: [-51.51, 91.94] },
  { a: [1.5, 82.37], b: [-17.69, 87.26] },
]

export function shivaji(b, { walls, face, boxes, sign, scene }) {
  const { put, fix, parapet, draw } = parts(boxes)

  // A window in a flat wall: a glass pane, a frame that sticks out round it, and bars.
  function window(at, y, turn, w, h, bars, frame = 0.22) {
    fix(GLASS, at, y, turn, w, h, 0.1)
    for (const s of [-1, 1]) {
      const side = [at[0] + Math.cos(turn) * s * w / 2, at[1] - Math.sin(turn) * s * w / 2]
      fix(WHITE, side, y, turn, frame, h + frame, 0.7)
      fix(WHITE, at, y + s * h / 2, turn, w + frame, frame, 0.7)
    }
    for (let i = 1; i < bars; i++) {
      const o = w * (i / bars - 0.5)
      fix(DARK, [at[0] + Math.cos(turn) * o, at[1] - Math.sin(turn) * o], y, turn, 0.08, h, 0.2)
    }
    fix(DARK, at, y + h * 0.18, turn, w, 0.07, 0.2)
  }

  function side({ a, b: e, portal, slots }) {
    const { len, turn, at } = edge(a, e)
    const from = slots ? 6 : portal ? 14 : 0
    const n = Math.max(1, Math.round((len - from) / 7)), bay = (len - from) / n
    fix(GREY, at((from + len) / 2, 0.1), 12.6, turn, len - from - 1.2, 10, 0.4)
    fix(WOOD, at((from + len) / 2), 3.75, turn, len - from, 7.5, 0.3)
    for (let y = 0.5; y < 7.5; y += 0.5) fix(0x775b3b, at((from + len) / 2), y, turn, len - from, 0.04, 0.32)
    for (let i = 0; i < n; i++) {
      const mid = at(from + bay * (i + 0.5), 0.3)
      const door = byDoor(mid, bay / 2 + 2) // leave room for a way in
      for (let f = 2; f < 6; f++) window(mid, f * FLOOR + 2, turn, bay * 0.7, 1.6, 4)
      if (!door) for (const o of [-1.5, -0.5, 0.5, 1.5]) window(at(from + bay * (i + 0.5) + o * bay * 0.2, 0.1), 4.7, turn, bay * 0.12, 4, 1, 0.16) // tall slim windows
      for (const o of [0.08, 0.92]) fix(YELLOW, at(from + bay * (i + o), 0.3), 7.3, turn, 0.18, 0.5, 1)
    }
    if (slots) for (const s of [1.4, 3, 4.6]) window(at(s, 0.1), 11, turn, 0.6, 15, 1, 0.12)
    if (portal) {
      fix(WOOD, at(1.6, 0.2), 11, turn, 3, 22, 0.8)
      for (let f = 1; f < 6; f++) window(at(1.6, 0.6), f * FLOOR + 2, turn, 1.4, 1.5, 1)
      // White frame with a tall window inside it. Thin, because you can walk right up to it
      fix(GLASS, at(8.6), 10, turn, 7, 19, 0.15)
      for (let y = 2; y < 19; y += 2.1) fix(DARK, at(8.6), y, turn, 7, 0.1, 0.25)
      for (const s of [6.3, 8.6, 10.9]) fix(DARK, at(s), 10, turn, 0.1, 19, 0.25)
      for (const [s, lean] of [[4.6, 0.06], [12.6, -0.06]]) fix(WHITE, at(s, 0.3), 11, turn, 1.3, 22, 1, lean) // they lean apart
      fix(WHITE, at(8.6, 1.3), 20.6, turn, 9.3, 3, 2.4)
      const up = TERRACE.height
      fix(DARK, at(8.6), up + 1.5, turn, 7, 3, 0.3)
      for (const s of [5.9, 11.3]) fix(WHITE, at(s), up + 1.5, turn, 0.6, 3, 0.6)
      fix(STONE, at(8.6), up + 1.5, turn, 3.6, 3, 0.5)
      fix(GLASS, at(8.6), up + 1.25, turn, 2.6, 2.5, 0.56)
      for (let i = -3; i <= 3; i++) { // a curved dark band over the door
        fix(STONE, at(8.6 + i), 6.4, turn, 1.02, 3, 3 - i * i * 0.2)
        fix(GREY, at(8.6 + i), 6.4, turn, 1.02, 0.05, 3.04 - i * i * 0.2)
      }
      const name = sign('CHHATRAPATI\nSHIVAJI BLOCK', { w: 7, h: 1.9, color: '#a8281e' }), [x, z] = at(8.6, 2.56)
      name.position.set(x, 20.6, z)
      name.rotation.y = turn
      scene.add(name)
    }
  }

  function tower({ from, to, out, brickBase }) {
    const foot = b.p.slice(from, to), { box } = block(foot)
    const c = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], facing = Math.atan2(out[1], out[0])
    const spot = (t, r) => [c[0] + Math.cos(facing + t) * r, c[1] + Math.sin(facing + t) * r]
    const turnAt = t => Math.atan2(Math.cos(facing + t), Math.sin(facing + t))
    // A solid slice of the round tower. t is the angle from the middle of the shell, towards the windows.
    const slice = (t0, t1, r, y, h, wall, roof) => {
      const n = Math.ceil((t1 - t0) / 0.1), rim = Array.from({ length: n + 1 }, (_, i) => spot(t0 + (t1 - t0) * i / n, r))
      return walls(t1 - t0 > 6 ? rim.slice(0, -1) : [...rim, c], h, wall, y, roof)
    }
    // A window bent round the tower, as short flat ones side by side
    const bent = (t0, t1, r, y, h, n) => {
      const step = (t1 - t0) / n, w = 2 * r * Math.tan(step / 2)
      for (let i = 0; i < n; i++) {
        const t = t0 + step * (i + 0.5), turn = turnAt(t)
        fix(GLASS, spot(t, r), y, turn, w, h, 0.1)
        for (const s of [-1, 1]) fix(WHITE, spot(t, r), y + s * h / 2, turn, w + 0.1, 0.25, 0.7)
        if (i) fix(DARK, spot(t0 + step * i, r), y, turnAt(t0 + step * i), 0.08, h, 0.25)
        fix(DARK, spot(t, r), y + h * 0.18, turn, w, 0.07, 0.2)
      }
      for (const t of [t0, t1]) fix(WHITE, spot(t, r), y, turnAt(t), 0.25, h + 0.25, 0.7)
    }
    const white = mat(WHITE), brick = face.brick(0xffffff), shell = face.plain(0xffffff)
    shell.color.setScalar(1.8) // bright silver, measured from the second README photo

    // The ground floor follows the real outline, because that is where you bump into it
    const [mx, mz] = c
    walls(foot.map(([x, z]) => [mx + (x - mx) * 1.02, mz + (z - mz) * 1.02]), FLOOR, brickBase ? brick : white)
    slice(0, Math.PI * 2, 11.3, FLOOR, 18, brick)
    slice(-0.95, 0.75, 12.8, 8.5, 15.5, shell)
    slice(-0.98, 0.78, 13.1, 24, 0.5, white)
    slice(0.75, 0.86, 11.8, 4, 20, mat(GLASS)) // glass strip, then brick strip
    for (let y = 5.5; y < 24; y += 1.5) fix(DARK, spot(0.805, 11.8), y, turnAt(0.805), 1.3, 0.1, 0.2)
    slice(0.86, 1.1, 11.6, FLOOR, 20, brick)
    slice(1.1, 2.4, 12.3, 7.5, 10, face.plain(0xc4c8cc))
    slice(1.1, 2.4, 12.4, 17.5, 5, white)
    slice(2.4, 3.2, 12, 7.5, 14.5, white)
    slice(-1.7, -0.95, 12, 7.5, 14.5, white)
    for (const y of [9.6, 12.8, 16, 19.6]) {
      bent(1.45, 2.15, 12.35, y, 1.7, 7)
      window(spot(1.26, 12.35), y, turnAt(1.26), 1.8, 1.7, 1, 0.3)
    }
    for (const t of [2.55, 2.7]) window(spot(t, 11.95), 14.5, turnAt(t), 0.6, 11, 1, 0.12)
    bent(-0.5, 0.45, 11.45, 6, 4.4, 7) // glass bay tucked under the shell
    const wall = nearest(spot(0, 14), foot), step = [wall.x, wall.z] // on the real outline
    fix(STONE, step, 1.6, turnAt(0), 3.4, 3.2, 1)
    fix(brickBase ? WHITE : DARK, step, 1.3, turnAt(0), 1.9, 2.6, 1.1)
    if (brickBase) { // the aerial on the roof
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) put(DARK, [c[0] + dx, c[1] + dz], 25, 0, 0.1, 7, 0.1)
      for (let y = 22.5; y < 29; y += 1) put(DARK, c, y, 0, 1.1, 0.07, 1.1)
    }
  }

  const body = walls(b.p, b.h, mat(WHITE))
  for (const s of [...FRONT, ...BACK]) side(s)
  for (const t of TOWERS) tower(t)
  parapet(b)
  for (const [x, z] of [[-62, 88], [-30, 80]]) {
    put(WHITE, [x, z], b.h + 1.5, 0.22, 6, 3, 4.5)
    for (const o of [5, 7.2]) put(DARK, [x + o, z - o * 0.22], b.h + 1, 0.22, 1.6, 2, 1.6)
  }
  draw()
  return body
}
