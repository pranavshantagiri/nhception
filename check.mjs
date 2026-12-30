// Proves the walls hold, the story can be finished and no camera is stuck in a wall.
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { block, close, inside, nearest, solids, step } from './src/collide.js'
import { lift, shotAt } from './src/cutscene.js'
import { ground } from './src/layout.js'
import { drive, VEHICLE_RADIUS, VEHICLES } from './src/drive.js'
import { powerFor, runsFor, scores, SHOTS } from './src/games.js'
import { corners, inDoor, obstacles, ROOMS, spawn } from './src/rooms.js'
import { CARD_SPOTS, HOME, MODES, QUESTIONS, SLIDES } from './src/modes.js'
import { navigator, walkTo } from './src/nav.js'
import { CLASS, CUTS, FOOD, GATE, PARKING, PEOPLE, STEPS, VEHICLE_SPOTS } from './src/story.js'

const world = JSON.parse(readFileSync('public/world.json', 'utf8')), { campus, buildings } = world, all = solids(world)
assert(inside(GATE, campus), 'the story starts on campus')

// Walls: walk and drive into every building from all sides.
let walks = 0
for (const b of buildings) {
  const c = [0, 1].map(i => b.p.reduce((s, q) => s + q[i], 0) / b.p.length)
  const local = all.filter(s => close(c, s, 120)), blocked = p => local.some(s => close(p, s, 0) && inside(p, s.p))
  for (let a = 0; a < 24; a++) {
    const angle = a * Math.PI / 12, dir = [Math.sin(angle), Math.cos(angle)]
    let p = [c[0] + dir[0] * 80, c[1] + dir[1] * 80]
    if (blocked(p) || Math.hypot(...p) > 325) continue
    walks++
    const v = { kind: 'bike', pos: p, heading: angle, speed: 0, steer: 0 }
    for (let i = 0; i < 300; i++) {
      p = step(p, -dir[0] * 0.35, -dir[1] * 0.35, local)
      drive(v, { gas: 1, steer: 0, brake: 0 }, 0.05, local)
      assert(!blocked(p), `walked into ${b.name ?? b.id}`)
      assert(!blocked(v.pos), `drove into ${b.name ?? b.id}`)
      assert(v.speed <= VEHICLES.bike.top, 'over top speed')
    }
  }
}

// Reach: flood outwards from the gate in 2 m squares wide enough for a vehicle.
const cell = 2, near = p => p.map(v => Math.round(v / cell)), seen = new Map([[near(GATE) + '', 0]]), queue = [near(GATE)]
const free = p => Math.hypot(...p) < 328 && !all.some(b => close(p, b, VEHICLE_RADIUS) && (nearest(p, b.p).d < VEHICLE_RADIUS || inside(p, b.p)))
for (const [i, j] of queue) {
  for (const n of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
    if (seen.has(n + '') || !free(n.map(v => v * cell))) continue
    seen.set(n + '', seen.get([i, j] + '') + cell)
    queue.push(n)
  }
}
const spots = [...STEPS.flatMap(s => [s.go, s.from]), ...VEHICLE_SPOTS.map(v => v.at), ...Object.values(PEOPLE).map(p => p.at), ...Object.values(CUTS).map(c => c.you), FOOD.pickup.at, ...FOOD.drops.map(d => d.at),
  HOME, ...[...SLIDES, ...CARD_SPOTS].map(s => s.at), ...Object.values(MODES).map(m => m.from)].filter(Boolean)
for (const s of spots) assert(seen.has(near(s) + ''), `nobody can reach ${s}`)

