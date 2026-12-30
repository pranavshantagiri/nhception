// The lie of the land: how high the ground is, where the paths go, and everything outdoors you can bump into.
// Read by eye from three campus tour videos, laid over the OpenStreetMap outlines. No drawing code here, so check.mjs can use it.
//
// The blocks all sit about 14 degrees off the map, so places here are [a, c]: metres along the blocks (east) and across them (south).
import { inside } from './collide.js'

const E = 0.9703, S = 0.242
export const TURN = Math.atan2(S, E) // the turn that lines a box up with the blocks, facing south
export const at = (a, c) => [a * E + c * S, c * E - a * S]
export const local = ([x, z]) => [x * E - z * S, x * S + z * E]
const clamp = v => Math.max(0, Math.min(1, v))

// The sports ground and bus parking are one storey down, behind a stone wall. The north road climbs back up to the ring road.
export const DEEP = -4
export const LOW = [
  [-7.59, -9.44], at(60.4, -11), at(60.9, -1), [108.4, -25], [120.15, -29.62], [106.88, -118.88], [86.4, -113.9], [68.5, -112.47],
  [-27.56, -105], [-49.23, -147.93], [-52.7, -144.6], [-56.8, -140.7], [-39, -96], [-38.6, -65.1], [-25.3, -66],
]
export const NORTH_ROAD = { from: [-30.4, -97.7], to: [-52.14, -143.76] }
export const STAIRS = { top: 1, bottom: 13, north: -16, south: -11 } // along the wall, up to the corner of Bose Block

// The walkway in front of Shivaji Block, with a ramp at each end, and the wide steps up to it from the red gateway.
export const TERRACE = { north: 57.6, south: 64, height: 1.8, ramps: [[-12, -34], [-97, -84]] }
export const STEPS = { bottom: -72, top: -65, end: -58, north: 44, south: 52 }
export const PIT = { edge: 60.8, floor: 62, east: 100, north: 5, south: 44, depth: -0.5 } // the basketball court
export const MOUNDS = [{ a: 17, c: 57, r: 9, h: 0.9 }, { a: 43, c: 69, r: 6.5, h: 0.8 }]

const terrace = a => TERRACE.height * Math.min(...TERRACE.ramps.map(([low, high]) => clamp((a - low) / (high - low))))

// The low ground, not counting the stairs: flat, then up the north road
export function lowland([x, z]) {
  const { from, to } = NORTH_ROAD, dx = to[0] - from[0], dz = to[1] - from[1]
  return DEEP * (1 - clamp(((x - from[0]) * dx + (z - from[1]) * dz) / (dx * dx + dz * dz)))
}

export function ground(p) {
  const [a, c] = local(p)
  if (inside(p, LOW)) {
    if (c > STAIRS.north && a < STAIRS.bottom) return DEEP * clamp((a - STAIRS.top) / (STAIRS.bottom - STAIRS.top))
    return lowland(p)
  }
  if (c > TERRACE.north && c < TERRACE.south && a < 0 && a > -100) return terrace(a)
  if (a > STEPS.bottom && a < STEPS.end && c > STEPS.north && c <= TERRACE.north) return TERRACE.height * clamp((a - STEPS.bottom) / (STEPS.top - STEPS.bottom))
  if (a > PIT.edge && a < PIT.east && c > PIT.north && c < PIT.south) return PIT.depth * clamp((a - PIT.edge) / (PIT.floor - PIT.edge))
  for (const m of MOUNDS) {
    const d = Math.hypot(a - m.a, c - m.c) / m.r
    if (d < 1) return m.h * (1 - d * d) ** 2
  }
  return 0
}

