import { $, add, calm, clamp, engine, jump, locate, spring, tween, wait, whenSeen } from './motion.js'

const linear = (t) => t
const inOut = (t) => t * t * (3 - 2 * t)

/* Search: rewrite a vague line on a page and see which brands the AI recommends. The racket's specs are real; its page wording and all counts are invented. */
{
  const fig = $('#fig-search'), svg = $('svg', fig), note = $('[data-note]', fig), another = $('[data-act]', fig)
  const mouse = matchMedia('(hover: hover)').matches
  const US = 'Wilson'
  const lines = [
    { vague: ['Easy to swing.'], exact: ['Weighs 280 g,', 'light for a beginner.'] },
    { vague: ['Great for spin.'], exact: ['An open 16 × 19', 'string pattern.'] },
    { vague: ['Feels comfortable.'], exact: ['A frame that flexes,', 'easy on the arm.'] },
  ].map((l, i) => ({ ...l, i, on: false, y: 150 + i * 102, job: 0, reach: spring(0, 130, 20) }))
  // `gain`: how many more answers name Wilson once each line is specific
  const questions = [
    { ask: 'Which tennis racket should I learn with?', about: 'learning', gain: [4, 1, 3], rivals: { Head: 8, Babolat: 6, Yonex: 4 } },
    { ask: 'Which racket gives me the most spin?', about: 'spin', gain: [3, 4, 1], rivals: { Babolat: 8, Head: 6, Yonex: 3 } },
    { ask: 'Which racket is easiest on my elbow?', about: 'comfort', gain: [1, 2, 4], rivals: { Yonex: 8, Babolat: 5, Head: 4 } },
  ]
  const ordinal = ['1st', '2nd', '3rd', 'last']
  let q = 0, touched = false, status = `${mouse ? 'Click' : 'Tap'} a line to make it specific.`

  /** Score every brand; what Wilson gains, the others lose. */
  const tally = (on) => {
    const { gain, rivals } = questions[q]
    const won = lines.reduce((sum, l) => sum + (on(l) ? gain[l.i] : 0), 0)
    return [[US, 1 + won], ...Object.entries(rivals).map(([name, base]) => [name, base * (1 - won * 0.052)])]
      .map(([name, raw]) => ({ name, raw, n: Math.round(raw) }))
      .sort((a, b) => b.n - a.n || (b.name === US) - (a.name === US) || b.raw - a.raw)
  }

  const title = add(svg, 'text', { x: 40, y: 54, class: 'quiet ask' })
  const threads = add(svg, 'g')
  add(svg, 'rect', { x: 40, y: 84, width: 244, height: 380, class: 'sheet' })
  add(svg, 'text', { x: 58, y: 123, class: 'brandpage' }, `${US} Clash 100L`)
  add(svg, 'text', { x: 352, y: 101, class: 'head' }, 'Times named in 10 answers')

  const rowY = (rank) => 150 + rank * 88
  const rows = ['Babolat', 'Head', 'Yonex', US].map((name) => {
    const el = add(svg, 'g', { class: name === US ? 'brand us' : 'brand' })
    add(el, 'text', { x: 352, y: 0, class: 'name' }, name)
    const count = add(el, 'text', { x: 600, y: 0, 'text-anchor': 'end', class: 'name' })
    const dots = Array.from({ length: 10 }, (_, i) =>
      add(el, 'path', { d: `M${359 + i * 26} 19l7 7l-7 7l-7 -7Z`, class: 'dot', style: `transition-delay:${i * 28}ms` }))
    return { name, el, count, dots, y: spring(rowY(0), 190, 21) }
  })
  const us = rows[3]

  for (const l of lines) {
    l.path = add(threads, 'path', { class: 'thread' })
    l.el = add(svg, 'g', { class: 'line', tabindex: 0, role: 'button' })
    add(l.el, 'rect', { x: 46, y: l.y - 4, width: 232, height: 98 })
    if (l.i) add(l.el, 'path', { d: `M58 ${l.y - 5}H266`, class: 'rule' })
    add(l.el, 'path', { d: `M65 ${l.y + 27}l7 7l-7 7l-7 -7Z`, class: 'tick' })
    l.text = [0, 1].map((k) => add(l.el, 'text', { x: 84, y: l.y + 41 + k * 27 }))
    l.text[0].textContent = l.vague[0]
  }

  const wake = engine([...rows.map((r) => r.y), ...lines.map((l) => l.reach)], () => {
    for (const r of rows) r.el.setAttribute('transform', `translate(0 ${r.y.x})`)
    for (const l of lines) {
      const from = l.y + 34, to = us.y.x - 9, t = clamp(l.reach.x / 100)
      l.path.setAttribute('d', `M284 ${from}C318 ${from} 306 ${to} 342 ${to}`)
      l.path.setAttribute('pathLength', 1)
      l.path.setAttribute('stroke-dasharray', `${t} 2`)
      l.path.style.visibility = t > 0.01 ? '' : 'hidden'
    }
  })

  const draw = (place) => {
    const order = tally((l) => l.on)
    order.forEach(({ name, n }, rank) => {
      const r = rows.find((o) => o.name === name)
      r.n = n
      r.rank = rank
      if (place) jump(r.y, rowY(rank))
      else r.y.to = rowY(rank)
      r.count.textContent = n
      r.dots.forEach((d, i) => d.classList.toggle('full', i < n))
    })
    for (const l of lines) {
      l.reach.to = l.on ? 100 : 0
      l.path.setAttribute('stroke-width', 0.9 + questions[q].gain[l.i] * 0.75)
      l.el.setAttribute('aria-pressed', l.on)
      l.el.setAttribute('aria-label', `${l.vague[0]} Make specific: ${l.exact.join(' ')}`)
    }
    wake()
  }

  /** Outline the answers a rewrite would win, before making it. */
  const preview = (l) => {
    const n = l && !l.on ? us.n + questions[q].gain[l.i] : 0
    us.dots.forEach((d, i) => d.classList.toggle('maybe', i >= us.n && i < n))
    note.textContent = !l ? status
      : l.on ? 'Click to make it vague again.'
      : `Rewriting this would add ${questions[q].gain[l.i]}.`
  }

  const type = async (l, to) => {
    const me = ++l.job
    const set = (a, b) => { l.text[0].textContent = a; l.text[1].textContent = b }
    if (!calm.matches) {
      let [a, b] = l.text.map((t) => t.textContent)
      while (a || b) {
        if (b) b = b.slice(0, -3); else a = a.slice(0, -3)
        set(a, b)
        await wait(14)
        if (me !== l.job) return false
      }
      const whole = to.join('\n')
      for (let i = 1; i <= whole.length; i++) {
        const [x, y = ''] = whole.slice(0, i).split('\n')
        set(x, y)
        await wait(15)
        if (me !== l.job) return false
      }
    }
    set(to[0], to[1] ?? '')
    return true
  }

  const flip = async (l) => {
    const want = !l.goal
    l.goal = want
    preview()
    l.el.classList.toggle('on', want)
    if (!(await type(l, want ? l.exact : l.vague))) return
    if (l.on === want) return
    const was = us.rank
    l.on = want
    draw()
    const moved = us.rank < was
    status = !want ? `Vague again. ${US} is named in ${us.n} of 10.`
      : moved ? `${US} moves from ${ordinal[was]} to ${ordinal[us.rank]}.`
      : questions[q].gain[l.i] < 3 ? `Helps a little. They asked about ${questions[q].about}.`
      : `Now ${US} is named in ${us.n} of 10.`
    note.textContent = status
    us.dots.forEach((d) => d.classList.remove('maybe'))
  }

  for (const l of lines) {
    l.el.addEventListener('click', () => { touched = true; flip(l) })
    l.el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      touched = true
      if (!e.repeat) flip(l)
    })
    l.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !!l.goal === l.on) preview(l) })
    l.el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') preview() })
  }
  another.addEventListener('click', async () => {
    touched = true
    q = (q + 1) % questions.length
    title.classList.add('swap')
    await wait(calm.matches ? 0 : 160)
    title.textContent = questions[q].ask
    title.classList.remove('swap')
    draw()
    status = `Same page, new question. ${US} is ${ordinal[us.rank]}.`
    preview()
  })

  title.textContent = questions[q].ask
  note.textContent = status
  draw(true)
  if (!calm.matches) whenSeen(fig, async () => {
    await wait(1600)
    if (!touched) flip(lines[0]) // make one edit, to show what editing does
  })
}

