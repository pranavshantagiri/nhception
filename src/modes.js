// The special modes. Real people here are friendly fan parodies: no photos, no voices,
// no real quotes, and nothing about their lives. Each has one job in the game and does it badly.
import * as THREE from 'three'
import { add, person, pose } from './models.js'
import { ground } from './layout.js'
import { walkTo } from './nav.js'
import { CLASS, COURT, GROUND, MUNCH } from './story.js'

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1])
const TEMPLE = [-94, 78], LIBRARY = [32, 88.1], HOSTEL = [68, 50]
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)

export const SLIDES = [
  { at: CLASS, name: 'Bose Block' }, { at: COURT, name: 'the basketball court' }, { at: MUNCH, name: 'Munch' }, { at: LIBRARY, name: 'the library' },
  { at: TEMPLE, name: 'the temple lawn' }, { at: GROUND, name: 'the sports ground' }, { at: [-38.1, 71.7], name: 'Shivaji Block' },
]
export const CARD_SPOTS = [{ at: MUNCH, name: 'Munch' }, { at: TEMPLE, name: 'the temple lawn' }, { at: LIBRARY, name: 'the library' }]
export const HOME = HOSTEL
const HOLD = 4 // seconds to present one slide

// q, then the confident, honest and terrible answers
export const QUESTIONS = [
  ['Tell me about yourself. In one sentence.', 'I build things and I show up. Mostly on time.', "I'm still working that out.", 'Myself... so basically... myself.'],
  ['What is stopping you from speaking on stage?', 'Nothing. Give me the mic.', 'I get nervous, but I want to try.', 'My battery is low.'],
  ['Sell me this pen.', 'Sign your first deal with it. Then thank me.', "Honestly, it's a normal pen.", 'It is pen. It has blue.'],
  ['Where do you see yourself in five years?', 'Asking someone else this question.', 'I hope somewhere I like.', 'Backlog exam.'],
  ['Teach me one thing in ten seconds.', 'Breathe out before you speak. It slows you down.', 'I only know half of it, sorry.', 'Teach means... teaching.'],
  ['What did you fail at this week?', 'A viva. I asked for another go and passed.', 'I missed a deadline. I told them late.', 'I never fail. I only get marks less.'],
  ['Why should anyone listen to you?', "Because I'll be quick, and I mean it.", "I'm not sure they should yet.", 'Because you stopped me.'],
]

// Someone who comes after you. They face the way they run.
function hunter(scene, mesh, at) {
  const bot = { pos: at, heading: 0, speed: 0, stride: 0, mesh }
  scene.add(mesh)
  bot.draw = () => {
    mesh.position.set(bot.pos[0], 0.1 + ground(bot.pos), bot.pos[1])
    mesh.rotation.y = bot.heading
    pose(mesh, { swing: Math.sin(bot.stride) * Math.min(0.85, bot.speed * 0.13) })
  }
  bot.draw()
  return bot
}

function kanye({ scene, nav, ui, from }) {
  const mesh = person({ shirt: 0x17181b, legs: 0x4b4438, skin: 0x5b3b29, bag: null })
  add(mesh, box(0.56, 0.5, 0.36), 0x17181b, 0, 1.2, 0)
  for (let i = 0; i < 4; i++) add(mesh, box(0.36, 0.018, 0.04), 0xf4f4f4, 0, 1.6 + i * 0.03, -0.17) // the slatted glasses
  add(mesh, new THREE.TorusGeometry(0.16, 0.025, 6, 16).scale(1, 1.4, 1), 0xf0b92c, 0, 1.25, -0.2)
  const him = hunter(scene, mesh, nav.random(from, 55, 90)), stops = shuffle(SLIDES.filter(s => far(s.at, from) > 25)).slice(0, 5)
  let n = 0, held = 0, speech = 3, time = 0
  ui.toast('He wants your mic')
  return {
    bot: him,
    update(dt, { pos, speed }) {
      time += dt
      speech -= dt
      if (speech <= 0) walkTo(him, pos, 4.5 + n * 0.35, dt, nav)
      else him.speed = 0
      him.draw()
      if (far(him.pos, pos) < 1.2) return { result: { win: false, text: `Kanye took the mic and won't give it back. You got through ${n} of 5 slides.` } }
      const stop = stops[n], here = far(pos, stop.at) < 4
      if (here && speed < 1) held += dt
      if (held >= HOLD) {
        held = 0
        speech = 9
        if (++n === stops.length) return { result: { win: true, score: Math.max(1, Math.round(400 - time)), text: `Presentation over in ${Math.round(time)} seconds, and nobody interrupted. Full marks. Score: ${Math.max(1, Math.round(400 - time))}` } }
        ui.toast('Slide done. He stopped to make a speech')
      }
      return {
        target: stops[n].at, danger: [him.pos], meter: here && held ? held / HOLD : null, prompt: here ? 'Stand still and present' : '',
        objective: `Slide ${n + 1} of 5: present at ${stops[n].name} (${Math.round(far(pos, stops[n].at))} m). Kanye is ${Math.round(far(him.pos, pos))} m away`,
      }
    },
    end: () => scene.remove(mesh),
  }
}

