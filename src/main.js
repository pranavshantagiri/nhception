import * as THREE from 'three'
import { inside, nearest, solids, travel } from './collide.js'
import { cutscene } from './cutscene.js'
import { drive, VEHICLES } from './drive.js'
import * as games from './games.js'
import { listen, read } from './input.js'
import { buildRoom } from './indoors.js'
import { person, pose, vehicle } from './models.js'
import { DOOR, inDoor, ROOMS, spawn } from './rooms.js'
import { COURT, CUTS, FOOD, GATE, GROUND, PARKING, PEOPLE, STEPS, VEHICLE_SPOTS } from './story.js'
import { ui } from './ui.js'
import { buildWorld, LIGHT } from './world.js'

const $ = id => document.getElementById(id)
const touch = matchMedia('(pointer: coarse)').matches
const key = (k, button) => touch ? button : k

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
document.body.prepend(renderer.domElement)
listen(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color()
scene.fog = new THREE.Fog(0, 180, 560)
const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 800)
scene.add(new THREE.HemisphereLight(0xdfeeff, 0x8a7a5c, 1.6))
const sun = new THREE.DirectionalLight()
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.3
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, far: 400 })
scene.add(sun, sun.target)
let light
function setLight(name) {
  light = LIGHT[name]
  scene.background.set(light.sky)
  scene.fog.color.set(light.sky)
  sun.color.set(light.sun)
  sun.intensity = light.power
}
setLight('morning')

function resize() {
  renderer.setSize(innerWidth, innerHeight)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
addEventListener('resize', resize)
resize()

function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem('nhce-campus')) ?? {}
    return { step: Math.max(0, Math.min(STEPS.length, Math.trunc(s.step) || 0)), best: { ...s.best } }
  } catch { return { step: 0, best: {} } }
}
const save = loadSave()
function store() {
  try { localStorage.setItem('nhce-campus', JSON.stringify(save)) } catch { /* private window: play on without saving */ }
}

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const facing = (from, to) => Math.atan2(from[0] - to[0], from[1] - to[1])

