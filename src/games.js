import * as THREE from 'three'
import { ground } from './layout.js'
import { mat, person, pose } from './models.js'
import { GROUND, HOOP } from './story.js'

export const SHOTS = [5, 6.5, 8, 9.5, 7]
export const SHOTS_TO_WIN = 3
// The power a shot needs grows with distance.
export const powerFor = d => 0.3 + d * 0.055
export const scores = (power, d) => Math.abs(power - powerFor(d)) < 0.055

export const BALLS = [1.25, 1.05, 1.4, 0.95, 1.2, 1.1] // seconds from bowler to bat
export const RUNS_TO_WIN = 12
// How far the swing was from perfect, in seconds. null means no swing.
export function runsFor(error) {
  const e = error === null ? Infinity : Math.abs(error)
  return e < 0.05 ? 6 : e < 0.1 ? 4 : e < 0.16 ? 2 : e < 0.22 ? 1 : 0
}

const ball = (r, color) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color))
  m.castShadow = true
  return m
}

// A game's update(dt, input) returns { win, score, text } when it is over.
export function hoops({ scene, camera, you, ui }) {
  const b = ball(0.13, 0xd9702b), [hx, hz] = HOOP.at, [ox, oz] = HOOP.out, floor = ground(HOOP.at), held = new THREE.Group()
  held.position.y = floor
  held.add(b)
  scene.add(held)
  let shot = 0, made = 0, power = null, rise = 1, flight = null
  const spot = () => [hx + ox * SHOTS[shot], hz + oz * SHOTS[shot]]
  const say = () => ui.objective(`Basketball: ${made} in, ${SHOTS.length - shot} shots left. Get ${SHOTS_TO_WIN}.`)
  say()
  return {
    update(dt, input) {
      const d = SHOTS[shot], [x, z] = spot()
      you.position.set(x, 0.1 + floor, z)
      you.rotation.y = Math.atan2(ox, oz)
      camera.position.set(x + ox * 3.4 - oz * 1.1, 2.5 + floor, z + oz * 3.4 + ox * 1.1)
      camera.lookAt(hx, 2.5 + floor, hz)
      if (!flight) {
        b.position.set(x - ox * 0.3, 1.9, z - oz * 0.3)
        pose(you, { armsUp: 2.4 })
        ui.prompt(power === null ? `Hold ${ui.actKey}, let go in the green` : 'Let go in the green')
        if (input.act) { power = 0; rise = 1 }
        if (power !== null) {
          if (input.hold) {
            power += rise * dt * 0.85
            if (power >= 1) { power = 1; rise = -1 }
            if (power <= 0) { power = 0; rise = 1 }
          } else {
            const reach = scores(power, d) ? 1 : 1 + (power - powerFor(d)) * 1.6
            flight = { t: 0, reach, good: scores(power, d) }
            power = null
          }
        }
        ui.meter(power ?? 0, powerFor(d) - 0.055, powerFor(d) + 0.055)
      } else {
        flight.t += dt
        const t = Math.min(1, flight.t / 0.95), r = flight.reach
        const end = flight.good || r < 1 ? 3.05 : 3.3
        b.position.set(x - ox * d * r * t, 1.9 + (end - 1.9) * t + Math.sin(Math.PI * t) * 2.2, z - oz * d * r * t)
        if (t === 1) b.position.y = Math.max(0.13, end - (flight.t - 0.95) ** 2 * 6)
        if (t === 1 && !flight.told) {
          flight.told = true
          if (flight.good) made++
          ui.toast(flight.good ? 'Swish' : r < 1 ? 'Short' : 'Too strong')
        }
        if (flight.t > 1.9) {
          flight = null
          shot++
          if (shot === SHOTS.length) return { win: made >= SHOTS_TO_WIN, score: made, text: `${made} of ${SHOTS.length} in` }
          say()
        }
      }
    },
    end() { scene.remove(held); ui.meter(null) },
  }
}

export function cricket({ scene, camera, you, ui }) {
  const crease = [GROUND[0], GROUND[1] - 9], from = [GROUND[0], GROUND[1] - 26], floor = ground(GROUND), pitch = new THREE.Group()
  pitch.position.y = floor
  const b = ball(0.09, 0xa52020)
  const bat = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.95, 0.07).translate(0, -0.45, 0), mat(0xe2c48d))
  const bowler = person({ shirt: 0x274c9b })
  bowler.position.set(from[0] + 0.7, 0.1, from[1])
  bowler.rotation.y = Math.PI
  pitch.add(b, bat, bowler)
  scene.add(pitch)
  let n = 0, runs = 0, t = -1.6, swung = null, hit = null
  const say = () => ui.objective(`Cricket: ${runs} runs, ${BALLS.length - n - (hit ? 1 : 0)} balls left. Get ${RUNS_TO_WIN}.`)
  say()
  return {
    update(dt, input) {
      const flight = BALLS[n]
      t += dt
      you.position.set(crease[0] - 0.75, 0.1 + floor, crease[1])
      you.rotation.y = -0.5
      camera.position.set(crease[0] + 0.9, 2.3 + floor, crease[1] + 4.6)
      ui.prompt(`Press ${ui.actKey} as the ball reaches the bat`)
      if (input.act && t > 0 && swung === null && !hit) swung = t
      const swing = swung === null ? 0 : Math.min(1, (t - swung) / 0.14)
      pose(you, { armsUp: 0.5 + swing * 1.2 })
      bat.position.set(crease[0] - 0.35, 1.15, crease[1] - 0.3)
      bat.rotation.set(-0.5 + swing * 2.1, 0, 0.35)
      pose(bowler, { armsUp: t < 0 ? 3.1 * Math.min(1, (t + 1.6) / 1.4) : 1 })

      if (t < 0) b.position.set(from[0], 2.1, from[1])
      else if (!hit) {
        const k = t / flight // bounces two thirds of the way down
        const y = k < 0.66 ? 2.1 * (1 - (k / 0.66) ** 2) : Math.sin((k - 0.66) * 2.4) * 1.1
        b.position.set(from[0], Math.max(0.1, y) + 0.1, from[1] + (crease[1] - 0.3 - from[1]) * k)
      }
      const late = swung !== null && t >= Math.max(swung, flight), missed = swung === null && t > flight + 0.22
      if (!hit && (late || missed)) {
        const got = runsFor(swung === null ? null : swung - flight)
        hit = { t: 0, got, at: b.position.clone(), side: n % 2 ? 0.5 : -0.4 }
        runs += got
        ui.toast(got === 6 ? 'SIX!' : got === 4 ? 'Four!' : got ? `${got} run${got > 1 ? 's' : ''}` : swung === null ? 'Too late' : swung < flight ? 'Swung early' : 'Swung late')
        say()
      }
      if (hit) {
        hit.t += dt
        const speed = hit.got * 5, k = hit.t
        if (hit.got) b.position.set(hit.at.x + hit.side * speed * k, Math.max(0.2, hit.at.y + hit.got * 2.4 * k - 4.5 * k * k), hit.at.z - speed * k)
        else b.position.z = Math.min(crease[1] + 6, hit.at.z + 12 * k)
        if (hit.t > 2) {
          hit = swung = null
          t = -1.6
          n++
          if (n === BALLS.length || runs >= RUNS_TO_WIN) return { win: runs >= RUNS_TO_WIN, score: runs, text: `${runs} runs` }
          say()
        }
      }
      camera.lookAt(hit?.got ? b.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(from[0], 1 + floor, from[1]))
    },
    end() { scene.remove(pitch) },
  }
}