/* World models: three races. The replay marks each ball at equal moments, like a strobe photo. */
{
  const fig = $('#fig-world'), svg = $('svg', fig), note = $('[data-note]', fig), next = $('[data-next]', fig)
  const picks = [...fig.querySelectorAll('[data-pick]')]
  const R = 28, BEATS = 5, TIME = 2400
  // blue and green: [start, distance covered in the same time]
  const rounds = [
    { blue: [68, 382], green: [190, 382], answer: 'same', verdict: 'Equal gaps, so equal speed', yes: 'Right. Some models pick blue.', no: (p) => `Same speed. Some models pick blue${p === 'blue' ? ' too' : ''}.` },
    { blue: [220, 290], green: [68, 442], answer: 'green', verdict: 'Wider gaps, so green is faster', yes: 'Right. Green started behind.', no: () => 'It’s green. It started behind.' },
    { blue: [68, 400], green: [212, 310], answer: 'blue', verdict: 'Wider gaps, so blue is faster', yes: 'Right. Green had a head start.', no: () => 'It’s blue. Green had a head start.' },
  ]
  const title = add(svg, 'text', { x: 40, y: 58, class: 'quiet' })
  const gems = rounds.map((_, i) => add(svg, 'path', { d: `M${548 + i * 22} 42l8 8l-8 8l-8 -8Z`, class: 'score' }))
  const marks = add(svg, 'g')
  const verdict = add(svg, 'text', { x: 320, y: 268, 'text-anchor': 'middle', class: 'fade' })
  const hint = add(svg, 'text', { x: 320, y: 458, 'text-anchor': 'middle', class: 'quiet fade' }, 'Drag a ball to check')
  let round = 0, score = 0, at = 0, run = 0, phase = 'ask'

  const balls = ['blue', 'green'].map((name, i) => {
    const y = 160 + i * 190, color = `var(--${name})`
    add(svg, 'path', { class: 'floor', d: `M40 ${y + R + 1}H600` })
    const el = add(svg, 'g', { class: 'ball' })
    add(el, 'circle', { r: R + 14, style: 'fill:transparent' })
    add(el, 'circle', { r: R + 5, class: 'halo' })
    add(el, 'circle', { r: R, style: `fill:${color}` })
    return { name, y, color, el, spin: add(el, 'path', { d: `M0 ${-R}V${R}`, class: 'spoke' }) }
  })
  svg.append(verdict, hint)

  const place = (t) => {
    at = t
    for (const b of balls) {
      const [from, far] = rounds[round][b.name]
      b.el.setAttribute('transform', `translate(${from + far * t} ${b.y})`)
      b.spin.setAttribute('transform', `rotate(${(far * t / R) * (180 / Math.PI)})`)
    }
  }
  const mark = (k) => {
    for (const b of balls) {
      const [from, far] = rounds[round][b.name], x = from + far * k / BEATS, y = b.y + R + 1
      const g = add(marks, 'g', { class: 'ghost' })
      add(g, 'circle', { cx: x, cy: b.y, r: R, style: `fill:${b.color};stroke:${b.color}` })
      add(marks, 'path', { d: `M${x} ${y - 1}v13`, class: 'gap', style: `stroke:${b.color}` })
      if (k) add(marks, 'path', { d: `M${x - far / BEATS} ${y + 6}H${x}`, class: 'gap', style: `stroke:${b.color};stroke-width:1.5` })
    }
  }
  const ask = async () => {
    const me = ++run, alive = () => me === run
    phase = 'ask'
    marks.replaceChildren()
    verdict.classList.remove('on'); hint.classList.remove('on')
    title.textContent = `Round ${round + 1} of ${rounds.length}`
    note.textContent = 'Which ball is faster?'
    picks.forEach((b) => { b.classList.remove('spare'); b.disabled = false })
    next.classList.add('spare'); next.disabled = true
    place(0)
    if (calm.matches) return
    await wait(350)
    for (let leg = 0; leg < 6 && alive(); leg++) {
      await tween(TIME, linear, (t) => place(leg % 2 ? 1 - t : t), alive)
      await wait(300)
    }
  }
  const pick = async (choice) => {
    if (phase !== 'ask') return
    const me = ++run, alive = () => me === run, r = rounds[round], right = choice === r.answer
    const keyboard = picks.some((b) => b.matches(':focus-visible'))
    phase = 'replay'
    picks.forEach((b) => { b.classList.add('spare'); b.disabled = true })
    if (!calm.matches) note.textContent = 'Watch the gaps.'
    const from = at
    await tween(180 + 320 * from, inOut, (t) => place(from * (1 - t)), alive)
    let beat = 0
    await tween(TIME, linear, (t) => { place(t); while (beat <= BEATS && t >= beat / BEATS - 1e-6) mark(beat++) }, alive)
    if (!alive()) return
    phase = 'done'
    score += right
    gems[round].classList.add('seen')
    gems[round].classList.toggle('right', right)
    verdict.textContent = r.verdict
    verdict.classList.add('on'); hint.classList.add('on')
    const last = round === rounds.length - 1
    note.textContent = right ? r.yes : r.no(choice)
    if (last) title.textContent = `You got ${score} of ${rounds.length}`
    next.textContent = last ? 'Play again' : 'Next round'
    next.classList.remove('spare'); next.disabled = false
    if (keyboard) next.focus()
  }
  picks.forEach((b) => b.addEventListener('click', () => pick(b.dataset.pick)))
  next.addEventListener('click', () => {
    const keyboard = next.matches(':focus-visible')
    round = (round + 1) % rounds.length
    if (!round) { score = 0; gems.forEach((g) => g.classList.remove('seen', 'right')) }
    ask()
    if (keyboard) picks[0].focus()
  })

  for (const b of balls) {
    let held
    b.el.addEventListener('pointerdown', (e) => {
      if (e.button || phase === 'replay') return
      b.el.setPointerCapture(e.pointerId)
      held = { x: locate(svg, e).x, at, moved: false, v: 0, when: e.timeStamp }
    })
    b.el.addEventListener('pointermove', (e) => {
      if (!held) return
      const far = rounds[round][b.name][1], dx = locate(svg, e).x - held.x
      if (!held.moved && Math.abs(dx) < 5) return
      if (!held.moved) { held.moved = true; run++; svg.classList.add('holding') }
      const to = clamp(held.at + dx / far), dt = Math.max(1, e.timeStamp - held.when)
      held.v = 0.6 * held.v + 0.4 * (to - at) / dt
      held.when = e.timeStamp
      place(to)
    })
    const release = (e) => {
      if (!held) return
      const { moved, v, when } = held
      held = null
      svg.classList.remove('holding')
      if (!moved) { if (e.type === 'pointerup') pick(b.name); return }
      if (calm.matches || e.timeStamp - when > 60) return
      // let go mid-swing and both balls roll on, slowing down and bouncing off the ends
      const me = run
      let speed = clamp(v, -0.003, 0.003), last = performance.now()
      const glide = (now) => {
        if (me !== run || held) return
        const dt = Math.min(40, now - last)
        last = now
        let t = at + speed * dt
        if (t < 0 || t > 1) { speed *= -0.45; t = clamp(t) }
        speed *= 0.997 ** dt
        place(t)
        if (Math.abs(speed) > 0.00002) requestAnimationFrame(glide)
      }
      requestAnimationFrame(glide)
    }
    b.el.addEventListener('pointerup', release)
    b.el.addEventListener('pointercancel', release)
  }
  place(0)
  title.textContent = `Round 1 of ${rounds.length}`
  next.classList.add('spare'); next.disabled = true
  whenSeen(fig, () => { if (!run) ask() })
}

