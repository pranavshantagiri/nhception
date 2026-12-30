// The insides of buildings, as data: change a number, reload, walk in.
// Metres. The middle of the floor is 0, 0 and you come in at the south wall, facing north (-z).
// A piece is { x, z, w, d, h, c }: middle, width, depth, height and colour. Extras:
//   y: how high it starts   turn: radians   round: a cylinder   glow: a light   soft: you can walk through it
// `door` is on the campus map. Where `sure` is missing, the door's place is a guess.

const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).flat()
const row = (n, gap, make) => times(n, i => make((i - (n - 1) / 2) * gap, i))

const WOOD = 0x4a2f22, STEEL = 0x2b2d31, BOOKS = [0x8c2f2b, 0x2f4d7a, 0xd6c8a4, 0x3f6b4a, 0x6b3a5e, 0xc98a35, 0x39424c]

const table = (x, z, w, d, c, h = 0.76) => [
  { x, z, w, d, h: 0.07, y: h - 0.07, c },
  ...[-1, 1].map(s => ({ x: x + s * (w / 2 - 0.15), z, w: 0.08, d: d * 0.8, h: h - 0.07, c: STEEL })),
]
const chair = (x, z, c, back = 1) => [
  { x, z, w: 0.46, d: 0.46, h: 0.45, c },
  { x, z: z + back * 0.2, w: 0.46, d: 0.06, h: 0.45, y: 0.45, c },
]
const fan = (x, z, y) => [
  { x, z, w: 0.05, d: 0.05, h: 0.5, y, c: 0xe8e6df },
  { x, z, w: 1.3, d: 0.14, h: 0.03, y, c: 0xe8e6df },
  { x, z, w: 0.14, d: 1.3, h: 0.03, y, c: 0xe8e6df },
]
const lamp = (x, z, y, w = 0.5, d = 0.5) => ({ x, z, w, d, h: 0.04, y: y - 0.05, c: 0xffffff, glow: true })
// A bookcase running north to south, with books showing on both sides.
const shelf = (x, z, len) => [
  { x, z, w: 0.5, d: len, h: 2.1, c: WOOD },
  ...times(4, level => times(Math.floor(len / 0.5), i => ({
    x, z: z - len / 2 + 0.25 + i * 0.5, w: 0.6, d: 0.44, h: 0.3 + (i * 7 + level) % 3 * 0.03, y: 0.15 + level * 0.48, c: BOOKS[(i * 3 + level * 5) % BOOKS.length],
  }))),
]
const hoop = (x, z, s) => [ // s: which way it faces
  { x, z: z - s * 1.6, w: 1, d: 1.8, h: 0.6, c: 0x2348a0 },
  { x, z: z - s * 1.6, w: 0.25, d: 0.25, h: 3, c: 0x2348a0 },
  { x, z: z - s * 0.8, w: 0.12, d: 1.6, h: 0.12, y: 2.95, c: 0xf2f2f2 },
  { x, z, w: 1.8, d: 0.05, h: 1.05, y: 2.9, c: 0xdfe8ee },
]