// Walls that hold the ground up. Each runs from one [a, c] to another, and stands `above` the higher side.
const STONE = 0xb3a78f, RED = 0x9c3b34, CREAM = 0xe6e0d4, YELLOW = 0xd9b04a, BLOCKWORK = 0xb39a7c
const boundary = (from, to, extra) => ({ from: local(from), to: local(to), above: 2, colour: BLOCKWORK, ...extra })
export const HOLDING = [
  { from: [1, -11], to: [15, -11], above: 0.1, colour: STONE, rail: true },
  { from: [15, -11], to: [60.4, -11], above: 0.1, colour: RED, rail: true },
  { from: [60.4, -11], to: [60.8, -2.9], above: 1, colour: CREAM },
  { from: [111.6, 0], to: local([120.15, -29.62]), above: 1, colour: CREAM },
  { from: [104.4, -78], to: [104.4, -3], above: 3.8, colour: YELLOW },
  { from: [-97, 57.6], to: [-72, 57.6], above: 0.75, colour: CREAM, cap: true },
  { from: [-58, 57.6], to: [-13, 57.6], above: 0.75, colour: CREAM, cap: true },
  { from: [-58, 55.2], to: [-58, 57.6], above: 0.75, colour: CREAM, cap: true },
  { from: [-72, 44], to: [-58, 44], above: 0.75, colour: CREAM, cap: true },
  // Round the bottom of the sports ground, and the road side by the two gates, where the map leaves gaps
  boundary([-7.4, -8.9], [-25.3, -66]), boundary([-25.3, -66], [-38.6, -65.1]), boundary([-38.6, -65.1], [-39, -96]), boundary([-39, -96], [-55.2, -136.8]),
  boundary([-28.6, -107], [-27.56, -105]), boundary([-46.2, -141.9], [-28.6, -107]), boundary([-27.56, -105], [68.5, -112.47]),
  boundary([68.5, -112.47], [86.4, -113.9]), boundary([86.4, -113.9], [106.88, -118.88]), boundary([106.88, -118.88], [120.15, -29.62]),
  boundary([-123.01, 63.2], [-123.01, 77.65], { colour: CREAM }), boundary([-123.01, 77.65], [-102.2, 115.5], { colour: CREAM }),
]

// Paving, as [a, c] outlines. Later ones lie on top of earlier ones.
const GREY = 0xc9c2b4, SLATE = 0xaeb0ac, ROSE = 0xc9927c, CLAY = 0xc8713f
const path = (colour, w, ...points) => points.slice(1).map(([a1, c1], i) => {
  const [a0, c0] = points[i], len = Math.hypot(a1 - a0, c1 - c0), x = (c1 - c0) / len * w / 2, y = (a1 - a0) / len * w / 2, ea = (a1 - a0) / len * w * 0.2, ec = (c1 - c0) / len * w * 0.2
  return { colour, p: [[a0 - ea - x, c0 - ec + y], [a1 + ea - x, c1 + ec + y], [a1 + ea + x, c1 + ec - y], [a0 - ea + x, c0 - ec - y]] }
})
const area = (colour, a0, c0, a1, c1) => ({ colour, p: [[a0, c0], [a1, c0], [a1, c1], [a0, c1]] })
export const PAVING = [
  // The west side: main gate, the drive past the bank to Bose Block, and the drive round Shivaji's west tower
  { colour: GREY, p: [[-133, 21], [-126.5, 15], [-125, 3], [-112, 1.5], [-112, 38], [-134.5, 34]] },
  ...path(GREY, 7, [-122, 5.5], [-100, 2.8], [-3, -5.3], [2, -6.6]),
  ...path(ROSE, 5, [-114, 30], [-73, 48]),
  area(ROSE, -77, 40, -72, 57.4),
  ...path(ROSE, 3.2, [-75, 41], [-63, 25.8], [-26, 25.8]),
  ...path(SLATE, 3, [-29, 25], [-27, -2]),
  ...path(GREY, 3, [-117, 37], [-106, 51], [-98, 55]),
  ...path(GREY, 6, [-97, 56], [-111, 54], [-122, 62], [-125.5, 76], [-122, 88]),
  // The road along the south blocks
  { colour: GREY, p: [[-129, 84], [-100, 82], [-12, 82.5], [52, 83], [52, 87], [103, 88], [103, 93.6], [30, 94.6], [-10, 94.6], [-62, 91], [-94, 91], [-96, 99], [-125, 99]] },
  area(SLATE, -61, 91, -12, 94.6),
  // The east side: the walk beside the ground, and the paths over the lawn
  area(SLATE, 1, -10.8, 61, -3.6),
  area(GREY, 48, -4, 60.8, 58),
  area(GREY, 50, 58, 57.6, 88),
  ...path(GREY, 3.2, [5, -4], [33, 53]),
  ...path(GREY, 5, [33, 53], [37, 84]),
  ...path(GREY, 3.4, [32, 55], [13, 85]),
  ...path(GREY, 3, [5, 27], [50, 46]),
  ...path(ROSE, 3.6, [21, 72.5], [7.4, 72.2]),
  area(0xb77f62, 57.6, 58.8, 101, 65.8),
  area(0xa5402f, 61, -10.8, 104, -3.4), // the red running strip by the fitness centre
]
export const CLAY_GROUND = CLAY

