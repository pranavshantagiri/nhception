// Proves the walls hold, the story can be finished and no camera is stuck in a wall.
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { close, inside, nearest, step } from './src/collide.js'
import { shotAt } from './src/cutscene.js'
import { drive, VEHICLE_RADIUS, VEHICLES } from './src/drive.js'
import { powerFor, runsFor, scores, SHOTS } from './src/games.js'
import { CUTS, FOOD, GATE, PARKING, PEOPLE, STEPS, VEHICLE_SPOTS } from './src/story.js'

const { campus, buildings } = JSON.parse(readFileSync('public/world.json', 'utf8'))
const blocked = p => buildings.some(b => close(p, b, 0) && inside(p, b.p))
assert(inside(GATE, campus), 'the story starts on campus')

// Walls: walk and drive into every building from all sides.
let walks = 0
for (const b of buildings) {
  const c = [0, 1].map(i => b.p.reduce((s, q) => s + q[i], 0) / b.p.length)
  for (let a = 0; a < 24; a++) {
    const angle = a * Math.PI / 12, dir = [Math.sin(angle), Math.cos(angle)]
    let p = [c[0] + dir[0] * 80, c[1] + dir[1] * 80]
    if (blocked(p) || Math.hypot(...p) > 325) continue
    walks++
    const v = { kind: 'bike', pos: p, heading: angle, speed: 0, steer: 0 }
    for (let i = 0; i < 300; i++) {
      p = step(p, -dir[0] * 0.35, -dir[1] * 0.35, buildings)
      drive(v, { gas: 1, steer: 0, brake: 0 }, 0.05, buildings)
      assert(!blocked(p), `walked into ${b.name ?? b.id}`)
      assert(!blocked(v.pos), `drove into ${b.name ?? b.id}`)
      assert(v.speed <= VEHICLES.bike.top, 'over top speed')
    }
  }
}

// Reach: flood outwards from the gate in 2 m squares wide enough for a vehicle.
const cell = 2, near = p => p.map(v => Math.round(v / cell)), seen = new Map([[near(GATE) + '', 0]]), queue = [near(GATE)]
const free = p => Math.hypot(...p) < 328 && !buildings.some(b => close(p, b, VEHICLE_RADIUS) && (nearest(p, b.p).d < VEHICLE_RADIUS || inside(p, b.p)))
for (const [i, j] of queue) {
  for (const n of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
    if (seen.has(n + '') || !free(n.map(v => v * cell))) continue
    seen.set(n + '', seen.get([i, j] + '') + cell)
    queue.push(n)
  }
}
const spots = [...STEPS.flatMap(s => [s.go, s.from]), ...VEHICLE_SPOTS.map(v => v.at), ...Object.values(PEOPLE).map(p => p.at), ...Object.values(CUTS).map(c => c.you), FOOD.pickup.at, ...FOOD.drops.map(d => d.at)].filter(Boolean)
for (const s of spots) assert(seen.has(near(s) + ''), `nobody can reach ${s}`)

// Cameras: outside buildings, with a clear view of what they look at.
for (const [name, cut] of Object.entries(CUTS)) cut.shots.forEach((shot, n) => {
  for (const k of [0, 0.5, 1]) for (let s = 0; s < 0.95; s += 0.02) {
    const [x, y, z] = shotAt(shot, k).map((v, i) => v + (shot.look[i] - v) * s)
    const wall = buildings.find(b => y < b.h && inside([x, z], b.p))
    assert(!wall, `${name} shot ${n + 1} is blocked by ${wall?.name ?? wall?.id}`)
  }
})

// Food run: straight-line legs at a relaxed 7 m/s must fit the time limit.
const legs = [PARKING, FOOD.pickup.at, ...FOOD.drops.map(d => d.at)]
const metres = legs.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - legs[i][0], p[1] - legs[i][1]), 0)
assert(metres / 7 < FOOD.limit, 'the food run is too long for its time limit')

for (const d of SHOTS) assert(scores(powerFor(d), d) && !scores(powerFor(d) + 0.1, d) && powerFor(d) < 0.95)
assert.deepEqual([0, -0.07, 0.12, 0.2, 0.5, null].map(runsFor), [6, 4, 2, 1, 0, 0])
console.log(`ok: ${walks} walks and rides, ${spots.length} story spots reachable, food run ${Math.round(metres)} m`)