function rahul({ scene, nav, ui, from }) {
  const mesh = person({ shirt: 0x274b7a, legs: 0x23262b, bag: null })
  const mic = new THREE.Group()
  add(mic, new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), 0x15171a, 0, 0, 0)
  add(mic, new THREE.SphereGeometry(0.07, 10, 8), 0x2b2d31, 0, 0.17, 0)
  mic.position.set(0.29, 1.38, -0.62)
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a1f, fog: false }))
  red.position.set(-0.1, 1.95, 0)
  mesh.add(mic, red)
  const him = hunter(scene, mesh, nav.random(from, 35, 60)), card = Math.floor(Math.random() * 3), checked = new Set(), asked = shuffle(QUESTIONS)
  let left = 150, found = false, sees = false, unseen = 0, calm = 0, called = false, good = 0, goal = null, turn = 0
  const say = text => ui.toast(text)
  const open = () => CARD_SPOTS.filter((_, i) => !checked.has(i))
  const heading = pos => found ? HOME : open().sort((a, b) => far(a.at, pos) - far(b.at, pos))[0].at
  const mode = {
    bot: him, torch: false, act: 'Torch',
    use() {
      if (called) return say('Nobody believes two phone calls')
      called = true
      calm = Math.max(calm, 8)
      say('"Haan Amma, tell me." He waits politely')
    },
    update(dt, { pos, speed, act }) {
      if (act) mode.torch = !mode.torch
      left -= dt
      calm -= dt
      if (left <= 0) return { result: { win: false, text: found ? 'Ten o\'clock. The hostel gate is shut. You had the card in your hand.' : 'Ten o\'clock. No card, no entry. The bench by the temple is quite comfortable.' } }
      const d = far(him.pos, pos), friend = good >= 3
      if (friend) d > 3 ? walkTo(him, pos, 4.5, dt, nav) : him.speed = 0
      else if (calm > 0) him.speed = 0
      else {
        const spotted = nav.clear(him.pos, pos) && d < (mode.torch ? 60 : 40) || speed > 5 && d < 25
        if (spotted && !sees) { sees = true; say('"Excuse me! Bro! Just one question!"') }
        unseen = spotted ? 0 : unseen + dt
        if (sees && unseen > 5) { sees = false; goal = null; say('You lost him') }
        if (!sees && (!goal || far(him.pos, goal) < 1)) goal = nav.random(heading(pos), 4, 18) // he guesses where you're going
        walkTo(him, sees ? pos : goal, sees ? 6.3 : 4, dt, nav)
        if (d < 1.5) {
          const [q, ...answers] = asked[turn++ % asked.length], order = shuffle([0, 1, 2])
          sees = false
          goal = null
          ui.ask('Just one question', `${q}\n\nTen seconds.`, order.map(i => answers[i]), 10, i => {
            const kind = i < 0 ? 2 : order[i]
            calm = kind ? 8 : 25
            left -= [0, 15, 30][kind]
            if (!kind) good++
            say(kind === 0 ? good === 3 ? '"Three out of three! Come, I\'ll walk you home."' : '"THAT is confidence. Go, bro."' : kind === 1 ? '"Good. Now louder." 15 seconds gone' : '"Again, with confidence." 30 seconds gone')
          })
        }
      }
      him.draw()
      mesh.userData.arms[1].rotation.x = 1.45 // mic out
      red.visible = !friend
      if (!found) CARD_SPOTS.forEach((s, i) => {
        if (checked.has(i) || far(pos, s.at) > 4) return
        checked.add(i)
        if (i === card) { found = true; say('Got your ID card') } else say('Not here')
      })
      else if (far(pos, HOME) < 5) return { result: { win: true, score: Math.round(left) + good * 20, text: `${friend ? 'He walked you to the door himself, waved, and said "Tomorrow, stage."' : 'The guard looks at your ID. "This photo is you?" It was a bad day.'}\nScore: ${Math.round(left) + good * 20}` } }
      const target = heading(pos)
      return {
        clock: left, target, danger: sees || friend ? [him.pos] : [],
        prompt: sees && !called ? 'use' : '',
        objective: found ? `Get to Shaheed Bhagat Singh Block before ten (${Math.round(far(pos, HOME))} m)` : `Find your ID card: ${open().map(s => s.name).join(', ')}`,
      }
    },
    end: () => scene.remove(mesh),
  }
  return mode
}

function reddy({ crowd, ui, from }) {
  let time = 0
  crowd.surround(from)
  ui.toast('Every gang on campus. No reason.')
  return {
    hunt: true,
    caught: () => ({ win: time >= 60, score: Math.floor(time), text: `Reddy Anna's boys caught you after ${Math.floor(time)} seconds.${time >= 60 ? ' He respects that. Slightly.' : ' Last a full minute and he might respect you.'}` }),
    update(dt) {
      time += dt
      return { danger: crowd.bosses(), objective: `Stay away from Reddy Anna. ${Math.floor(time)} seconds` }
    },
    end() {},
  }
}

export const MODES = {
  rahul: { title: 'Rahul Basavaraj mode', line: "Nearly ten at night. You've lost your ID card, and a man with a mic has just one question.", light: 'night', colour: '#ff5a4d', from: GROUND, start: rahul },
  kanye: { title: 'Kanye mode', line: 'Present five slides around campus before Kanye takes your mic.', light: 'evening', colour: '#f59a4a', from: [-31, -76], gaadi: true, start: kanye },
  reddy: { title: 'Reddy Anna mode', line: 'White shirts, gold chains, twenty goons, no reason. How long can you last?', light: 'noon', colour: '#f0b92c', from: [-45, 14.5], face: CLASS, start: reddy },
}