// Things that stand about. Everything here is solid.
const spread = (n, from, to, make) => Array.from({ length: n }, (_, i) => make(n > 1 ? from + (to - from) * i / (n - 1) : from, i))
export const HEDGES = [ // a, c, length along, length across
  [13.5, 69, 7, 1.2], [13.5, 75.6, 7, 1.2], [47, 12, 1.2, 12], [47, 31, 1.2, 14], [47.4, 57, 1.2, 9], [48.8, 72, 1.2, 9],
  [-44, 28.3, 26, 0.9], [-96, 32.3, 12, 1], [-90, 44, 10, 1], [-110, 60.5, 8, 1], [-80, 80.8, 24, 1], [-40, 80.8, 28, 1], [-82, 94, 16, 1],
]
export const PLANTERS = spread(6, 13, 44, a => [a, -8.8])
export const BENCHES = [[51, 15], [51, 19], [54.5, 15], [54.5, 19], [51, 23], [54.5, 23], [52, 48], [52, 51]]
export const TABLES = [ // seats outside the hostels, and picnic tables under the umbrellas
  ...spread(4, -59, -44, a => [a, 93.2]), ...spread(3, -25, -15, a => [a, 93.2]), ...spread(8, 63, 98, a => [a, 63.9]), [27, 80], [30.5, 80],
]
export const BUSES = [[12.5, -78], [12.5, -66], [12.5, -40], [-0.5, -88]]
export const CARS = [...spread(5, -52, -32, c => [-2.2, c]), ...spread(3, -48, -36, c => [5, c]), [-121.5, 13], [-104, 5.4]]
// The "I love New Horizon" sign: `off` is metres along it and in front of it
const LOVE_AT = at(-38.4, 11.8), LOVE_TURN = TURN - Math.PI + 0.5
export const LOVE = { turn: LOVE_TURN, off: (s, o) => [LOVE_AT[0] + Math.cos(LOVE_TURN) * s + Math.sin(LOVE_TURN) * o, LOVE_AT[1] - Math.sin(LOVE_TURN) * s + Math.cos(LOVE_TURN) * o] }
export const STAGE = [6, 38, 5, 12]
export const SCULPTURE = [56.5, 31]
export const FINGER_TREE = [39.5, 50]
export const CAFE = [-58, 8.2]
export const MUNCH_AT = [53.7, -7.9]
export const PORTAL = { a: -72.6, slab: [38.6, 43.6], posts: [31, 33, 35, 37, 53.4, 55, 56.6] }
export const ARCH = { a: -110.5, posts: [17.5, 21.5, 25.5, 34.5, 38] }

