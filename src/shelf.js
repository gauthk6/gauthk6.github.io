import { diorama } from './still-life.js'
import { $, add, calm, clamp, locate } from './motion.js'
import { collection, companion, outlines, vinyl } from './collection.js'
import { print } from './miniatures.js'

const hero = $('.stage'), photo = $('.photo'), source = $('img',photo)
const frame = document.createElement('div')
frame.className = 'shelf-frame'
photo.prepend(frame)
frame.append(source)
const svg = add(frame,'svg',{viewBox:'0 0 1672 1171',class:'shelf-map','aria-hidden':true})
const scene = diorama(svg,source.currentSrc || source.src,'shelf-source')
source.addEventListener('load',()=>$('defs image',svg).setAttribute('href',source.currentSrc))

const stacked = matchMedia('(max-width:700px)')
let active = -1, hovered = -1
// Start with the two rows of spines centered. Portrait readers can pan the desk.
const pan = document.createElement('div')
pan.className = 'pan-shelf'
pan.innerHTML = '<button aria-label="Pan shelf left">←</button><button aria-label="Pan shelf right">→</button>'
hero.append(pan)
function updatePan() {
  const room = photo.scrollWidth-photo.clientWidth
  pan.hidden = room<2
  pan.firstElementChild.disabled = photo.scrollLeft<1
  pan.lastElementChild.disabled = photo.scrollLeft>=room-1
}
pan.addEventListener('click',e=>{
  if(e.target===pan) return
  const direction = e.target===pan.firstElementChild ? -1 : 1
  photo.scrollBy({left:direction*photo.clientWidth*.78,behavior:calm.matches?'instant':'smooth'})
})
photo.addEventListener('scroll',updatePan,{passive:true})
function centerShelf() {
  photo.scrollLeft = (photo.scrollWidth-photo.clientWidth)/2
  updatePan()
}
new ResizeObserver(centerShelf).observe(photo)
const preview = document.createElement('div')
preview.className = 'paper-preview'
preview.hidden = true
hero.append(preview)
const tip = document.createElement('span')
tip.className = 'shelf-tip'
tip.setAttribute('aria-hidden','true')
hero.append(tip)
const key = document.createElement('button')
key.className = 'shelf-key'
key.textContent = 'Explore shelf with arrow keys'
hero.append(key)
const idFor = n=>n===vinyl ? 5 : n
const items = collection.map((_,i)=>i)
const number = id=>String(items.indexOf(id)+1).padStart(2,'0')
let dismissTimer, hoverStart, lastPoint, crossing
// After a brief hover, allow a curved path across other objects to any
// part of the card. Release it on reversal or a pause over another object.
function headingForCard(e){
  if(e.timeStamp-hoverStart<100) return false
  if(!crossing){
    const box = preview.getBoundingClientRect()
    crossing = {
      box, direction:box.left+box.width/2 > lastPoint.x ? 1 : -1,
      furthest:lastPoint.x
    }
  }
  const {box,direction,furthest} = crossing
  if((e.clientX-furthest)*direction < -16) return false
  if((e.clientX-furthest)*direction > 0) crossing.furthest = e.clientX
  return e.clientY >= Math.min(lastPoint.y,box.top)-48 &&
         e.clientY <= Math.max(lastPoint.y,box.bottom)+48
}
function scheduleDismiss(ms=160){
  clearTimeout(dismissTimer)
  dismissTimer = setTimeout(clearHover,ms)
}
preview.addEventListener('pointerenter',()=>clearTimeout(dismissTimer))
preview.addEventListener('pointerleave',()=>{
  if(active<0) scheduleDismiss()
})
const hits = outlines.map((points,n)=>{
  const hit = add(svg,'polygon',{points,fill:'transparent','data-id':n})
  if (n===vinyl) scene.turntable(hit)
  function pointAtHit(e){
    const rect = hit.getBoundingClientRect()
    scene.point(n,clamp(2*(e.clientX-rect.left)/rect.width-1,-1,1))
    crossing = null
    lastPoint = {x:e.clientX,y:e.clientY}
    if (hovered===n) return
    hoverStart = e.timeStamp
    hovered = n
    if (active<0) show(n,false)
    else if(n!==active) {
      tip.textContent = collection[idFor(n)].title
      const box = hero.getBoundingClientRect()
      tip.style.left = clamp(rect.left+rect.width/2-box.left,tip.offsetWidth/2+8,box.width-tip.offsetWidth/2-8)+'px'
      tip.style.top = Math.max(8,rect.top-box.top-tip.offsetHeight-25)+'px'
      tip.classList.add('visible')
    }
  }
  hit.addEventListener('pointermove',e=>{
    if (e.pointerType==='touch' || e.buttons || zooming) return
    clearTimeout(dismissTimer)
    if(active<0 && hovered>=0 && hovered!==n && headingForCard(e)){
      // Start the lift immediately, keeping the current card reachable in transit.
      scene.pass(n)
      dismissTimer = setTimeout(()=>pointAtHit(e),175)
    } else pointAtHit(e)
  })
  hit.addEventListener('pointerleave',()=>{
    scene.pass(-1)
    if(active<0 && hovered>=0) scheduleDismiss()
    else clearHover()
  })
  hit.addEventListener('click',()=>choose(n))
  return hit
})
svg.append(hits[14])

