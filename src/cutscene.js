import { ground } from './layout.js'

export const shotAt = (shot, k) => shot.from.map((v, i) => v + (shot.to[i] - v) * k)
// Shots are written as if the ground were flat, then lifted to wherever the scene stands.
export const lift = (p, by) => [p[0], p[1] + by, p[2]]
export const shotTime = shot => Math.max(2.8, 1.2 + shot.say[1].length * 0.06)

// Plays a list of shots. update() returns true when the last one is over.
export function cutscene(def, { camera, ui, setLight }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const rise = ground(def.you)
  let i = -1, t = 0
  function next() {
    const shot = def.shots[++i]
    if (!shot) return true
    t = 0
    setLight(shot.light ?? def.light)
    ui.caption(...shot.say)
  }
  next()
  return (dt, input) => {
    t += dt
    const total = shotTime(def.shots[i])
    if ((t > total || (t > 0.3 && (input.act || input.use || input.tap))) && next()) return true
    const shot = def.shots[i], k = still ? 1 : Math.min(1, t / shotTime(shot))
    camera.position.set(...lift(shotAt(shot, k * k * (3 - 2 * k)), rise))
    camera.lookAt(...lift(shot.look, rise))
  }
}
