// data/osm.json (from data/query.overpass) -> public/world.json, in metres. +x east, +z south.
import { readFileSync, writeFileSync } from 'node:fs'
import { inside } from './src/collide.js'

const CAMPUS = 672512845
const DRIVE = 1070107457 // service road inside the campus, where you start
const { elements } = JSON.parse(readFileSync('data/osm.json', 'utf8'))
const campusWay = elements.find(e => e.id === CAMPUS)
const { minlat, maxlat, minlon, maxlon } = campusWay.bounds
const lat0 = (minlat + maxlat) / 2, lon0 = (minlon + maxlon) / 2
const mLat = 110600, mLon = 111320 * Math.cos(lat0 * Math.PI / 180)
const r = n => Math.round(n * 100) / 100
const pts = e => e.geometry.map(p => [r((p.lon - lon0) * mLon), r((lat0 - p.lat) * mLat)])
const centre = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length)

// Guessed floors. Real counts for campus blocks go in FLOORS, keyed by OSM way id.
const FLOORS = {}
const GUESS = { college: 5, dormitory: 6, office: 8, commercial: 6, apartments: 6, temple: 1 }
const WIDTH = { trunk: 11, primary: 9, secondary: 8, tertiary: 7, residential: 6, unclassified: 6, service: 5 }

const campus = pts(campusWay)
const buildings = [], roads = [], pitches = []
for (const e of elements) {
  const t = e.tags ?? {}
  if (e.type !== 'way' || !e.geometry) continue
  if (t.building) {
    const p = pts(e)
    const floors = FLOORS[e.id] ?? (Number(t['building:levels']) || GUESS[t.building] || 3)
    buildings.push({
      id: e.id, name: t.name, kind: t.amenity === 'library' ? 'library' : t.building,
      onCampus: inside(centre(p), campus), h: Number(t.height) || floors * 3.5, p,
      box: [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))],
    })
  } else if (t.highway && !t.tunnel && !['construction', 'proposed', 'platform', 'corridor', 'steps'].includes(t.highway)) {
    roads.push({ w: WIDTH[t.highway.replace('_link', '')] ?? 2, p: pts(e) })
  } else if (t.leisure === 'pitch') {
    pitches.push({ name: t.name ?? (t.sport ? undefined : 'Sports ground'), sport: t.sport, p: pts(e) })
  }
}
const drive = pts(elements.find(e => e.id === DRIVE))
const spawn = drive[Math.floor(drive.length / 2)]
writeFileSync('public/world.json', JSON.stringify({ campus, spawn, buildings, roads, pitches }))
console.log(`${buildings.length} buildings (${buildings.filter(b => b.onCampus).length} on campus), ${roads.length} roads, spawn ${spawn}`)
