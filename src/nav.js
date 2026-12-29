import { close, inside, nearest } from './collide.js'

// A grid of where people can walk, so bots find their way round buildings.
// Only squares you can reach on foot from `from` count as open.
export function navigator(solid, from, cell = 1.5, [x0, z0, x1, z1] = [-136, -162, 132, 156]) {
  const cols = Math.ceil((x1 - x0) / cell), rows = Math.ceil((z1 - z0) / cell), open = new Uint8Array(cols * rows)
  const clamp = (v, n) => Math.max(0, Math.min(n - 1, Math.floor(v)))
  const at = p => clamp((p[1] - z0) / cell, rows) * cols + clamp((p[0] - x0) / cell, cols)
  const middle = i => [x0 + (i % cols + 0.5) * cell, z0 + (Math.floor(i / cols) + 0.5) * cell]
  const around = [-1, 1, -cols, cols]

  // Block the squares near each solid, and the rim, so nothing below needs an edge check.
  const shut = new Uint8Array(open.length)
  for (let i = 0; i < shut.length; i++) shut[i] = i < cols || i >= shut.length - cols || i % cols === 0 || i % cols === cols - 1
  for (const b of solid) {
    const from = at([b.box[0] - 0.8, b.box[1] - 0.8]), to = at([b.box[2] + 0.8, b.box[3] + 0.8]), wide = to % cols - from % cols
    for (let row = from; row <= to; row += cols) for (let i = row; i <= row + wide; i++) {
      const p = middle(i)
      if (!shut[i] && close(p, b, 0.8) && (nearest(p, b.p).d < 0.8 || inside(p, b.p))) shut[i] = 1
    }
  }
  const list = [at(from)]
  open[list[0]] = 1
  for (const i of list) for (const k of around) if (!shut[i + k] && !open[i + k]) { open[i + k] = 1; list.push(i + k) }

  // The closest open square, for when someone is hugging a wall.
  function snap(p) {
    const i = at(p)
    if (open[i]) return i
    let best = i, far = Infinity
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const n = at([p[0] + dx * cell, p[1] + dz * cell]), m = middle(n), d = Math.hypot(m[0] - p[0], m[1] - p[1])
      if (open[n] && d < far) { best = n; far = d }
    }
    return best
  }

  // Steps to a goal, for the last few goals. Spreads out only as far as the bot that asked.
  const fields = new Map()
  function field(goal, here) {
    let g = fields.get(goal)
    if (!g) {
      g = { f: new Uint16Array(open.length).fill(65535), queue: [goal], head: 0 }
      g.f[goal] = 0
      fields.set(goal, g)
      if (fields.size > 6) fields.delete(fields.keys().next().value)
    }
    const { f, queue } = g
    while (f[here] === 65535 && g.head < queue.length) {
      const i = queue[g.head++]
      for (let k = 0; k < 4; k++) {
        const n = i + around[k]
        if (open[n] && f[n] === 65535) { f[n] = f[i] + 1; queue.push(n) }
      }
    }
    return f
  }

  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.7)
    for (let i = 0; i <= n; i++) if (!open[at([a[0] + (b[0] - a[0]) * i / n || a[0], a[1] + (b[1] - a[1]) * i / n || a[1]])]) return false
    return true
  }
  return {
    clear,
    open: p => !!open[at(p)],
    // Where to head next on the way from p to goal.
    next(p, goal) {
      if (clear(p, goal)) return goal
      const here = snap(p), f = field(snap(goal), here)
      if (!open[at(p)]) return middle(here)
      let best = here
      for (const k of around) {
        if (!open[here + k]) continue
        if (f[here + k] < f[best]) best = here + k
        // Diagonals, when neither corner is blocked
        for (const m of Math.abs(k) === 1 ? [-cols, cols] : []) if (open[here + m] && open[here + k + m] && f[here + k + m] < f[best]) best = here + k + m
      }
      return best === here ? goal : middle(best)
    },
    steps: (p, goal) => field(snap(goal), snap(p))[snap(p)] * cell,
    // A random open place between lo and hi metres from p.
    random(p, lo, hi, visible = false) {
      let q = p
      for (let i = 0; i < 60; i++) {
        q = middle(list[Math.floor(Math.random() * list.length)])
        const d = Math.hypot(q[0] - p[0], q[1] - p[1])
        if (d >= lo && d <= hi && (!visible || clear(p, q))) return q
      }
      return visible ? p : q
    },
  }
}

// Moves a bot towards a goal and turns it to face the way it's going.
export function walkTo(bot, goal, speed, dt, nav) {
  // Finish one leg before choosing the next, or a bot can dither between two routes for ever.
  const same = (a, b) => a && a[0] === b[0] && a[1] === b[1]
  if (!bot.leg || same(bot.leg, bot.pos) || (bot.direct && !same(bot.leg, goal))) {
    bot.leg = nav.next(bot.pos, goal)
    bot.direct = same(bot.leg, goal)
  }
  const to = bot.leg, dx = to[0] - bot.pos[0], dz = to[1] - bot.pos[1], d = Math.hypot(dx, dz)
  const go = Math.min(d, speed * dt)
  bot.speed = dt ? go / dt : 0
  bot.stride += go * 2.1
  if (d === 0) return
  bot.pos = go === d ? to : [bot.pos[0] + dx / d * go, bot.pos[1] + dz / d * go]
  const turn = Math.atan2(-dx, -dz) - bot.heading
  bot.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 9)
}
