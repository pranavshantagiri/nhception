// Students going about their day, and Reddy Anna's gangs.
import * as THREE from 'three'
import { ground } from './layout.js'
import { walkTo } from './nav.js'

const STUDENTS = 28, GANGS = 4, GOONS = 5
export const BOSS = 'Reddy Anna'
export const SHOUTS = [
  'Ey! You looked at my chain.',
  'Who gave you permission to walk like that?',
  "I don't know you. That is the problem.",
  'My boys are bored. You will do.',
  'Your bag is red. MY favourite colour is red.',
  'You are standing in my sunlight.',
]
const SHIRTS = [0x2f5d8c, 0xc8553d, 0xe0a526, 0x3c7a4e, 0x7a3fa0, 0xf2f2f2, 0x39424c, 0xd98a6a, 0x5a7d9a, 0x8a9a5b]
const SKINS = [0x8d5f43, 0x7a4e36, 0xa8764f, 0xb98a63], GOLD = 0xf0b92c
const pick = list => list[Math.floor(Math.random() * list.length)]

// Each body part is drawn once for the whole crowd. `swing` parts move with the stride.
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), limb = (w, h) => box(w, h, w).translate(0, -h / 2, 0)
const PARTS = [
  [box(0.44, 0.62, 0.26), 0, 1.12, 0, p => p.shirt],
  [new THREE.SphereGeometry(0.17, 12, 9), 0, 1.62, 0, p => p.skin],
  [new THREE.SphereGeometry(0.185, 12, 6, 0, Math.PI * 2, 0, 1.5), 0, 1.66, 0.03, () => 0x1d1512],
  [limb(0.17, 0.82), -0.12, 0.82, 0, p => p.legs, 1], [limb(0.17, 0.82), 0.12, 0.82, 0, p => p.legs, -1],
  [limb(0.12, 0.62), -0.29, 1.4, 0, p => p.shirt, -1], [limb(0.12, 0.62), 0.29, 1.4, 0, p => p.shirt, 1],
  [box(0.34, 0.44, 0.16), 0, 1.15, 0.22, p => p.bag],
  [new THREE.TorusGeometry(0.15, 0.028, 6, 16).scale(1, 1.35, 1), 0, 1.27, -0.15, p => p.chain],
  [box(0.3, 0.07, 0.05), 0, 1.65, -0.15, p => p.shades],
  [box(0.17, 0.04, 0.04), 0, 1.56, -0.165, p => p.shades],
]

