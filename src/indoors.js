import * as THREE from 'three'
import { block } from './collide.js'
import { mat, person } from './models.js'
import { corners, obstacles, shell } from './rooms.js'
import { sign } from './world.js'

// Every box in a room is one shape drawn many times, so a full library costs a handful of draws.
function many(scene, geometry, material, list) {
  if (!list.length) return
  const m = new THREE.InstancedMesh(geometry, material, list.length), o = new THREE.Object3D(), colour = new THREE.Color()
  list.forEach((p, i) => {
    o.position.set(p.x, (p.y ?? 0) + p.h / 2, p.z)
    o.rotation.y = p.turn ?? 0
    o.scale.set(p.w, p.h, p.d)
    o.updateMatrix()
    m.setMatrixAt(i, o.matrix)
    m.setColorAt(i, colour.set(p.c))
  })
  m.frustumCulled = false
  scene.add(m)
  return m
}

export function buildRoom(room) {
  const scene = new THREE.Scene(), [w, d, h] = room.size
  scene.background = new THREE.Color(0x14181c)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xeeeae2, 2.4))
  const lamp = new THREE.DirectionalLight(0xfff4e0, 1)
  lamp.position.set(3, 10, 6)
  scene.add(lamp)

  const box = new THREE.BoxGeometry(), paint = mat(0xffffff)
  const big = [...shell(room),
    { x: 0, z: 0, w, d, h: 0.1, y: -0.1, c: room.floor }, { x: 0, z: 0, w, d, h: 0.1, y: h, c: 0xf4f2ec },
    ...room.pieces.filter(p => !p.round && !p.glow && (p.y ?? 0) < 1 && p.h > 1.9)]
  const walls = many(scene, box, paint, big)
  many(scene, box, paint, room.pieces.filter(p => !p.round && !p.glow && !big.includes(p)))
  many(scene, new THREE.CylinderGeometry(0.5, 0.5, 1, 20), paint, room.pieces.filter(p => p.round))
  many(scene, box, new THREE.MeshBasicMaterial(), room.pieces.filter(p => p.glow))
  for (const s of [...room.signs, { text: 'EXIT', x: 0, y: 2.55, z: d / 2 - 0.03, w: 1, h: 0.3, back: '#1f7a45', turn: Math.PI }]) {
    const m = sign(s.text, s)
    m.position.set(s.x, s.y, s.z)
    m.rotation.y = s.turn ?? 0
    scene.add(m)
  }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.3), mat(0x8a5a3a))
  door.position.set(0, 1.15, d / 2 - 0.02)
  door.rotation.y = Math.PI
  scene.add(door)
  for (const p of room.people) {
    const g = person({ shirt: p.shirt })
    g.position.set(p.x, p.y ?? 0, p.z)
    g.rotation.y = p.turn
    scene.add(g)
  }
  return { scene, meshes: [walls], solid: obstacles(room).map(p => block(corners(p), p.h)) }
}
