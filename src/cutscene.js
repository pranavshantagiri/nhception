export const shotAt = (shot, k) => shot.from.map((v, i) => v + (shot.to[i] - v) * k)
export const shotTime = shot => Math.max(2.8, 1.2 + shot.say[1].length * 0.06)

// Plays a list of shots. update() returns true when the last one is over.
export function cutscene(def, { camera, ui, setLight }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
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
    camera.position.set(...shotAt(shot, k * k * (3 - 2 * k)))
    camera.lookAt(...shot.look)
  }
}