// Only run the invitation once, and give control back immediately on input.
const cueKey = 'gk-shelf-intro-v1'
let invitation, nextCue, cancelled = false
function stopCue() {
  if (cancelled) return
  cancelled = true
  clearTimeout(invitation)
  clearTimeout(nextCue)
  scene.tease(-1)
}
function invite(){
  if (cancelled || calm.matches || document.hidden || scrollY>8 || active>=0 || hovered>=0) return
  try {
    if (sessionStorage.getItem(cueKey)) return
    sessionStorage.setItem(cueKey,'1')
  } catch { /* Session storage may be unavailable in private browsing. */ }
  scene.tease(6)
  nextCue = setTimeout(()=>{
    scene.tease(-1)
    if (stacked.matches) nextCue = setTimeout(()=>{
      scene.tease(12)
      nextCue = setTimeout(()=>scene.tease(-1),550)
    },380)
  },680)
}
source.decode().then(()=>{ invitation=setTimeout(invite,950) }).catch(()=>{})
photo.addEventListener('pointerdown',stopCue)
calm.addEventListener('change',stopCue)
document.addEventListener('visibilitychange',stopCue)

function resetPointer(){
  scene.approach(null)
}
frame.addEventListener('pointermove',e=>{
  if (e.pointerType!=='mouse' || e.buttons || zooming) return
  if (!calm.matches) scene.approach(locate(svg,e))
  if (e.target.matches('polygon[data-id]')) stopCue()
  else if(active<0 && hovered>=0 && headingForCard(e)) scheduleDismiss(320)
})
frame.addEventListener('pointerleave',resetPointer)
frame.addEventListener('pointercancel',resetPointer)
frame.addEventListener('pointerdown',resetPointer)
window.addEventListener('blur',resetPointer)
new IntersectionObserver(([entry])=>{
  $('.idle-vinyl',svg).style.animationPlayState=entry.isIntersecting?'running':'paused'
}).observe(hits[vinyl])
function clearHover(){
  clearTimeout(dismissTimer)
  hovered = -1
  scene.point(-1,0)
  tip.classList.remove('visible')
  if(active<0) preview.hidden = true
}
function close(){
  active = -1
  scene.select(-1)
  clearHover()
}
function show(n,pinned){
  const id = idFor(n), entry=collection[id]
  const rect = hits[n].getBoundingClientRect()
  const right = rect.left+rect.width/2 < hero.clientWidth/2
  const pair = collection[companion.get(id)]
  const music = entry.kind === 'Record'
  const sportHover = !pinned && entry.kind === 'Sport'
  const note = entry.note
  const label = music
    ? `<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path fill="currentColor" d="M1 1L9 6 1 11Z"/></svg>${entry.link} ↗`
    : `${entry.link} ↗`
  const papers = entry.links && `<div class="papers">${entry.links.map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join('')}</div>`
  const action = papers ? '<span></span>' : `<a href="${entry.url}" ${entry.url.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"'} ${music ? `aria-label="Open ${entry.link} on Spotify" title="Open on Spotify"` : ''}>${label}</a>`
  preview.style.top = ''
  preview.style.left = ''
  preview.className = 'paper-preview floating'+(pinned?' pinned':'')+(right?' right':'')
  preview.innerHTML = `<div class="shelf-title">
      <div class="mini" aria-hidden="true">${print(entry,number(id))}</div>
      <div><small>${entry.kind} / ${entry.year || 'GK'}</small>
      <strong>${entry.title}</strong>${entry.by ? `<span>${entry.by}</span>` : ''}
      ${n===vinyl && !calm.matches ? '<em>Drag the vinyl to spin</em>':''}</div>
    </div>${note ? `<p class="shelf-note">${note}</p>` : ''}
    ${pair ? `<button class="see-also">See also · ${pair.title} →</button>` : ''}
    ${papers || ''}
    <div class="actions${music?' listen':''}">${action}${pinned ? `
      <button data-back aria-label="Previous item">←</button><button data-next aria-label="Next item">→</button>` : ''}</div>
    ${pinned ? '<button data-close aria-label="Close details">×</button>' : ''}`
  preview.hidden = false
  if(!stacked.matches || !pinned) {
    const box = hero.getBoundingClientRect()
    let y = rect.top-box.top+rect.height/2
    if(sportHover){
      // Keep the link within reach without covering the neighboring ball.
      const left = rect.left-box.left-preview.offsetWidth-8
      preview.style.left = clamp(left,8,box.width-preview.offsetWidth-8)+'px'
      if(entry.title==='Basketball'){
        const tennis = hits[collection.findIndex(item=>item.title==='Tennis')].getBoundingClientRect()
        y = Math.min(y,tennis.top-box.top-preview.offsetHeight/2-8)
      }
    }
    const half = preview.offsetHeight/2
    preview.style.top = clamp(y,Math.max($('.identity').offsetHeight, -box.top)+half+12,Math.min(box.height,innerHeight-box.top)-half-12)+'px'
  }
}
function choose(n,keyboard=false){
  stopCue()
  if(n===active) return close()
  active = n
  clearHover()
  scene.select(n)
  show(n,true)
  if(keyboard) $('[data-close]',preview).focus({preventScroll:true})
  if(photo.scrollWidth > photo.clientWidth) {
    const target = hits[n].getBoundingClientRect()
    if(target.left<0 || target.right>innerWidth) photo.scrollBy({left:target.left+target.width/2-innerWidth/2,behavior:calm.matches?'instant':'smooth'})
  }
  if(stacked.matches) preview.scrollIntoView({block:'nearest',behavior:calm.matches?'instant':'smooth'})
}
function step(delta){
  const i = items.indexOf(idFor(active))
  choose(items[(i+delta+items.length)%items.length],true)
}
key.onclick=()=>choose(6,true)
preview.addEventListener('click',e=>{
  if(e.target.closest('.see-also')) choose(companion.get(active<0 ? hovered : active),true)
  if(e.target.closest('[data-close]')) close()
  if(e.target.closest('[data-next]')) step(1)
  if(e.target.closest('[data-back]')) step(-1)
})
document.addEventListener('pointerdown',e=>{
  if(!preview.contains(e.target) && !svg.contains(e.target)) close()
})
document.addEventListener('keydown',e=>{
  if(active<0 && e.key==='Escape') return clearHover()
  if(active<0 || e.metaKey || e.altKey || e.ctrlKey) return
  if(e.key==='Escape') {
    if(preview.contains(document.activeElement)) key.focus({preventScroll:true})
    close()
  }
  if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault()
    step(e.key==='ArrowRight'?1:-1)
  }
})
addEventListener('scroll',()=>{
  resetPointer()
  stopCue()
  if(!stacked.matches) close()
  else clearHover()
},{passive:true})
addEventListener('resize',close)

