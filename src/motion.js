export const $ = (s, el = document) => el.querySelector(s)
export const add = (parent, tag, attrs = {}, text) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const k in attrs) el.setAttribute(k, attrs[k])
  if (text) el.textContent = text
  parent.append(el)
  return el
}
export const calm = matchMedia('(prefers-reduced-motion: reduce)')
export const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** Run `play` the first time `el` is mostly on screen. */
export const whenSeen = (el, play) => {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && e.intersectionRatio >= 0.45) { io.disconnect(); play() }
  }, { threshold: 0.45 })
  io.observe(el)
}

/** Call draw(0..1) for `ms`. Resolves when finished; `alive()` returning false abandons the run. */
export const tween = (ms, ease, draw, alive = () => true) => new Promise((done) => {
  if (calm.matches) { draw(1); return done() }
  let start
  const tick = (now) => {
    if (!alive()) return
    start ??= now
    const t = clamp((now - start) / ms)
    draw(ease(t))
    t < 1 ? requestAnimationFrame(tick) : done()
  }
  requestAnimationFrame(tick)
})

/** A value that chases `to` like a weight on a spring. */
export const spring = (x, k = 260, c = 24) => ({ x, to: x, v: 0, k, c })
export const jump = (s, x) => { s.x = s.to = x; s.v = 0 }
const settle = (s, dt) => {
  if (calm.matches) { s.x = s.to; s.v = 0; return false }
  for (let left = dt; left > 0; left -= 1 / 240) {
    const h = Math.min(left, 1 / 240)
    s.v += (s.k * (s.to - s.x) - s.c * s.v) * h
    s.x += s.v * h
  }
  if (Math.abs(s.to - s.x) < 0.01 && Math.abs(s.v) < 0.05) { s.x = s.to; s.v = 0; return false }
  return true
}

/** Returns wake(): runs springs and `draw(dt)` each frame until nothing moves. */
export const engine = (springs, draw) => {
  let on = false, last
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000)
    last = now
    let moving = false
    for (const s of springs) moving = settle(s, dt) || moving
    moving = draw(dt) || moving
    if (moving) requestAnimationFrame(tick)
    else on = false
  }
  return () => {
    if (on) return
    on = true
    last = performance.now()
    requestAnimationFrame(tick)
  }
}

/** Pointer position in the drawing's own units. */
export const locate = (svg, e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