function start(world) {
  const { meshes, labels } = buildWorld(scene, world)
  const places = [...world.buildings, ...world.pitches].filter(p => p.name)
  const solid = solids(world)
  let room = null // the one you're inside
  const go = (from, dx, dz) => travel(from, dx, dz, room ? room.solid : solid)

  const you = person()
  scene.add(you)
  const stand = (at, face, look) => {
    const p = person(look)
    p.position.set(at[0], 0.1, at[1])
    p.rotation.y = facing(at, face)
    scene.add(p)
  }
  for (const p of Object.values(PEOPLE)) stand(p.at, p.face, { shirt: p.shirt })
  FOOD.drops.forEach((d, i) => stand(go(d.at, 1.8, 0.6), d.at, { shirt: [0xc8553d, 0x5a7d9a, 0x8a9a5b][i] }))

  const vehicles = VEHICLE_SPOTS.map(s => {
    const mesh = vehicle(s.kind)
    mesh.rotation.order = 'YXZ'
    scene.add(mesh)
    return { kind: s.kind, pos: s.at, heading: s.heading, speed: 0, steer: 0, mesh }
  })
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 40, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, fog: false }))
  scene.add(beacon)

  let pos = GATE, y = 0, vy = 0, yaw = 0, pitch = 0.25, speed = 0, stride = 0, stamina = 1, tired = false, sinceLook = 9
  let riding = null, cut = null, cutDone = null, game = null, food = null, step = null, left = null, story = false

  // Story steps
  function place(at, face) {
    riding = null
    pos = at
    y = vy = speed = 0
    you.rotation.y = yaw = facing(at, face)
  }
  function lightFor(i) {
    for (let j = Math.min(i, STEPS.length - 1); j >= 0; j--) if (STEPS[j].cut) return CUTS[STEPS[j].cut].shots.at(-1).light ?? CUTS[STEPS[j].cut].light
  }
  // Inside, positions are measured from the middle of the room. Doors stay shut while a clock is running.
  const built = new Map()
  const doorway = () => !food && left === null && ROOMS.find(r => far(r.door, pos) < DOOR)
  function enter(r) {
    if (!built.has(r)) built.set(r, buildRoom(r))
    room = { ...built.get(r), name: r.name, door: r.door, exit: inDoor(r) }
    pos = spawn(r)
    y = vy = speed = yaw = you.rotation.y = 0
    room.scene.add(you)
  }
  function leave() {
    if (!room) return
    pos = room.door
    room = null
    y = vy = speed = 0
    scene.add(you)
  }
  function clear() {
    leave()
    game?.end()
    game = food = step = left = cut = null
    ui.cut(false)
    ui.play()
    ui.objective('')
  }
  function begin(i, restart = false) {
    clear()
    story = true
    save.step = i
    store()
    if (i >= STEPS.length) return ui.panel('The end', 'You survived Monday. The campus is yours now: ride around and replay the food run, basketball and cricket.', [['Free roam', freeRoam]])
    step = STEPS[i]
    if (step.cut) return playCut(step.cut, () => begin(i + 1))
    setLight(lightFor(i))
    if (restart) {
      place(step.from, step.go ?? [0, 0])
      if (step.ride || step.food) Object.assign(vehicles[0], { pos: VEHICLE_SPOTS[0].at, heading: VEHICLE_SPOTS[0].heading, speed: 0 })
    }
    left = step.limit ?? null
    if (step.food) startFood()
    if (step.game) startGame(step.game)
  }
  function playCut(name, done) {
    const def = CUTS[name]
    place(def.you, def.face)
    ui.cut(true)
    cutDone = done
    cut = cutscene(def, { camera, ui, setLight })
  }
  $('skip').onclick = () => { $('skip').blur(); if (cut) endCut() }
  function endCut() {
    cut = null
    ui.cut(false)
    cutDone()
  }
  function freeRoam() {
    clear()
    story = false
    ui.toast('Free roam')
  }

  function startGame(kind) {
    riding = null
    y = vy = 0
    game = games[kind]({ scene, camera, you, ui })
    game.kind = kind
  }
  function startFood() { food = { i: 0, left: FOOD.limit, care: 100 } }
  const foodStop = () => food.i ? FOOD.drops[food.i - 1] : FOOD.pickup

  function finish(kind, { win, score, text }) {
    const best = save.best[kind]
    if (win && !(best >= score)) save.best[kind] = score
    store()
    const again = story ? () => begin(save.step, true) : () => { clear(); kind === 'food' ? startFood() : startGame(kind) }
    const on = story ? () => begin(save.step + 1) : () => { place(kind === 'hoops' ? COURT : kind === 'cricket' ? GROUND : pos, [0, 0]); freeRoam() }
    ui.panel(win ? 'Done' : 'Not this time', text + (best === undefined ? '' : `\nYour best: ${best}`), win ? [['Carry on', on], ['Play again', again]] : [['Try again', again], ['Free roam', freeRoam]])
  }

  function menu(title = 'Paused') {
    const cont = title === 'Paused'
      ? [['Carry on', ui.play]]
      : save.step > 0 && save.step < STEPS.length ? [['Continue', () => begin(save.step, true)], ['Start again', () => begin(0)]] : [['Start the day', () => begin(0)]]
    const help = touch
      ? 'Left thumb moves, right thumb looks. Push the stick all the way to run.'
      : 'WASD to move, Shift to run, Space to jump or brake, E to use, drag to look, Esc for the menu.'
    ui.panel(title, (title === 'Paused' ? '' : 'One Monday at New Horizon. Get to class, borrow a gaadi, feed the hostel, win the over.\n') + help, [...cont, ['Free roam', freeRoam]])
  }
  $('pause').onclick = () => { $('pause').blur(); menu() }

  // Moving about
  function walk(dt, input) {
    let { x, y: z } = input
    const len = Math.min(1, Math.hypot(x, z)), moving = len > 0.1
    if (stamina <= 0) tired = true
    if (stamina > 0.3) tired = false
    const run = input.run && moving && !tired
    stamina = Math.max(0, Math.min(1, stamina + (run ? -dt / 8 : dt / 5)))
    speed += ((moving ? (run ? 7.5 : 3.6) * len : 0) - speed) * Math.min(1, dt * 10)
    if (moving) {
      const a = Math.atan2(x, z)
      const turn = Math.atan2(Math.sin(yaw + a + Math.PI - you.rotation.y), Math.cos(yaw + a + Math.PI - you.rotation.y))
      you.rotation.y += turn * Math.min(1, dt * 14)
      pos = go(pos, Math.sin(yaw + a) * speed * dt, Math.cos(yaw + a) * speed * dt)
    }
    if (input.act && y === 0) vy = 4.6
    vy -= 13 * dt
    y = Math.max(0, y + vy * dt)
    if (y === 0) vy = 0
    stride += speed * dt * 2.1
    you.position.set(pos[0], 0.1 + y, pos[1])
    pose(you, { swing: y ? 0.7 : Math.sin(stride) * Math.min(0.85, speed * 0.13) })
  }

  function ride(dt, input) {
    const hit = drive(riding, { gas: -input.y, steer: -input.x, brake: input.hold }, dt, solid)
    if (hit > 4) {
      ui.toast('Crash!')
      if (food?.i) food.care = Math.max(0, food.care - Math.round(hit * 2.5))
    }
    pos = riding.pos
    speed = Math.abs(riding.speed)
    you.rotation.y = riding.heading
  }

  function use() {
    if (room) { if (far(pos, room.exit) < DOOR) leave(); return }
    if (riding) {
      if (Math.abs(riding.speed) > 3) return ui.toast('Slow down first')
      const { pos: p, heading: h } = riding
      riding.speed = 0
      riding = null
      pos = go(p, -Math.cos(h) * 1.4, Math.sin(h) * 1.4)
      return
    }
    const v = closest()
    if (v) { riding = v; y = vy = 0; pos = v.pos; return }
    const r = doorway()
    if (r) return enter(r)
    freeSpots.find(s => !story && !food && far(s.at, pos) < 4)?.start()
  }
  const closest = () => vehicles.filter(v => far(v.pos, pos) < 3).sort((a, b) => far(a.pos, pos) - far(b.pos, pos))[0]
  const freeSpots = [
    { at: PARKING, name: 'start a food run', start: startFood },
    { at: COURT, name: 'shoot hoops', start: () => startGame('hoops') },
    { at: GROUND, name: 'play cricket', start: () => startGame('cricket') },
  ]

  // What to do now. Returns the place to go, if there is one.
  function objective(dt) {
    if (food) {
      food.left -= dt
      const stop = foodStop()
      ui.clock(Math.max(0, food.left))
      ui.objective(`${food.i ? `Deliver to ${stop.name}. Biryani ${food.care}%` : `Pick up the food at ${stop.name}`} (${Math.round(far(pos, stop.at))} m)`)
      if (food.left <= 0 || food.care <= 0) {
        const text = food.care <= 0 ? 'The biryani is all over the road.' : 'Too slow. The food went cold.'
        food = null
        finish('food', { win: false, text })
      } else if (far(pos, stop.at) < 5) {
        if (speed > 5) ui.prompt('Stop here')
        else if (++food.i > FOOD.drops.length) {
          const score = Math.round(food.left + food.care)
          const text = `All delivered with ${Math.floor(food.left)} seconds left and ${food.care}% of the biryani. Score: ${score}`
          food = null
          finish('food', { win: true, score, text })
        } else ui.toast(food.i === 1 ? 'Got the food' : 'Delivered')
      }
      return stop.at
    }
    if (left !== null) {
      left -= dt
      ui.clock(Math.max(0, left))
      if (left <= 0) {
        const i = save.step
        ui.panel('Marked absent', 'Nine o\'clock came and went.', [['Try again', () => begin(i, true)], ['Free roam', freeRoam]])
        return
      }
    } else ui.clock(null)
    if (!step) return
    const target = step.go ?? vehicles.find(v => v.kind === step.ride).pos
    ui.objective(`${step.text} (${Math.round(far(pos, target))} m)`)
    if (step.go ? far(pos, target) < 4 : riding?.kind === step.ride) begin(save.step + 1)
    return target
  }

  // Map in the corner
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1400
  const pen = sheet.getContext('2d')
  pen.fillStyle = '#a9a88f'; pen.fillRect(0, 0, 1400, 1400)
  pen.setTransform(2, 0, 0, 2, 700, 700)
  const trace = p => { pen.beginPath(); p.forEach(q => pen.lineTo(...q)) }
  trace(world.campus); pen.fillStyle = '#86a85a'; pen.fill()
  for (const p of world.pitches) { trace(p.p); pen.fillStyle = '#c98f55'; pen.fill() }
  pen.strokeStyle = '#6b5b4b'; pen.lineWidth = 1
  for (const w of world.walls) { trace(w); pen.stroke() }
  pen.lineCap = pen.lineJoin = 'round'
  for (const r of world.roads) { trace(r.p); pen.strokeStyle = '#5f6468'; pen.lineWidth = r.w; pen.stroke() }
  for (const b of world.buildings) { trace(b.p); pen.fillStyle = b.onCampus ? '#fbfaf6' : '#c4c8c6'; pen.fill() }
  const mini = $('map').getContext('2d')
  function drawMap(target) {
    mini.drawImage(sheet, 700 + pos[0] * 2 - 180, 700 + pos[1] * 2 - 180, 360, 360, 0, 0, 280, 280)
    const k = 280 / 180
    const dot = ([x, z], color) => {
      let dx = (x - pos[0]) * k, dz = (z - pos[1]) * k
      const s = Math.min(1, 126 / Math.max(1, Math.abs(dx), Math.abs(dz)))
      mini.beginPath(); mini.arc(140 + dx * s, 140 + dz * s, 9, 0, 7)
      mini.fillStyle = color; mini.fill(); mini.lineWidth = 3; mini.strokeStyle = '#17242c'; mini.stroke()
    }
    for (const v of vehicles) if (far(v.pos, pos) < 85) dot(v.pos, '#2a9d8f')
    if (target) dot(target, '#ffd24a')
    mini.save(); mini.translate(140, 140); mini.rotate(-you.rotation.y)
    mini.beginPath(); mini.moveTo(0, -14); mini.lineTo(10, 11); mini.lineTo(0, 5); mini.lineTo(-10, 11); mini.closePath()
    mini.fillStyle = '#fff'; mini.fill(); mini.stroke(); mini.restore()
  }

  const ray = new THREE.Raycaster(), eye = new THREE.Vector3(), back = new THREE.Vector3()
  function follow(dt, input) {
    sinceLook = input.lookX || input.lookY ? 0 : sinceLook + dt
    yaw -= input.lookX * 0.005
    pitch = Math.max(-0.35, Math.min(1.2, pitch + input.lookY * 0.004))
    if (riding && sinceLook > 1) yaw += Math.atan2(Math.sin(riding.heading - yaw), Math.cos(riding.heading - yaw)) * Math.min(1, dt * 4)
    eye.set(pos[0], 1.9 + y, pos[1])
    back.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    ray.set(eye, back)
    ray.far = riding ? 8 : 6
    const wall = ray.intersectObjects(room ? room.meshes : meshes)[0]
    camera.position.copy(eye).addScaledVector(back, wall ? Math.max(0.6, wall.distance - 0.3) : ray.far)
    camera.position.y = Math.max(0.4, camera.position.y)
    camera.lookAt(eye)
  }

  function play(dt, input) {
    if (input.use) use()
    if (game) return // the use key can start one
    riding ? ride(dt, input) : walk(dt, input)
    follow(dt, input)
    if (room) {
      ui.prompt(far(pos, room.exit) < DOOR ? `${key('E', 'Use')}: go outside` : '')
      ui.actLabel('Jump')
      ui.stamina(stamina)
      ui.place(room.name)
      ui.objective('')
      return
    }
    const near = !riding && closest(), spot = !story && !food && !riding && freeSpots.find(s => far(s.at, pos) < 4)
    const e = key('E', 'Use'), way = !riding && doorway()
    ui.prompt(near ? `${e}: ride the ${VEHICLES[near.kind].name}` : way ? `${e}: go into the ${way.name.toLowerCase()}` : spot ? `${e}: ${spot.name}` : riding && speed < 3 ? `${e}: get off` : '')
    ui.actLabel(riding ? 'Brake' : 'Jump')
    ui.stamina(riding ? 1 : stamina)
    let here = { d: 12, name: '' }
    for (const p of places) {
      const d = inside(pos, p.p) ? 0 : nearest(pos, p.p).d
      if (d < here.d) here = { d, name: p.name }
    }
    ui.place(here.name)
    const target = objective(dt)
    beacon.visible = !!target
    if (target) beacon.position.set(target[0], 20, target[1])
    drawMap(target)
  }

  let last = performance.now()
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.05, (now - last) / 1000), input = read()
    last = now
    if (!ui.open) {
      if (cut) { if (cut(dt, input)) endCut() }
      else if (input.menu) menu()
      else if (game) {
        ui.clock(null)
        ui.place('')
        ui.stamina(1)
        ui.actLabel(game.kind === 'hoops' ? 'Shoot' : 'Swing')
        const { kind } = game, result = game.update(dt, input)
        if (result) { game.end(); game = null; finish(kind, result) }
      } else play(dt, input)
    }
    if (cut || game) beacon.visible = false
    for (const l of labels) l.visible = !cut && !game && l.position.distanceTo(camera.position) > 45
    $('map').hidden = !!game || !!room
    if (cut) { you.position.set(pos[0], 0.1, pos[1]); pose(you, {}) }
    for (const v of vehicles) {
      v.mesh.position.set(v.pos[0], 0.1, v.pos[1])
      v.mesh.rotation.set(0, v.heading, v === riding ? v.steer * VEHICLES[v.kind].lean * Math.min(1, Math.abs(v.speed) / 8) : 0)
    }
    if (riding) {
      you.position.copy(riding.mesh.position).add(back.set(Math.sin(riding.heading) * 0.3, 0, Math.cos(riding.heading) * 0.3))
      you.rotation.z = riding.mesh.rotation.z
      pose(you, { seated: true })
    } else you.rotation.z = 0
    you.visible = riding?.kind !== 'car'
    const c = cut || game ? camera.position : you.position
    sun.target.position.set(c.x, 0, c.z)
    sun.position.set(c.x + light.from[0], light.from[1], c.z + light.from[2])
    renderer.render(room ? room.scene : scene, camera)
  })

  camera.position.set(-130, 75, -190)
  camera.lookAt(0, 0, 0)
  menu('NHCEption')
  // For automated play-throughs, only while developing.
  if (import.meta.env.DEV) window.campus = { view(from, to) { camera.position.set(...from); camera.lookAt(...to); renderer.render(room ? room.scene : scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.85) }, begin, state: () => ({ step: save.step, pos, cut: !!cut, game: game?.kind, food, riding: riding?.kind, heading: riding?.heading, speed, y, room: room?.name }), enter: name => enter(ROOMS.find(r => r.name === name)), move: p => { pos = p; if (riding) riding.pos = p } }
}

fetch('world.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json() })
  .then(start)
  .catch(e => { console.error(e); ui.panel('The campus could not load', 'Check your connection, then try again.', [['Reload', () => location.reload()]]) })
