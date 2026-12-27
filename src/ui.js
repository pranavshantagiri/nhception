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
  play() { $('hud').hidden = false },
  get open() { return !$('panel').hidden },
}
