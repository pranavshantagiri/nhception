// data/osm.json (from data/query.overpass) -> public/world.json, in metres. +x east, +z south.
import { readFileSync, writeFileSync } from 'node:fs'
import { inside, nearest } from './src/collide.js'
import { lift, shotAt } from './src/cutscene.js'
import { at, ground, local, PAVING, SOLIDS, TREES } from './src/layout.js'
import { COURT, CUTS, FOOD, GROUND, PEOPLE, STEPS, VEHICLE_SPOTS } from './src/story.js'

const CAMPUS = 672512845
const { elements } = JSON.parse(readFileSync('data/osm.json', 'utf8'))
const campusWay = elements.find(e => e.id === CAMPUS)
const { minlat, maxlat, minlon, maxlon } = campusWay.bounds
const lat0 = (minlat + maxlat) / 2, lon0 = (minlon + maxlon) / 2
const mLat = 110600, mLon = 111320 * Math.cos(lat0 * Math.PI / 180)
const r = n => Math.round(n * 100) / 100
const pts = e => e.geometry.map(p => [r((p.lon - lon0) * mLon), r((lat0 - p.lat) * mLat)])
const centre = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length)

// What we know about each block that OpenStreetMap doesn't, keyed by OSM way id.
// floors: counted from photos. No floors here means the height is still a guess.
const KNOWN = {
  348082914: { name: 'Netaji Subhash Chandra Bose Block', floors: 4 },
  672510192: { name: 'Indian Bank', floors: 1.4, face: 'white' },
  672510453: { name: 'Sardar Vallabhbhai Patel Block', floors: 4 },
  672510083: { name: 'Chhatrapati Shivaji Block', floors: 6, face: 'grey' },
  1070107458: { name: 'Rani Chennamma Block' },
  1070107459: { name: 'Jhansi Rani Block' },
  672517660: { name: 'Shaheed Bhagat Singh Block', floors: 5 },
  672517539: { name: 'Sir M Visvesvaraya Block', floors: 4 },
  672510640: { name: 'Swami Vivekananda Block' },
  672510665: { name: 'Amar Hemu Kalani Block', floors: 4 },
  672517239: { name: 'Amar Jawan Block', floors: 5 },
}
const GUESS = { college: 5, dormitory: 6, office: 8, commercial: 6, apartments: 6, temple: 1 }
const WIDTH = { trunk: 11, primary: 9, secondary: 8, tertiary: 7, residential: 6, unclassified: 6, service: 5 }

const campus = pts(campusWay)
const buildings = [], roads = [], pitches = []
for (const e of elements) {
  const t = e.tags ?? {}
  if (e.type !== 'way' || !e.geometry) continue
  if (t.building) {
    const p = pts(e)
    const floors = KNOWN[e.id]?.floors ?? (Number(t['building:levels']) || GUESS[t.building] || 3)
    buildings.push({
      id: e.id, name: KNOWN[e.id]?.name ?? t.name, face: KNOWN[e.id]?.face, kind: t.amenity === 'library' ? 'library' : t.building,
      onCampus: inside(centre(p), campus), h: Number(t.height) || floors * 3.5, p,
    })
  } else if (t.highway && !t.tunnel && !['construction', 'proposed', 'platform', 'corridor', 'steps'].includes(t.highway)) {
    roads.push({ w: WIDTH[t.highway.replace('_link', '')] ?? 2, p: pts(e) })
  } else if (t.leisure === 'pitch') {
    pitches.push({ name: t.name ?? (t.sport ? undefined : 'Sports ground'), sport: t.sport, p: pts(e) })
  }
}
// Not on OpenStreetMap. Placed by eye from the tour videos: beside the walk along the ground, next to Patel Block.
buildings.push({ id: 'munch', name: 'Munch', kind: 'kiosk', onCampus: true, h: 3.4, p: [[50, -10.6], [57.4, -10.6], [57.4, -5.2], [50, -5.2]].map(q => at(...q).map(r)) })

// The campus wall, in short pieces, left open wherever a road or path goes through.
const toRoad = p => Math.min(...roads.map(q => nearest(p, [...q.p, ...q.p.slice(1, -1).reverse()]).d - q.w / 2))
const walls = []
campus.slice(1).forEach((b, i) => {
  const a = campus[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)
  const at = k => [0, 1].map(j => r(a[j] + (b[j] - a[j]) * k / n))
  for (let k = 0; k < n; k++) {
    const mid = at(k + 0.5)
    if (toRoad(mid) > 3 && !buildings.some(q => inside(mid, q.p) || nearest(mid, q.p).d < 1)) walls.push([at(k), at(k + 1)])
  }
})

// Trees. The ones in layout.js were seen in the videos. A few more fill the gaps, in made-up spots.
// All are kept away from doors, story places and camera shots.
const keepClear = [COURT, GROUND, ...STEPS.flatMap(s => [s.go, s.from]), ...FOOD.drops.map(d => d.at), FOOD.pickup.at, ...VEHICLE_SPOTS.map(v => v.at), ...Object.values(PEOPLE).map(p => p.at)].filter(Boolean)
const views = Object.values(CUTS).flatMap(c => c.shots.map(s => [s, ground(c.you)])).flatMap(([s, rise]) => [0, 0.5, 1].flatMap(k => {
  const from = lift(shotAt(s, k), rise), look = lift(s.look, rise)
  return Array.from({ length: 40 }, (_, i) => from.map((v, j) => v + (look[j] - v) * i / 40)).filter(p => p[1] < 10 + ground([p[0], p[2]])).map(p => [p[0], p[2]])
}))
// Open lawns in the photos: by the temple, in front of Bose Block, and in the middle.
const lawns = [[-88, 58, 26], [-36, 20, 17], [40, 38, 32], [40, 70, 24]]
const paved = p => PAVING.some(q => inside(local(p), q.p))
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const trees = []
let seed = 7
for (const [a, c, size, kind] of TREES) {
  const p = at(a, c).map(r)
  if (inside(p, campus) && !buildings.some(b => inside(p, b.p) || nearest(p, b.p).d < 1.2) && !keepClear.some(q => far(p, q) < 4) && !views.some(q => far(p, q) < 2.5)) trees.push([...p, r(size), kind])
}
const seen = trees.length
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
for (let i = 0; i < 6000 && trees.length < seen + 25; i++) {
  const p = [r(-125 + random() * 250), r(-150 + random() * 300)]
  if (inside(p, campus) && nearest(p, campus).d > 2 && toRoad(p) > 2 && !SOLIDS.some(s => inside(p, s.p) || nearest(p, s.p).d < 2) && !paved(p)
    && !pitches.some(q => inside(p, q.p)) && !buildings.some(b => inside(p, b.p) || nearest(p, b.p).d < 4)
    && !lawns.some(q => far(p, q) < q[2]) && !keepClear.some(q => far(p, q) < 7) && !views.some(q => far(p, q) < 4) && !trees.some(q => far(p, q) < 6)) trees.push([...p, r(0.8 + random() * 0.6), 0])
}

// The campus's own paths are drawn from src/layout.js instead
writeFileSync('public/world.json', JSON.stringify({ campus, buildings, roads: roads.filter(r => r.p.filter(q => inside(q, campus)).length < 2), pitches, walls, trees }))
console.log(`${buildings.length} buildings (${buildings.filter(b => b.onCampus).length} on campus), ${roads.length} roads, ${walls.length} wall pieces, ${trees.length} trees`)
