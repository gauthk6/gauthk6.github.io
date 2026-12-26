import { $, calm, clamp, tween } from './motion.js'
import './figures.js'

const inOut = (t) => t * t * (3 - 2 * t)
const out = (t) => 1 - (1 - t) ** 4

/* Hero: the photo opens beside the name, then scrolling slides its edge the rest of the way.
   One value drives both, so scrolling during the opening never jumps. */
{
  const hero = $('.hero'), stage = $('.stage'), intro = $('.intro'), photo = $('.photo img')
  const stacked = matchMedia('(max-width: 800px), (max-aspect-ratio: 1/1)')
  const REST = 47
  let rest = !document.documentElement.classList.contains('opening') || stacked.matches || calm.matches || scrollY > 10 ? REST : 100
  let queued = false
  const paint = () => {
    queued = false
    const fixed = stacked.matches || calm.matches
    const room = hero.offsetHeight - stage.offsetHeight
    const t = fixed ? 0 : clamp(scrollY / (room * 0.86))
    stage.style.setProperty('--edge', `${fixed ? REST : rest * (1 - inOut(t))}%`)
    intro.style.opacity = 1 - clamp(t / 0.28)
    intro.inert = t > 0.28
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint) } }
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', ask)
  stacked.addEventListener('change', ask)
  calm.addEventListener('change', ask)
  paint()
  try { sessionStorage.setItem('shelf-opened', '1') } catch {}
  if (rest === 100) {
    intro.classList.add('arriving')
    const ready = Promise.all([photo.decode().catch(() => {}), document.fonts.ready])
    Promise.race([ready, new Promise((r) => setTimeout(r, 1200))]).then(() =>
      tween(1100, out, (t) => { rest = 100 - (100 - REST) * t; paint() }))
  }
}

/* Contact: copy the address without opening a mail app. */
{
  const button = $('[data-copy]')
  let timer
  button.addEventListener('click', async () => {
    let said = 'Copied'
    try { await navigator.clipboard.writeText(button.dataset.copy) } catch {
      said = 'Press copy'
      getSelection().selectAllChildren(button.previousElementSibling)
    }
    button.classList.toggle('copied', said === 'Copied')
    button.textContent = said
    clearTimeout(timer)
    timer = setTimeout(() => { button.classList.remove('copied'); button.textContent = 'Copy address' }, 1800)
  })
}
