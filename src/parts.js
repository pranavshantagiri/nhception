// Shared pieces for detailed blocks. Every box goes into one list per colour, so a block costs few draw calls.
import { ROOMS } from './rooms.js'

export const WHITE = 0xf1efe9, GLASS = 0x5f7f93, DARK = 0x2b3238

export function parts(boxes) {
  const lists = new Map()
  // w, h and d are width, height and depth. turn is the way it faces, roll tips it sideways.
  const put = (color, [x, z], y, turn, w, h, d, roll = 0) => {
    if (!lists.has(color)) lists.set(color, [])
    lists.get(color).push({ x, y, z, turn, w, h, d, roll })
  }
  // The same, but on a wall: sunk half a metre in, so a camera pushed against the wall never sees its back.
  const fix = (color, [x, z], y, turn, w, h, d, roll) => put(color, [x - Math.sin(turn) * 0.5, z - Math.cos(turn) * 0.5], y, turn, w, h, d + 1, roll)
  // A low wall round the edge of the roof
  const parapet = ({ p, h }) => p.slice(1).forEach((q, i) => {
    const a = p[i]
    put(WHITE, [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], h + 0.4, Math.atan2(a[1] - q[1], q[0] - a[0]), Math.hypot(q[0] - a[0], q[1] - a[1]) + 0.3, 0.9, 0.3)
  })
  // Glass and bars are too thin for their shadows to be worth drawing
  const draw = () => { for (const [color, list] of lists) boxes(color, list, color !== GLASS && color !== DARK) }
  return { put, fix, parapet, draw }
}

// Measures along a straight wall from a to b, with the outside on the left. at(s, off) is s metres along and off metres out.
export function edge(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len
  return { len, turn: Math.atan2(uz, -ux), at: (s, off = 0) => [a[0] + ux * s + uz * off, a[1] + uz * s - ux * off] }
}

// Is there a way in to a room within `gap` metres? Ground-floor windows keep clear of those.
export const byDoor = ([x, z], gap) => ROOMS.some(r => Math.hypot(r.door[0] - x, r.door[1] - z) < gap)