// A long press samples the untouched image, including the tiny lettering.
// Release over an object to open it. A normal click still works immediately.
const glass = document.createElement('div')
glass.className = 'loupe'
glass.setAttribute('aria-hidden','true')
frame.append(glass)
let zooming = false, press, delay
function magnify(e) {
  const box = frame.getBoundingClientRect()
  const x = clamp(e.clientX-box.left,0,box.width), y = clamp(e.clientY-box.top,0,box.height)
  const r = glass.offsetWidth/2
  const scale = Math.max(2,1500/box.width)
  glass.style.left = clamp(x,r-8,box.width-r+8)+'px'
  glass.style.top = Math.max(r-box.top+6, y-(press.type==='touch'?r+26:0))+'px'
  glass.style.backgroundSize = (box.width*scale)+'px '+(box.height*scale)+'px'
  glass.style.backgroundPosition = (r-2-x*scale)+'px '+(r-2-y*scale)+'px'
  const hit = document.elementFromPoint(e.clientX,e.clientY)
  press.id = frame.contains(hit) ? hit.dataset.id : undefined
  glass.textContent = press.id===undefined?'':collection[idFor(+press.id)].title
}
frame.addEventListener('contextmenu',e=>e.preventDefault())
frame.addEventListener('pointerdown',e=>{
  if (e.button || !e.isPrimary || (e.pointerType!=='touch' && e.target.classList.contains('platter'))) return
  press = {x:e.clientX,y:e.clientY,type:e.pointerType,id:undefined}
  delay = setTimeout(()=>{
    clearHover()
    zooming = true
    frame.setPointerCapture(e.pointerId)
    frame.classList.add('zooming')
    magnify(e)
  },290)
})
frame.addEventListener('pointermove',e=>{
  if (!press || !e.isPrimary) return
  if (zooming) magnify(e)
  else if (Math.hypot(e.clientX-press.x,e.clientY-press.y)>9) clearTimeout(delay)
})
function endPress(e) {
  clearTimeout(delay)
  if (zooming && e.type==='pointerup' && press.id!==undefined) choose(+press.id)
  press = null
  zooming = false
  frame.classList.remove('zooming')
}
for (const event of ['pointerup','pointercancel','lostpointercapture','pointerleave']) {
  frame.addEventListener(event,e=>{
    if (event==='pointerleave' && zooming) return
    if (e.isPrimary) endPress(e)
  })
}