const box = (a, c, w, d, h) => {
  const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at(a + i * w / 2, c + j * d / 2))
  return { p, h: ground(at(a, c)) + h }
}
const line = (from, to, wide, h) => {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]), x = (to[1] - from[1]) / len * wide / 2, y = (to[0] - from[0]) / len * wide / 2
  return { p: [[from[0] - x, from[1] + y], [to[0] - x, to[1] + y], [to[0] + x, to[1] - y], [from[0] + x, from[1] - y]].map(q => at(...q)), h }
}
export const high = ({ from, to }) => { // the higher side of a holding wall
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]), x = (to[1] - from[1]) / len * 0.6, y = (to[0] - from[0]) / len * 0.6
  return [from, to].map(([a, c], i) => {
    const k = i ? -0.3 : 0.3, m = [a + (to[0] - from[0]) / len * k, c + (to[1] - from[1]) / len * k]
    return [-1, 1].map(s => ground(at(m[0] + x * s, m[1] - y * s)))
  })
}
export const SOLIDS = [
  ...HOLDING.map(w => line(w.from, w.to, 0.5, Math.max(...high(w).flat()) + w.above)),
  line([-5.4, STAIRS.north], [STAIRS.bottom, STAIRS.north], 0.4, 1),
  box(-68.5, 54.8, 7, 5.6, 2), // the planting beside the wide steps
  ...HEDGES.map(([a, c, w, d]) => box(a, c, w, d, 0.9)),
  ...PLANTERS.map(([a, c]) => box(a, c, 2.6, 2.6, 0.6)),
  ...BENCHES.map(([a, c]) => box(a, c, 1.9, 0.7, 0.5)),
  ...TABLES.map(([a, c]) => box(a, c, 2, 1.7, 0.8)),
  ...BUSES.map(([a, c]) => box(a, c, 2.5, 9.5, 3)),
  ...CARS.map(([a, c]) => box(a, c, 1.8, 4, 1.5)),
  box(STAGE[0], STAGE[1], STAGE[2], STAGE[3], 1),
  { p: [LOVE.off(-5.2, 0.6), LOVE.off(5.2, 0.6), LOVE.off(5.2, -2.6), LOVE.off(-5.2, -2.6)], h: 3 },
  box(SCULPTURE[0], SCULPTURE[1], 2.4, 5, 2),
  box(FINGER_TREE[0], FINGER_TREE[1], 5, 5, 1.8),
  box(CAFE[0], CAFE[1], 5, 3, 3),
  box(101.6, -45, 4.2, 62, 1.5), // stands on the east side of the ground
  box(PORTAL.a, (PORTAL.slab[0] + PORTAL.slab[1]) / 2, 1.2, PORTAL.slab[1] - PORTAL.slab[0], 5),
  ...PORTAL.posts.map(c => box(PORTAL.a, c, 1, 1, 5)),
  box(ARCH.a, 21.5, 0.8, 8.6, 3.4), ...ARCH.posts.slice(3).map(c => box(ARCH.a, c, 0.8, 0.8, 3.4)),
  { p: [[-125, 49.4], [-121, 49.4], [-121, 53.4], [-125, 53.4]], h: 10 }, { p: [[-123.6, 62], [-122.4, 62], [-122.4, 63.4], [-123.6, 63.4]], h: 6 }, // main gate
  { p: [[-98.6, 125], [-95, 125], [-95, 129], [-98.6, 129]], h: 4 }, // guard room at the south-west gate
]

// Trees seen in the videos: a, c, size, kind (0 wide, 1 tall and thin, 2 palm). bake.mjs drops any that block a way or a camera.
const row = (n, a0, c0, a1, c1, size, kind = 0) => spread(n, 0, 1, (k, i) => [a0 + (a1 - a0) * k, c0 + (c1 - c0) * k, size * (0.88 + (i * 7 % 5) * 0.06), kind])
export const TREES = [
  ...PLANTERS.map(([a, c]) => [a, c, 1.25, 0]), [...FINGER_TREE, 1.7, 0],
  ...row(5, 8, 5, 13, 21, 1, 1), ...row(4, 12, 1, 22, 2, 1.05, 1), ...row(4, 17, 9, 21, 20, 1, 1), // the grove by Bose Block
  ...row(3, 23, 77, 31, 77.4, 1.25, 1), ...row(2, 24, 82, 29, 83, 1.2, 1), // outside Tango
  [8.6, 47, 1.3, 0], [9, 54, 1.1, 1], [51, 9, 1.2, 0], [58, 23, 1.35, 0], [58, 39, 1.2, 0], [50, 27.5, 1.1, 0],
  ...row(3, 93, 13, 95, 24, 1.1), // the dark trees in the corner of the court
  ...row(8, -90, 92.6, -28, 92.6, 1.1, 1), ...row(9, -92, 81.4, -20, 81.4, 1.1, 1), // both sides of the south road
  ...row(9, -110, 7.6, -66, 5.4, 1.3), ...row(16, -116, 1, -26, -5.2, 1.15), // the shady drive past the bank
  ...row(6, -104, 13, -72, 13, 1.35), ...row(4, -100, 20, -82, 21, 1.2),
  ...row(5, -96, 54.4, -80, 54.4, 1.15), ...row(3, -68, 47, -61, 40, 1.1), [-69, 54, 0.9, 0], [-66.6, 55.4, 0.8, 0],
  ...row(8, -131, 60, -126.5, 80, 1.2, 2), ...row(4, -124, 50, -112, 58, 1.1), ...row(3, -104, 100, -97, 118, 1, 2),
  [-44, 21, 1.1, 2], [-41, 19, 1.2, 2], [-46, 17, 1, 2], [-51, 21, 1.1, 0], [-35, 20.5, 0.8, 0],
  ...row(9, 20, -99.5, 92, -86, 1.2), ...row(6, -10, -84, -7, -30, 1.1), ...row(4, -34, -92, -31, -72, 1.1), ...row(3, 106.6, -78, 106.6, -84, 1),
  ...row(5, 62, 82, 98, 89, 0.7), ...row(4, 60, 121, 100, 122, 1),
]