export const ROOMS = [
  {
    name: 'Library', sure: true, door: [32, 88.1], size: [26, 20, 4], wall: 0xf3ead9, floor: 0xe6dccb,
    pieces: [
      // The round desk with its wooden pillar. The gap at the back is for the staff.
      ...times(11, i => {
        const a = Math.PI * (0.18 + i * 0.149) - Math.PI / 2 - Math.PI * 0.42
        return { x: Math.sin(a) * 2.6, z: 3 + Math.cos(a) * 2.6, w: 1.3, d: 0.5, h: 1.05, turn: a, c: 0x5b3826 }
      }),
      { x: 0, z: 3, w: 1, d: 1, h: 4, c: 0x7a4b30 },
      ...[2.2, 3.4, 4.6].flatMap(r => times(24, i => {
        const a = i / 24 * Math.PI * 2
        return { x: Math.sin(a) * r, z: 3 + Math.cos(a) * r, w: r * 0.27, d: 0.16, h: 0.04, y: 3.93, turn: a, c: 0xffffff, glow: true }
      })),
      ...row(6, 2.6, x => shelf(x + 5.4, -6, 5)),
      ...row(3, 3.4, z => [...table(-9, z - 3, 3.4, 1.3, 0xb08a5c), ...row(4, 0.8, x => [...chair(x - 9, z - 4, STEEL, -1), ...chair(x - 9, z - 2, STEEL)])]),
      // The round bookshelf on the west wall
      ...times(14, i => { const a = i / 14 * Math.PI * 2; return { x: -12.75, z: 4 + Math.sin(a) * 1.2, w: 0.4, d: 0.56, h: 0.14, y: 1.7 + Math.cos(a) * 1.2, c: WOOD } }),
      ...times(4, i => ({ x: -12.75, z: 4, w: 0.3, d: [1.5, 2.1, 2.1, 1.5][i], h: 0.34, y: 0.85 + i * 0.45, c: BOOKS[i] })),
      ...[-4.5, 11.5].flatMap(x => [-1.5, 7].map(z => ({ x, z, w: 0.5, d: 0.5, h: 4, c: 0xf6f0e4 }))),
      ...row(4, 6, x => row(2, 9, z => lamp(x, z - 2, 4))),
    ],
    signs: [
      ...['CIVIL ENGG', 'MECHANICAL', 'AUTOMOBILE', 'COMPUTER SCI', 'ELECTRONICS', 'ELECTRICAL'].map((text, i) => ({ text, x: 5.4 + (i - 2.5) * 2.6, y: 1.85, z: -3.47, w: 1, h: 0.36, back: '#26339a' })),
      { text: 'REFERENCE BOOKS', x: 5.4, y: 3.1, z: -9.8, w: 3, h: 0.5, back: '#b8262b' },
    ],
    people: [{ x: 0.2, z: 1.6, turn: Math.PI, shirt: 0xa83a4a }, { x: -5.6, z: -1, turn: 1.6, shirt: 0xe8e2d2 }],
  },
  {
    name: 'Auditorium', sure: true, door: [45.8, 84.3], size: [30, 30, 8], wall: 0x33506e, floor: 0x3b4148,
    pieces: [
      { x: 0, z: -12, w: 26, d: 6, h: 1, c: 0x7a4128 },
      { x: 0, z: -14.8, w: 26, d: 0.2, h: 6, y: 1, c: 0x16202c },
      ...[-12, 12].map(x => ({ x, z: -11.5, w: 2.4, d: 0.4, h: 6, y: 1, c: 0x1b2a3b })),
      { x: 0, z: -10.2, w: 26, d: 0.4, h: 1.2, y: 6.6, c: 0x16202c },
      { x: 7.5, z: -10, w: 0.8, d: 0.6, h: 1.2, y: 1, c: 0xd8c39a },
      ...row(9, 1.9, z => [-6.6, 6.6].flatMap(side => row(14, 0.72, x => [
        { x: x + side, z: z + 2.4, w: 0.62, d: 0.5, h: 0.45, c: 0x1f5fa8 },
        { x: x + side, z: z + 2.68, w: 0.62, d: 0.12, h: 1, c: 0x174b88 },
      ]))),
      // The painted stripes along both walls
      ...[-14.85, 14.85].flatMap(x => [0xc8443c, 0xf0ece2, 0x3f8f5f, 0xe0a13a].map((c, i) => ({ x, z: 2, w: 0.1, d: 20 - i * 3, h: 0.35, y: 3.4 + i * 0.5, c }))),
      ...row(7, 3.6, x => row(6, 3.6, z => lamp(x, z + 3, 8, 0.3, 0.3))),
    ],
    signs: [{ text: 'WELCOME TO\nNHCEption', x: 0, y: 3.9, z: -14.6, w: 9, h: 4, back: '#1d4fa3' }],
    people: [{ x: 7.5, y: 1, z: -10.8, turn: Math.PI, shirt: 0xc9b48a }],
  },
  {
    name: 'Computer lab', sure: true, door: [10.2, 25.3], size: [16, 13, 3.4], wall: 0xf0f1f1, floor: 0xd9dadb,
    pieces: [
      ...row(4, 2.5, z => [-3.9, 3.9].flatMap(side => [
        { x: side, z: z - 0.4, w: 5.2, d: 0.8, h: 0.76, c: 0x274a86 },
        { x: side, z: z - 0.82, w: 5.2, d: 0.05, h: 1.05, c: 0xf2f2f2 },
        ...row(5, 1, x => [
          { x: x + side, z: z - 0.55, w: 0.55, d: 0.05, h: 0.34, y: 0.9, c: 0x15171a },
          { x: x + side, z: z - 0.52, w: 0.49, d: 0.02, h: 0.28, y: 0.93, c: 0x3f9fd0, glow: true },
          { x: x + side, z: z - 0.6, w: 0.08, d: 0.08, h: 0.16, y: 0.76, c: 0x15171a },
          { x: x + side, z: z - 0.22, w: 0.42, d: 0.14, h: 0.03, y: 0.76, c: 0x15171a },
          ...chair(x + side, z + 0.35, 0x22252b),
        ]),
      ])),
      { x: 0, z: -6.4, w: 3, d: 0.08, h: 1.5, y: 1.1, c: 0x14181c },
      // Circuit lines painted on the wall
      ...[-1, 1].flatMap(s => times(5, i => ({ x: s * (4.7 - i * 0.1), z: -6.45, w: 4.6 - i * 0.7, d: 0.02, h: 0.04, y: 1 + i * 0.4, c: 0x3c5f86 }))),
      ...row(4, 3.6, x => row(3, 3.8, z => lamp(x, z, 3.4))),
    ],
    signs: [{ text: 'CSE LAB', x: 0, y: 3, z: -6.4, w: 1.6, h: 0.4, back: '#1c1d20' }],
    people: [{ x: 2.2, z: -5.6, turn: Math.PI, shirt: 0xd98a6a }],
  },
  {
    name: 'Classroom', door: [86.3, 22.8], size: [13, 14, 3.6], wall: 0xf1eee6, floor: 0xcfccc4,
    pieces: [
      ...row(6, 1.6, z => [-2.9, 2.9].flatMap(x => [
        { x, z: z + 1.4, w: 3.6, d: 0.42, h: 0.05, y: 0.73, c: 0x1c1d20 },
        { x, z: z + 1.95, w: 3.6, d: 0.34, h: 0.06, y: 0.42, c: 0x1c1d20 },
        ...[-1.6, 1.6].map(s => ({ x: x + s, z: z + 1.65, w: 0.06, d: 0.8, h: 0.72, c: STEEL })),
      ])),
      { x: -1.2, z: -6.9, w: 4.6, d: 0.1, h: 1.4, y: 0.95, c: 0x1f5a45 },
      { x: -1.2, z: -6.85, w: 4.6, d: 0.16, h: 0.05, y: 0.92, c: 0xb9936a },
      { x: 3, z: -5.7, w: 0.7, d: 0.5, h: 1.15, c: 0x9a6a42 },
      ...row(3, 4, z => ({ x: 0, z, w: 13, d: 0.35, h: 0.4, y: 3.2, c: 0xe9e5db })),
      ...row(2, 5, x => row(2, 4, z => fan(x, z, 2.9))),
      ...row(3, 4, z => [ // windows and curtains
        { x: 6.44, z, w: 0.06, d: 2.2, h: 1.5, y: 1, c: 0xdff0fa, glow: true },
        ...[-1.2, 1.2].map(s => ({ x: 6.36, z: z + s, w: 0.12, d: 0.5, h: 2.1, y: 0.7, c: 0xb9a58a })),
      ]),
      ...row(2, 5, x => row(2, 6, z => lamp(x, z, 3.6, 1.2, 0.15))),
    ],
    signs: [{ text: 'Attendance: 71%', x: -1.2, y: 1.65, z: -6.83, w: 3.6, h: 0.9, color: '#f4f4ee', font: '500 110px "Segoe Print", "Comic Sans MS", cursive' }],
    people: [{ x: 1.7, z: -5.4, turn: Math.PI, shirt: 0x6b7f94 }],
  },
  {
    name: 'Indoor court', sure: true, door: [16.5, 107.3], size: [24, 34, 9], wall: 0x8d949a, floor: 0x5b7488,
    pieces: [
      { x: 1.5, z: 0, w: 15, d: 28, h: 0.02, c: 0xc98f52, soft: true },
      ...[-6, 9].map(x => ({ x, z: 0, w: 0.08, d: 28, h: 0.03, c: 0xf6f3ec })),
      ...[-14, 0, 14].map(z => ({ x: 1.5, z, w: 15, d: 0.08, h: 0.03, c: 0xf6f3ec })),
      ...[-1, 1].flatMap(s => [
        ...[-2.4, 2.4].map(x => ({ x: 1.5 + x, z: s * 11.1, w: 0.08, d: 5.8, h: 0.03, c: 0xf6f3ec })),
        { x: 1.5, z: s * 8.2, w: 4.9, d: 0.08, h: 0.03, c: 0xf6f3ec },
        ...hoop(1.5, s * 12.8, -s),
      ]),
      ...times(28, i => { const a = i / 28 * Math.PI * 2; return { x: 1.5 + Math.sin(a) * 1.8, z: Math.cos(a) * 1.8, w: 0.42, d: 0.08, h: 0.03, turn: a, c: 0xf6f3ec } }),
      // Stands: blocks of orange and blue seats
      ...times(5, step => row(8, 3, (z, i) => ({ x: -8.2 - step * 0.75, z, w: 0.75, d: 2.96, h: 0.4 + step * 0.4, c: (i + (step >> 1)) % 2 ? 0xe07b2e : 0x2f6d9e }))),
      { x: 11.9, z: 0, w: 0.12, d: 34, h: 2.6, c: 0x1f6b45 },
      ...[-16.9, 16.9].map(z => ({ x: 0, z, w: 24, d: 0.12, h: 2.6, c: 0x1f6b45 })),
      ...row(5, 6, z => [
        { x: 0, z, w: 24, d: 0.25, h: 0.35, y: 8.2, c: 0x3a4046 },
        { x: -11.7, z, w: 0.3, d: 0.3, h: 9, c: 0x3a4046 },
        { x: -11.4, z: z + 0.8, w: 0.06, d: 0.7, h: 3, y: 4, c: [0xf08a24, 0x7a4fa0, 0xd8483e, 0x2a8f5f, 0xf2c230][Math.round(z / 6) + 2] },
        ...[-4, 6].map(x => lamp(x, z, 8.2, 1, 0.5)),
      ]),
    ],
    signs: [],
    people: [{ x: 4, z: -4, turn: 0.6, shirt: 0x1f3f8a }, { x: 0, z: -7, turn: Math.PI, shirt: 0xd8483e }],
  },
  {
    name: 'Mess', sure: true, door: [-13.7, 99.3], size: [22, 18, 3.6], wall: 0xf4efe2, floor: 0xe3dfd2,
    pieces: [
      ...row(3, 5, z => row(3, 6, x => [
        ...table(x, z + 0.2, 3.4, 0.9, 0x5a3322),
        ...[-0.85, 0.85].map(s => ({ x, z: z + 0.2 + s, w: 3.4, d: 0.34, h: 0.45, c: 0x5a3322 })),
      ])),
      // Painted pillars with dancers on them
      ...row(4, 6, (x, i) => row(2, 5.4, (z, k) => [
        { x, z: z + 0.8, w: 0.6, d: 0.6, h: 3.6, c: [0xf0a51e, 0x7b3f98, 0xd9482b, 0x2f8fc4][(i + k) % 4] },
        { x, z: z + 1.12, w: 0.14, d: 0.02, h: 0.8, y: 1.2, c: 0x151515 },
        { x: x + 0.08, z: z + 1.12, w: 0.1, d: 0.02, h: 0.6, y: 0.65, turn: 0, c: 0x151515 },
        { x: x - 0.12, z: z + 1.12, w: 0.1, d: 0.02, h: 0.45, y: 0.8, c: 0x151515 },
        { x, z: z + 1.12, w: 0.44, d: 0.02, h: 0.09, y: 1.8, c: 0x151515 },
        { x, z: z + 1.12, w: 0.17, d: 0.02, h: 0.17, y: 2.05, c: 0x151515 },
      ])),
      { x: 0, z: -7.4, w: 14, d: 0.8, h: 0.95, c: 0xb9bec2 },
      ...row(6, 2, (x, i) => ({ x, z: -7.4, w: 0.6, d: 0.6, h: 0.3, y: 0.95, round: true, c: [0xc9ced2, 0xe0a13a, 0xc9ced2, 0xb8482c, 0xc9ced2, 0xf0ead8][i] })),
      { x: 0, z: -8.9, w: 22, d: 0.1, h: 0.6, y: 2.9, c: 0x2f8f5a },
      ...row(3, 6, x => row(2, 6, z => [...fan(x + 2, z, 3), lamp(x, z, 3.6, 1.2, 0.2)])),
    ],
    signs: [{ text: 'TODAY: IDLI, VADA, REGRET', x: 0, y: 2.4, z: -8.8, w: 6, h: 0.5, back: '#1c1d20' }],
    people: [{ x: -1, z: -8.3, turn: Math.PI, shirt: 0xf2f2f2 }, { x: 3, z: -6.2, turn: 0, shirt: 0x3c7a4e }],
  },
  {
    name: 'Hostel room', door: [76.6, 76.1], size: [8, 8, 3.2], wall: 0xc9b6dc, floor: 0xe9e9e6,
    pieces: [
      { x: 0, z: -3.96, w: 8, d: 0.06, h: 3.2, c: 0xe9b184 },
      // Three beds down the west side, a desk each on the east
      ...[-3, -0.6, 1.8].flatMap((z, i) => [
        { x: -2.7, z, w: 2, d: 0.95, h: 0.4, c: STEEL },
        { x: -2.7, z, w: 2, d: 0.95, h: 0.16, y: 0.4, c: [0xb8432f, 0x8f2f4a, 0xb9c79a][i] },
        { x: -3.45, z, w: 0.4, d: 0.7, h: 0.12, y: 0.56, c: [0x4a4f8f, 0xe0b04a, 0x5fa89a][i] },
        { x: 3.5, z, w: 0.7, d: 1.3, h: 0.75, c: 0x9a4f2a },
        { x: 3.75, z, w: 0.3, d: 1.3, h: 1, y: 0.75, c: 0x86411f },
        { x: 3.4, z: z + 0.2, w: 0.25, d: 0.35, h: 0.06, y: 0.75, c: BOOKS[i] },
        { x: 2.7, z, w: 0.46, d: 0.46, h: 0.45, c: 0xe6d3a8 },
        { x: 2.47, z, w: 0.05, d: 0.46, h: 0.45, y: 0.45, c: 0xe6d3a8 },
      ]),
      { x: -0.6, z: -3.6, w: 0.9, d: 0.5, h: 2, c: 0x6d7683 },
      { x: 1.6, z: -3.9, w: 1.8, d: 0.06, h: 1.3, y: 1.2, c: 0xfff2c9, glow: true },
      ...[0.8, 2.4].map(x => ({ x, z: -3.82, w: 0.6, d: 0.1, h: 1.7, y: 1, c: 0xc99a4a })),
      ...fan(0, 0, 2.7), lamp(0, 2, 3.2, 1.2, 0.15),
    ],
    signs: [],
    people: [{ x: 1.3, z: -1.9, turn: -1.5, shirt: 0x7a8894 }],
  },
]

// How close to the door you have to be, inside and out.
export const DOOR = 2.5
export const inDoor = ({ size }) => [0, size[1] / 2 - 1]
export const spawn = ({ size }) => [0, size[1] / 2 - 1.6]

export const corners = ({ x, z, w, d, turn = 0 }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
  const px = a * w / 2, pz = b * d / 2, c = Math.cos(turn), s = Math.sin(turn)
  return [x + px * c + pz * s, z - px * s + pz * c]
})
export const shell = ({ size: [w, d, h], wall }) => [
  ...[-1, 1].map(s => ({ x: s * (w / 2 + 0.2), z: 0, w: 0.4, d: d + 0.8, h, c: wall })),
  ...[-1, 1].map(s => ({ x: 0, z: s * (d / 2 + 0.2), w: w + 0.8, d: 0.4, h, c: wall })),
]
// What you bump into: the walls, and anything standing between ankle and head height.
export const obstacles = room => [...shell(room), ...room.pieces.filter(p => !p.soft && !p.glow && (p.y ?? 0) < 1.5 && (p.y ?? 0) + p.h > 0.25)]