// Bots: from anywhere to anywhere on campus, on foot, without passing through a wall.
const nav = navigator(all, GATE), walls = all.filter(b => b.h > 2.5 && b.p.length > 4 || b.name)
for (let n = 0; n < 90; n++) {
  const goal = spots[n % spots.length], bot = { pos: nav.random(goal, 40, 200), heading: 0, speed: 0, stride: 0 }, steps = nav.steps(bot.pos, goal)
  let t = 0
  for (; Math.hypot(bot.pos[0] - goal[0], bot.pos[1] - goal[1]) > 1 && t < 400; t += 0.05) {
    walkTo(bot, goal, 5, 0.05, nav)
    const hit = walls.find(b => close(bot.pos, b, 0) && inside(bot.pos, b.p))
    assert(!hit, `a bot walked into ${hit?.name ?? hit?.id} at ${bot.pos}`)
  }
  assert(t < steps / 5 + 5, `a bot got lost on the way to ${goal}`)
}
for (const q of QUESTIONS) assert(q.length === 4 && q.every(Boolean), `question needs three answers: ${q[0]}`)

// Rooms: the door can be reached, you can walk in and back out, and nothing pokes through a wall.
for (const r of ROOMS) {
  assert(seen.has(near(r.door) + ''), `nobody can reach the ${r.name} door`)
  const [w, d] = r.size, things = obstacles(r).map(p => block(corners(p), p.h))
  for (const p of r.pieces) for (const [x, z] of corners(p)) assert(Math.abs(x) <= w / 2 + 0.01 && Math.abs(z) <= d / 2 + 0.01, `${r.name}: a piece at ${p.x}, ${p.z} pokes through a wall`)
  const start = spawn(r), been = new Set([start + '']), todo = [start]
  assert(!things.some(b => inside(start, b.p) || nearest(start, b.p).d < 0.5), `${r.name}: you come in stuck`)
  for (const p of todo) for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
    const to = step(p, dx, dz, things).map(v => Math.round(v * 5) / 5)
    if (been.has(to + '') || things.some(b => inside(to, b.p))) continue
    assert(Math.abs(to[0]) < w / 2 && Math.abs(to[1]) < d / 2, `${r.name}: you can walk out through a wall`)
    been.add(to + '')
    todo.push(to)
  }
  assert(Math.min(...todo.map(p => p[1])) < 0, `${r.name}: the way in is blocked`)
  assert(Math.hypot(start[0] - inDoor(r)[0], start[1] - inDoor(r)[1]) < 2.5, `${r.name}: the exit is too far from the way in`)
}

// Cameras: outside buildings, with a clear view of what they look at.
for (const [name, cut] of Object.entries(CUTS)) cut.shots.forEach((shot, n) => {
  const rise = ground(cut.you)
  for (const k of [0, 0.5, 1]) for (let s = 0; s < 0.95; s += 0.02) {
    const [x, y, z] = lift(shotAt(shot, k).map((v, i) => v + (shot.look[i] - v) * s), rise)
    const wall = all.find(b => y < b.h && close([x, z], b, 0) && inside([x, z], b.p))
    assert(!wall, `${name} shot ${n + 1} is blocked by ${wall?.name ?? wall?.id ?? 'a wall or tree'} at ${[x, y, z].map(Math.round)}`)
    assert(y > ground([x, z]), `${name} shot ${n + 1} goes underground at ${[x, y, z].map(Math.round)}`)
  }
})

// Time limits: measured along the real way round, at an easy pace.
const metres = seen.get(near(CLASS) + '')
assert(metres / 5 < STEPS.find(s => s.limit).limit, `class is ${metres} m away, too far for its time limit`)
const legs = [PARKING, FOOD.pickup.at, ...FOOD.drops.map(d => d.at)]
const food = legs.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - legs[i][0], p[1] - legs[i][1]), 0)
assert(food / 6 < FOOD.limit, 'the food run is too long for its time limit')

for (const d of SHOTS) assert(scores(powerFor(d), d) && !scores(powerFor(d) + 0.1, d) && powerFor(d) < 0.95)
assert.deepEqual([0, -0.07, 0.12, 0.2, 0.5, null].map(runsFor), [6, 4, 2, 1, 0, 0])
console.log(`ok: ${walks} walks and rides, ${spots.length} story spots reachable, ${ROOMS.length} rooms, class ${metres} m, food run ${Math.round(food)} m`)
