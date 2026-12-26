import { $, add, calm, clamp, engine, jump, locate, spring, tween, wait, whenSeen } from './motion.js'

const linear = (t) => t

/* Search: rewrite a vague line on a page and see which brands the AI recommends. The racket's specs are real; its page wording and all counts are invented. */
{
  const fig = $('#fig-search'), svg = $('svg', fig), note = $('[data-note]', fig), another = $('[data-act]', fig)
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
  let q = 0, touched = false, status = 'Choose a line to make it specific.'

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
    const gain = l && questions[q].gain[l.i]
    const n = l && !l.on ? us.n + questions[q].gain[l.i] : 0
    us.dots.forEach((d, i) => d.classList.toggle('maybe', i >= us.n && i < n))
    note.textContent = !l ? status
      : l.on ? 'Undo this edit.'
      : `Wilson would appear in ${gain} more ${gain === 1 ? 'answer' : 'answers'}.`
  }

  const type = async (l, to) => {
    const me = ++l.job
    const set = (a, b) => { l.text[0].textContent = a; l.text[1].textContent = b }
    if (!calm.matches) {
      let [a, b] = l.text.map((t) => t.textContent)
      while (a || b) {
        if (b) b = b.slice(0, -3); else a = a.slice(0, -3)
        set(a, b)
        await wait(10)
        if (me !== l.job) return false
      }
      const whole = to.join('\n')
      for (let i = 1; i < whole.length; i += 2) {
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

  for (const event of ['pointerenter', 'pointerdown', 'focusin']) {
    fig.addEventListener(event, () => { touched = true }, { once: true })
  }
  for (const l of lines) {
    l.el.addEventListener('focus', () => { if (l.el.matches(':focus-visible')) preview(l) })
    l.el.addEventListener('blur', () => preview())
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
    if (!touched && !calm.matches && !fig.matches(':hover, :focus-within')) flip(lines[0]) // make one edit, to show what editing does
  })
}

/* Both examples share a clock and lane speeds. The picks illustrate the
   paper's reported bias, not a live inference or a specific trial. */
{
  const fig = $('#fig-world'), svg = $('svg', fig)
  const slider = $('input', fig), clock = $('[data-time]', fig), replay = $('[data-replay]', fig)
  const start = 64, unit = 72, duration = 2000
  let run = 0, at = 0
  add(svg,'text',{x:40,y:45,class:'instruction'},'Which ball is faster?')
  add(svg,'text',{x:600,y:44,class:'quiet','text-anchor':'end'},'Illustration')
  add(svg,'path',{d:'M40 257H600',class:'floor'})
  const balls = ['Blue on top', 'Colors swapped'].flatMap((label, race) => {
    const y = 97 + race * 198
    add(svg,'text',{x:40,y,class:'quiet'},label)
    add(svg,'text',{x:600,y,'text-anchor':'end',class:race ? 'wrong' : 'right'},
      race ? 'AI picks blue · wrong' : 'AI picks blue · correct')
    for (let i = 0; i <= 6; i++) {
      const x = start + unit * i
      add(svg,'path',{d:`M${x} ${y+22}v122`,class:i ? 'guide' : 'guide start'})
    }
    return [6,3].map((metres,lane) => {
      const cy = y + 51 + lane * 66
      const color = lane === race ? 'var(--blue)' : 'var(--green)'
      add(svg,'path',{d:`M${start} ${cy}h${unit*6}`,class:'floor'})
      const trail = add(svg,'line',{x1:start,y1:cy,y2:cy,stroke:color,class:'trail'})
      const ball = add(svg,'g',{class:'ball'})
      add(ball,'circle',{r:32,fill:'transparent'})
      add(ball,'circle',{r:27,class:'halo'})
      add(ball,'circle',{r:21,fill:color})
      const spoke = add(ball,'path',{d:'M0 -21V21',class:'spoke'})
      const distance = add(svg,'text',{x:600,y:cy+8,'text-anchor':'end',class:'distance'})
      return {ball,spoke,trail,metres,cy,distance}
    })
  })
  function place(t) {
    at = t
    balls.forEach(({ball,spoke,trail,metres,cy,distance}) => {
      const d = unit * metres * t
      ball.setAttribute('transform',`translate(${start + d} ${cy})`)
      spoke.setAttribute('transform',`rotate(${d / 21 * 180 / Math.PI})`)
      trail.setAttribute('x2',start + d)
      distance.textContent = +(metres*t).toFixed(1) + ' m'
    })
    slider.value = Math.round(t*200)
    clock.textContent = (2*t).toFixed(1) + ' s'
    slider.setAttribute('aria-valuetext', `${clock.textContent}. Both races: top ${balls[0].distance.textContent}, bottom ${balls[1].distance.textContent}.`)
  }
  function play() {
    const id = ++run
    place(0)
    tween(duration,linear,place,()=>run===id)
  }
  slider.addEventListener('input',()=>{ run++; place(Number(slider.value)/200) })
  replay.addEventListener('click',play)
  balls.forEach(({ball,metres})=>{
    let held
    ball.addEventListener('pointerdown',e=>{
      if (e.button) return
      run++
      held = {x:locate(svg,e).x,t:at,moved:false}
      ball.setPointerCapture(e.pointerId)
    })
    ball.addEventListener('pointermove',e=>{
      if (!held) return
      const dx = locate(svg,e).x - held.x
      if (Math.abs(dx)>4) held.moved = true
      if (held.moved) place(clamp(held.t + dx/(metres*unit)))
    })
    ball.addEventListener('pointerup',()=>{ if (held && !held.moved) play(); held = null })
    ball.addEventListener('pointercancel',()=>{held=null})
  })
  place(1)
  whenSeen(fig, () => { if (!run) play() })
}

/* A literal translation compiles but fails on the same input. */
{
  const fig = $('#fig-code'), go = $('[data-act]',fig)
  const original = new Map()
  for (const selector of ['[data-version]', '[data-expr]', '[data-result]', '[data-note]', '.explain', '[data-act]']) {
    const el = $(selector, fig)
    original.set(el, el.textContent)
  }
  go.addEventListener('click', () => {
    const fixed = fig.classList.toggle('fixed')
    if (!fixed) {
      original.forEach((text, el) => { el.textContent = text })
      return
    }
    $('[data-version]',fig).textContent = 'Revised Java translation'
    $('[data-expr]',fig).textContent = 'players[players.length - 1]'
    $('[data-result]',fig).textContent = 'Serena'
    $('[data-note]',fig).textContent = 'Same result'
    $('.explain',fig).textContent = 'Java counts from zero. With three players, the last spot is 3 − 1 = 2. Both programs now return Serena.'
    go.textContent = 'Show first attempt'
  })
}