/* CoTran: the model tries, a compiler and a comparison check the result, and it tries again. */
{
  const fig = $('#fig-code'), note = $('[data-note]', fig), expr = $('[data-expr]', fig), go = $('[data-act]', fig)
  const attempt = $('[data-attempt]', fig), compiles = $('[data-compiles]', fig), matches = $('[data-matches]', fig)
  const rows = [...fig.querySelectorAll('tbody tr')]
  const attempts = [
    { code: 'n // 2;', java: null, note: 'Java reads // as the start of a comment.' },
    { code: 'n / 2;', java: ['4', '2', '−2'], note: 'Java rounds −2.5 up. Python rounds it down.' },
    { code: 'Math.floorDiv(n, 2);', java: ['4', '2', '−3'], note: 'Now the Java behaves like the Python.' },
  ]
  let at = 0, job = 0, touched = false

  const write = (code) => {
    const i = code.indexOf('//')
    expr.textContent = i < 0 ? code : code.slice(0, i)
    if (i >= 0) { const c = document.createElement('i'); c.textContent = code.slice(i); expr.append(c) }
  }
  const mark = (el, state, text) => { el.dataset.state = state; el.textContent = text }

  const show = async (k, quick = calm.matches) => {
    const me = ++job, a = attempts[k]
    const pause = async (ms) => { if (!quick) await wait(ms); return me === job }
    at = k
    attempt.textContent = `Java, attempt ${k + 1}`
    go.textContent = k < 2 ? 'Try again' : 'Start over'
    mark(compiles, 'wait', 'Checking')
    mark(matches, 'wait', 'Waiting')
    for (const r of rows) { r.dataset.state = 'wait'; r.cells[2].textContent = '' }
    note.textContent = k ? 'The model tries again.' : 'The model writes a first try.'
    if (!quick) {
      expr.classList.add('typing')
      write('')
      for (let i = 1; i <= a.code.length; i++) {
        write(a.code.slice(0, i))
        if (!(await pause(34))) return
      }
      if (!(await pause(450))) return
    }
    write(a.code)
    expr.classList.remove('typing')
    mark(compiles, a.java ? 'yes' : 'no', a.java ? 'Yes' : 'No')
    if (!a.java) mark(matches, 'wait', 'Can’t run it')
    else {
      mark(matches, 'wait', 'Checking')
      for (const [i, r] of rows.entries()) {
        if (!(await pause(380))) return
        r.cells[2].textContent = a.java[i]
        r.dataset.state = a.java[i] === r.cells[1].textContent ? 'yes' : 'no'
      }
      if (!(await pause(300))) return
      mark(matches, k === 2 ? 'yes' : 'no', k === 2 ? 'Yes' : 'No')
    }
    note.textContent = a.note
  }
  go.addEventListener('click', () => { touched = true; show((at + 1) % 3) })
  if (calm.matches) show(2)
  else {
    show(0, true)
    whenSeen(fig, async () => {
      for (const k of [1, 2]) {
        await wait(k === 1 ? 3200 : 5600)
        if (touched) return
        show(k)
      }
    })
  }
}