export function crowd(scene, nav) {
  const bot = (pos, look) => ({ pos, heading: Math.random() * 6, speed: 0, stride: Math.random() * 6, size: 1, skin: pick(SKINS), legs: 0x2a3240, ...look })
  const students = Array.from({ length: STUDENTS }, () => ({ ...bot(nav.random([0, 0], 0, 130), { shirt: pick(SHIRTS), bag: pick(SHIRTS) }), pace: 1.1 + Math.random() * 0.7, wait: 0 }))
  const gangs = Array.from({ length: GANGS }, () => {
    const at = nav.random([0, 0], 30, 120), white = { shirt: 0xfdfcf7, legs: 0xf6f3ea, chain: GOLD, shades: 0x111111 }
    return {
      boss: bot(at, { ...white, size: 1.18 }), rest: 0, chase: 0, lost: 0, goal: at,
      goons: Array.from({ length: GOONS }, (_, i) => bot([at[0] + Math.sin(i) * 1.5, at[1] + Math.cos(i) * 1.5], { ...white, legs: 0x23262b })),
    }
  })
  const thugs = gangs.flatMap(g => [g.boss, ...g.goons]), all = [...students, ...thugs]

  const group = new THREE.Group(), colour = new THREE.Color()
  scene.add(group)
  const meshes = PARTS.map(([geometry, , , , paint]) => {
    const m = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial(), all.length)
    all.forEach((p, i) => m.setColorAt(i, colour.set(paint(p) ?? 0)))
    m.castShadow = true
    m.frustumCulled = false
    group.add(m)
    return m
  })
  const root = new THREE.Matrix4(), part = new THREE.Matrix4(), size = new THREE.Vector3(), none = new THREE.Matrix4().makeScale(0, 0, 0)
  function draw(withGangs) {
    all.forEach((p, i) => {
      const hidden = !withGangs && i >= students.length, swing = Math.sin(p.stride) * Math.min(0.85, p.speed * 0.16)
      root.makeRotationY(p.heading).scale(size.setScalar(p.size)).setPosition(p.pos[0], 0.1 + ground(p.pos), p.pos[1])
      PARTS.forEach(([, x, y, z, paint, side], k) => {
        if (hidden || paint(p) === undefined) return meshes[k].setMatrixAt(i, none)
        part.makeRotationX(side ? side * swing : 0).setPosition(x, y, z)
        meshes[k].setMatrixAt(i, part.premultiply(root))
      })
    })
    for (const m of meshes) m.instanceMatrix.needsUpdate = true
  }

  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  function stroll(p, dt) {
    if (p.wait > 0) { p.wait -= dt; p.speed = 0; return }
    if (!p.goal || far(p.pos, p.goal) < 0.5) {
      if (p.goal && Math.random() < 0.3) p.wait = 2 + Math.random() * 5
      p.goal = nav.random(p.pos, 8, 45, true)
    }
    walkTo(p, p.goal, p.pace, dt, nav)
  }

  // Where goon i stands around the boss
  const post = (g, i) => { const a = g.boss.heading + Math.PI + (i - (GOONS - 1) / 2) * 0.75; return [g.boss.pos[0] - Math.sin(a) * 1.9, g.boss.pos[1] - Math.cos(a) * 1.9] }

  function gang(g, dt, you, hunt, events) {
    g.rest -= dt
    const d = you ? far(g.boss.pos, you) : Infinity
    if (you && !g.chase && (hunt || (g.rest <= 0 && d < 13 && nav.clear(g.boss.pos, you)))) {
      g.chase = 0.001
      g.lost = 0
      if (!hunt) events.shout(pick(SHOUTS))
    }
    if (!you) g.chase = 0
    if (g.chase) {
      g.chase += dt
      const pack = [g.boss, ...g.goons]
      g.lost = Math.min(...pack.map(p => far(p.pos, you))) > 26 ? g.lost + dt : 0
      if (!hunt && (g.lost > 2 || g.chase > 25)) { g.chase = 0; g.rest = 12; g.goal = null; return events.escaped() }
      const pace = hunt ? Math.min(7, 4.4 + g.chase * 0.02) : 5
      pack.forEach((p, i) => walkTo(p, you, i ? pace + 0.12 * i : pace, dt, nav))
      // Keep them from standing inside each other
      for (const a of pack) for (const b of pack) {
        const gap = far(a.pos, b.pos)
        if (a === b || gap > 0.7 || gap === 0) continue
        const to = [a.pos[0] + (a.pos[0] - b.pos[0]) / gap * dt * 2, a.pos[1] + (a.pos[1] - b.pos[1]) / gap * dt * 2]
        if (nav.open(to)) a.pos = to
      }
      if (pack.some(p => far(p.pos, you) < 1.1)) { for (const o of gangs) { o.chase = 0; o.rest = 15; o.goal = null } events.caught() }
      return
    }
    if (!g.goal || far(g.boss.pos, g.goal) < 0.6) g.goal = nav.random(g.boss.pos, 12, 50, true)
    walkTo(g.boss, g.goal, 1.2, dt, nav)
    g.goons.forEach((p, i) => { const to = post(g, i), d = far(p.pos, to); walkTo(p, d < 0.3 ? p.pos : to, Math.min(4, 0.6 + d), dt, nav) })
  }

  return {
    // you: where the player is, or null when they can't be bothered. gangs: whether Reddy Anna is about.
    update(dt, { you = null, gangs: out = false, hunt = false }, events) {
      for (const p of students) stroll(p, dt)
      if (out) for (const g of gangs) gang(g, dt, you, hunt, events)
      draw(out)
    },
    // Starts every gang the same distance away, for Reddy Anna mode.
    surround(at) {
      for (const g of gangs) {
        const p = nav.random(at, 55, 95)
        Object.assign(g, { chase: 0, rest: 0, goal: null })
        for (const b of [g.boss, ...g.goons]) Object.assign(b, { pos: p.map(v => v + Math.random() - 0.5), leg: null })
      }
    },
    calm() { for (const g of gangs) Object.assign(g, { chase: 0, rest: 8, goal: null }) },
    bosses: () => gangs.map(g => g.boss.pos),
    chasing: () => gangs.some(g => g.chase),
    show(on) { group.visible = on },
  }
}
