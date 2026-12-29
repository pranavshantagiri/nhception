const $ = id => document.getElementById(id)
const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text }
let toastTimer

export const ui = {
  actKey: matchMedia('(pointer: coarse)').matches ? 'the round button' : 'Space',
  objective: t => set('objective', t),
  clock: s => set('clock', s === null ? '' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`),
  place: t => set('place', t),
  prompt: t => set('prompt', t),
  actLabel: t => set('act', t),
  stamina(v) { $('stamina').hidden = v >= 1; $('stamina').firstChild.style.width = v * 100 + '%' },
  toast(t) {
    set('toast', t)
    $('toast').style.opacity = 1
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { $('toast').style.opacity = 0 }, 1300)
  },
  meter(v, lo, hi) {
    $('meter').hidden = v === null
    if (v === null) return
    const [zone, needle] = $('meter').children
    zone.style.left = lo * 100 + '%'
    zone.style.width = (hi - lo) * 100 + '%'
    needle.style.left = v * 100 + '%'
  },
  cut(on) { $('cut').hidden = !on; $('hud').hidden = on; $('credit').hidden = on },
  caption(who, line) { set('who', who); set('line', line) },
  // buttons: [[label, action], ...]. Any button closes the panel.
  panel(title, text, buttons) {
    set('title', title)
    set('text', text)
    $('buttons').replaceChildren(...buttons.map(([label, action], i) => {
      const b = document.createElement('button')
      b.textContent = label
      if (i) b.className = 'quiet'
      b.onclick = () => { $('panel').hidden = true; action() }
      return b
    }))
    $('panel').hidden = false
    $('hud').hidden = true
    $('buttons').firstChild?.focus()
  },
  // A question with a time limit. done gets the answer's number, or -1 if time ran out.
  ask(title, text, answers, seconds, done) {
    let timer
    const pick = i => { clearTimeout(timer); $('panel').hidden = true; ui.play(); done(i) }
    ui.panel(title, text, answers.map((a, i) => [a, () => pick(i)]))
    document.activeElement?.blur() // so a held Space or Enter doesn't answer by accident
    timer = setTimeout(() => pick(-1), seconds * 1000)
  },
  // The front screen. cards: [{ title, line, note, colour, look, go }]
  home(cards) {
    $('modes').replaceChildren(...cards.map(({ title, line, note, colour, look, go }) => {
      const b = document.createElement('button')
      b.className = 'mode'
      b.style.setProperty('--c', colour)
      for (const [tag, text] of [['strong', title], ['span', line], ['small', note]]) b.appendChild(document.createElement(tag)).textContent = text
      b.onpointerenter = b.onfocus = look
      b.onclick = () => { $('home').hidden = true; go() }
      return b
    }))
    $('home').hidden = false
    $('hud').hidden = true
  },
  play() { $('hud').hidden = false },
  get atHome() { return !$('home').hidden },
  get open() { return !$('panel').hidden || !$('home').hidden },
}
