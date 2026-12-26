import { $ } from './motion.js'
import './figures.js'
import './shelf.js'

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
