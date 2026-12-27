import { travel } from './collide.js'

export const VEHICLES = {
  scooter: { name: 'scooter', top: 14, accel: 5, turn: 2.3, lean: 0.35 },
  bike: { name: 'bike', top: 23, accel: 9, turn: 2, lean: 0.5 },
  car: { name: 'car', top: 25, accel: 7, turn: 1.7, lean: -0.04 },
}
export const VEHICLE_RADIUS = 1

// v: { kind, pos, heading, speed, steer }. Heading 0 faces north and grows to the left.
// Returns how hard it hit a wall, in m/s.
export function drive(v, { gas, steer, brake }, dt, buildings) {
  const spec = VEHICLES[v.kind]
  const slow = amount => { v.speed -= Math.sign(v.speed) * Math.min(Math.abs(v.speed), amount * dt) }
  if (brake) slow(16)
  else if (gas > 0) v.speed += spec.accel * gas * Math.max(0, 1 - v.speed / spec.top) * dt
  else if (gas < 0) v.speed > 0 ? slow(14) : v.speed = Math.max(-4, v.speed + spec.accel * gas * dt)
  else slow(2)

  v.steer += (steer - v.steer) * Math.min(1, dt * 8)
  const grip = Math.max(-1, Math.min(1, v.speed / 5)) * (1 - 0.5 * Math.abs(v.speed) / spec.top)
  v.heading += v.steer * spec.turn * grip * (brake ? 1.5 : 1) * dt

  const fx = -Math.sin(v.heading), fz = -Math.cos(v.heading), want = v.speed * dt
  const to = travel(v.pos, fx * want, fz * want, buildings, VEHICLE_RADIUS)
  const got = (to[0] - v.pos[0]) * fx + (to[1] - v.pos[1]) * fz
  v.pos = to
  if (Math.abs(got) > Math.abs(want) * 0.98) return 0
  const hit = Math.abs(v.speed - got / dt)
  v.speed = got / dt
  return hit
}
