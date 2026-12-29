// Keyboard, mouse and touch, all turned into the same few numbers.
const keys = new Set(), pressed = new Set()
const stick = { id: null, x: 0, y: 0 }
let look = null, dx = 0, dy = 0
const $ = id => document.getElementById(id)

const down = code => { if (!keys.has(code)) pressed.add(code); keys.add(code) }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('button, a')) return
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
  down(e.code)
})
addEventListener('keyup', e => keys.delete(e.code))
addEventListener('blur', () => { keys.clear(); release({ pointerId: stick.id }) })

for (const [id, code] of [['act', 'Space'], ['use', 'KeyE']]) {
  $(id).addEventListener('pointerdown', e => { e.preventDefault(); $(id).setPointerCapture(e.pointerId); down(code) })
  for (const end of ['pointerup', 'pointercancel']) $(id).addEventListener(end, () => keys.delete(code))
}

function release(e) {
  if (e.pointerId === stick.id) {
    Object.assign(stick, { id: null, x: 0, y: 0 })
    $('stick').firstChild.style.transform = ''
    $('stick').hidden = true
  } else if (e.pointerId === look?.id) look = null
}

export function listen(canvas) {
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId)
    pressed.add('Tap')
    if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && stick.id === null) {
      Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 })
      $('stick').style.left = e.clientX + 'px'
      $('stick').style.top = e.clientY + 'px'
      $('stick').hidden = false
    } else look = { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === stick.id) {
      const x = e.clientX - stick.x0, y = e.clientY - stick.y0, k = 1 / Math.max(50, Math.hypot(x, y))
      stick.x = x * k
      stick.y = y * k
      // The stick trails a thumb that goes past its edge, so turning always takes the same small move.
      stick.x0 = e.clientX - stick.x * 50
      stick.y0 = e.clientY - stick.y * 50
      $('stick').style.left = stick.x0 + 'px'
      $('stick').style.top = stick.y0 + 'px'
      $('stick').firstChild.style.transform = `translate(${stick.x * 50}px, ${stick.y * 50}px)`
    } else if (e.pointerId === look?.id) {
      dx += e.clientX - look.x
      dy += e.clientY - look.y
      look.x = e.clientX
      look.y = e.clientY
    }
  })
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)
}

const on = (...codes) => codes.some(c => keys.has(c)) ? 1 : 0

// Call once a frame: presses and look movement are handed over once.
export function read() {
  const x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + stick.x
  const y = on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp') + stick.y
  const now = {
    x, y, lookX: dx, lookY: dy,
    run: on('ShiftLeft', 'ShiftRight') || (stick.id !== null && Math.hypot(x, y) > 0.9),
    hold: on('Space'), act: pressed.has('Space'), use: pressed.has('KeyE'),
    tap: pressed.has('Tap'), menu: pressed.has('Escape'),
  }
  dx = dy = 0
  pressed.clear()
  return now
}
