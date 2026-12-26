import { add, calm, clamp, engine, locate, spring } from './motion.js'
import { companion, outlines, vinyl } from './collection.js'

// Texture atlas in photograph coordinates. An untouched object costs no redraw.
// Cut lines can extend outside a hit area (the album behind the tennis ball),
// or inside one (the tennis ball lifts out of its bowl).
const cuts = {
  0:'M232 341L332 337 344 851Q306 858 251 853Z',
  1:'M334 339L414 334 431 851Q392 856 347 852Z',
  2:'M417 334L542 329 553 851Q490 858 433 851Z',
  3:'M547 340L612 340 619 849Q594 853 556 849Z',
  4:'M616 339L706 337 711 326 714 336 716 848 623 851Z',
  11:'M419 969L432 966 435 962 556 950 561 954 575 953 591 1083 577 1086 574 1091 444 1104 440 1099 425 1099Z',
  12:'M617 945L630 946 636 939 749 947 753 951 766 954 745 1094 730 1093 724 1100 603 1092 595 1085 586 1081Z',
  13:'M1262 749C1242 686 1299 631 1348 643Q1424 656 1406 750Q1344 770 1262 749Z',
}
const hinge = [[282,851],[385,852],[493,852],[584,850],[667,850],[867,850],[921,850],[980,850],[1049,850],[1104,850],[1153,850],[505,1026],[671,1020],[1333,714],[1672,679],[1225,1010],[1427,523]]
const linear = (s,a,b) => a+(b-a)*s
export function diorama(svg, texture, prefix) {
  const defs = add(svg,'defs')
  const url = id=>'url(#'+prefix+id+')'
  const clip = (key,d)=>{
    add(add(defs,'clipPath',{id:prefix+key}),'path',{d})
    return url(key)
  }
  add(defs,'image',{id:prefix,width:1672,height:1171,href:texture})
  const paint = (parent,mask)=>add(parent,'use',{href:'#'+prefix,'clip-path':mask})
  const gloss = add(defs,'linearGradient',{id:prefix+'foil',x1:'0%',x2:'100%',y1:'0%',y2:'30%'})
  for (const [offset,opacity] of [[0,.32],[.17,.03],[.5,.2],[.82,0],[1,.06]]) {
    add(gloss,'stop',{offset,'stop-color':'#ffe4af','stop-opacity':opacity})
  }
  const ground = add(svg,'g'), foreground = add(svg,'g')
  const parts = outlines.map((points,n)=>{
    const path = cuts[n] || 'M'+points+'Z'
    const mask = clip('part'+n,path)
    const recess = n>=5 && n<=10 ? 'M'+points.split(' ').filter(pt=>Number(pt.split(',')[1])>=324).join(' ')+'Z' : path
    const vacancy = add(ground,'path',{d:recess,fill:n===13?'#160f07':'#100a07',opacity:0})
    const group = add(foreground,'g',{class:'prop',opacity:0})
    const shade = add(group,'path',{d:path,fill:'#090601',opacity:.53})
    const body = add(group,'g')
    paint(body,mask)
    const shine = add(body,'path',{d:path,fill:url('foil')})
    return {n,group,body,shade,shine,vacancy,lift:spring(0,460,34)}
  })
  // Extend a short, unlettered strip of felt into the hidden underside.
  // The shade ramps up toward the bottom so the texture joins in shadow.
  const ball = parts[13]
  const under = add(ball.body,'g',{'clip-path':clip('felt','M1261 744Q1330 761 1407 745C1385 812 1288 812 1261 744Z')})
  add(under,'use',{href:'#'+prefix,transform:'translate(0 -2175) scale(1 3.93)'})
  const rim = add(defs,'linearGradient',{id:prefix+'rim',x1:0,x2:0,y1:0,y2:1})
  add(rim,'stop',{offset:0,'stop-color':'#180f01','stop-opacity':.1})
  add(rim,'stop',{offset:1,'stop-color':'#180f01','stop-opacity':.94})
  add(under,'rect',{x:1255,y:742,width:160,height:56,fill:url('rim')})
  ball.body.append(ball.shine)
  ball.vacancy.setAttribute('d','M1258 749C1235 681 1297 626 1348 637Q1430 653 1410 750Q1344 770 1258 749Z')
  // The hidden back of the bowl and the dark vinyl beyond its rim.
  const recess = add(ground,'g',{opacity:0,'clip-path':clip('behind',ball.vacancy.getAttribute('d'))})
  ball.vacancy.remove()
  ball.vacancy = recess
  add(recess,'rect',{x:1246,y:630,width:181,height:135,fill:'#0c0a08'})
  add(recess,'ellipse',{cx:1331,cy:730,rx:122,ry:35,fill:'#18120a',stroke:'#584527','stroke-width':4})
  add(recess,'ellipse',{cx:1331,cy:740,rx:121,ry:39,fill:'#100c06'})
  // Sample a clear strip of desk between the tickets and notebook.
  for (const ticket of [parts[11],parts[12]]) {
    const patch = add(ground,'g',{'clip-path':url('part'+ticket.n),opacity:0})
    const shift = ticket.n===11 ? -1152 : -984
    add(patch,'use',{href:'#'+prefix,transform:`translate(${shift} 0) scale(2 1)`})
    add(patch,'path',{d:cuts[ticket.n],fill:'#150700',opacity:.36})
    ticket.vacancy.remove()
    ticket.vacancy = patch
  }
  // The LP is behind the books and the bowl. Turn just its paper label.
  const lp = parts[vinyl]
  // Separate slow rotation from pointer-driven angular displacement so
  // releasing the record never snaps it back to its starting angle.
  const carrier = add(foreground,'g',{class:'idle-vinyl'})
  const label = add(carrier,'g')
  paint(label,clip('label','M1335 523a92 95 0 1 0 184 0a92 95 0 1 0 -184 0'))
  const grooves = add(lp.body,'g',{'clip-path':url('part'+vinyl),fill:'none',stroke:'#efd6aa','stroke-width':1,opacity:.1})
  for(let r=124;r<279;r+=5) add(grooves,'circle',{cx:1427,cy:523,r})
  foreground.prepend(lp.group,carrier)
  const pointer = spring(0,175,21)
  const nearby = new Float32Array(11)
  const edges = outlines.slice(0,11).map(points=>{
    const xs = points.split(' ').map(p=>Number(p.split(',')[0]))
    return [Math.min(...xs),Math.max(...xs)]
  })
  let cue = -1, passing = -1
  let selected = -1, hover = -1, angle = 0, drag, speed = 0
  function render({n,lift,group,body,shade,vacancy,shine}) {
    const t = clamp(lift.x,0,1.1)
    group.setAttribute('opacity',Math.min(1,t*14))
    vacancy.setAttribute('opacity',n===vinyl ? 0 : Math.min(1,t*14))
    if (!t) return
    const [x,y]=hinge[n]
    let dx=0,dy=0,rot=0,scale=1
    const steer = pointer.x
    if(n<=10) {
      dy = -32
      scale = 1.046
      rot = n===0 ? -1.8 : n===4 ? 2.1 : n===5 ? -1.8 : n===10 ? 2 : steer*.62
    } else if(n===11 || n===12) {
      dx=n===11?-19:22
      rot=n===11?-9:10
      scale=1.13
      dy=-30
    } else if(n===13) {
      dy=-134
      rot=-34+steer*20
      dx=-13
    } else if(n===14 || n===15) {
      // Keep the partial ball and the notebook exactly in place. Only catch the light.
      shine.setAttribute('opacity',t*.86)
      shade.setAttribute('opacity',0)
      return
    } else {
      label.setAttribute('transform',`rotate(${angle} 1427 523)`)
    }
    if(calm.matches) { dx=dy=rot=0; scale=1 }
    body.setAttribute('transform',`translate(${x+dx*t} ${y+dy*t}) rotate(${rot*t}) scale(${linear(t,1,scale)}) translate(${-x} ${-y})`)
    shade.setAttribute('transform',`translate(${t*10} ${t*5})`)
    shade.setAttribute('opacity',n===vinyl ? 0 : .48*t)
    shine.setAttribute('opacity',t*(n===vinyl ? .33 : .94))
    if(n===13) under.setAttribute('opacity',calm.matches ? 0 : Math.min(1,t*5))
  }
  const wake = engine([pointer,...parts.map(p=>p.lift)],dt=>{
    const turn = lp.lift.x>0 && !calm.matches
    if (!turn) speed = 0
    else if (!drag) {
      speed = 48+(speed-48)*Math.exp(-3.1*dt)
      angle = (angle+dt*speed*lp.lift.x)%360
    }
    for(const part of parts) {
      if(part.lift.x || part.visible) render(part)
      part.visible = !!part.lift.x
    }
    return turn
  })
  function approach(pos) {
    for(let i=0;i<edges.length;i++){
      const [left,right] = edges[i]
      const dx = pos ? Math.max(left-pos.x,0,pos.x-right) : Infinity
      const dy = pos ? Math.max(330-pos.y,0,pos.y-850) : Infinity
      const reach = clamp(1-Math.hypot(dx,dy*.8)/95)
      nearby[i] = reach*reach*.2
    }
    update()
  }
  function update(){
    const pair = companion.get(hover<0 ? selected : hover)
    for (const {n,lift} of parts) {
      const tease = cue===n ? (n===6 ? .57 : .42) : cue===6 && (n===5 || n===7) ? .06 : 0
      const subtle = calm.matches ? 0 : Math.max(tease,n===passing ? .45 : 0,nearby[n] || 0,n===pair ? .23 : 0)
      lift.to = n===hover ? 1 : n===selected ? .75 : subtle
    }
    wake()
  }
  // Treat a short movement as a click. Once grabbed, derive angular
  // velocity from the pointer around the spindle, across the ±π seam.
  function polar(e) {
    const {x,y} = locate(svg,e)
    return Math.atan2(y-523,x-1427)
  }
  function turntable(hit) {
    let spun = false
    hit.classList.add('platter')
    hit.addEventListener('pointerdown',e=>{
      spun = false
      if (e.button || !e.isPrimary || e.pointerType==='touch' || calm.matches) return
      drag = {theta:polar(e),x:e.clientX,y:e.clientY,time:e.timeStamp}
      hit.setPointerCapture(e.pointerId)
      hover = vinyl
      update()
    })
    hit.addEventListener('pointermove',e=>{
      if (!drag || !e.isPrimary) return
      if (!spun && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5) return
      spun = true
      const theta = polar(e), delta = theta-drag.theta
      const degrees = Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI
      speed = clamp(degrees*1000/Math.max(8,e.timeStamp-drag.time),-760,760)
      angle += degrees
      drag.theta=theta
      drag.time=e.timeStamp
    })
    hit.addEventListener('lostpointercapture',e=>{
      if (drag && e.timeStamp-drag.time>100) speed=0
      drag=null
    })
    hit.addEventListener('click',e=>{ if (spun) e.stopImmediatePropagation() })
  }
  return {
    turntable,
    approach,
    tease(n) { cue=n; update() },
    pass(n) {
      if(passing===n) return
      passing=n
      update()
    },
    point(n,direction) { passing=-1;hover=n;pointer.to=direction;update() },
    select(n) { selected=n;hover=-1;pointer.to=0;update() },
  }
}
