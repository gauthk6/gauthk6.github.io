// Small original foil prints. The same 100-unit printing plate fits a book or a sleeve.
const repeat = (n, draw) => Array.from({length:n},(_,i) => draw(i)).join('')
const line = d => `<path d="${d}"/>`
const disc = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
const rays = (n,inner,outer) => repeat(n,i=>`<path transform="rotate(${360*i/n} 50 50)" d="M50 ${50-inner}V${50-outer}"/>`)
const motifs = {
  stars: rays(48,16,32)+rays(8,5,40)+disc(50,50,12)+disc(50,50,35),
  track: repeat(7,i=>`<rect x="${16+i*4}" y="${25+i*4}" width="${68-i*8}" height="${50-i*8}" rx="${25-i*4}" transform="rotate(-35 50 50)"/>`),
  dome: line('M14 76H86M17 72H83M22 68H78M24 60H76M28 56V46Q28 22 50 21Q72 22 72 46V56M25 44H75M44 21V14H56V21M50 14V6')+repeat(8,i=>line(`M${29+6*i} 56V43Q${29+6*i} 24 50 21M${24+7*i} 61V68`)),
  sun: '<g transform="translate(0 -12)">'+disc(50,50,15)+rays(40,18,30)+'</g>'+repeat(6,i=>line(`M10 ${70+4*i}q10 -4 20 0t20 0t20 0t20 0`)),
  wave: repeat(19,i=>line(`M8 ${30+2*i}C35 ${110-3*i} 62 ${-10+3*i} 92 ${70-2*i}`)),
  city: repeat(16,i=>{const h=12+(i*23%37);return line(`M${10+i*5} 83v-${h}h4v${h}` )})+disc(32,23,10)+line('M54 41V12M56 41V28M52 41V28'),
  pyramid: repeat(9,i=>line(`M${5+i*3} ${79-i*3}L50 ${10+i*4}L${95-i*3} ${79-i*3}Z`))+line('M50 10V79'),
  pulse: repeat(29,i=>{const h=6+23*Math.sin(i*.32)**2;return line(`M${8+i*3} ${50-h}v${2*h}`)}),
  factory: line('M7 77H93M13 77V50H87V77M23 50V44H77V50')+repeat(4,i=>line(`M${16+i*20} 48l1 -29h4l1 29`))+repeat(17,i=>line(`M${18+i*4} 56v15`)),
  noise: repeat(15,i=>`<ellipse cx="50" cy="50" rx="18" ry="42" transform="rotate(${i*12} 50 50)"/>`),
  moon: disc(50,50,35)+repeat(14,i=>{const y=28-i*4,x=Math.sqrt(31**2-y**2);return line(`M${50-x} ${50+y}h${x*1.2}` )})+disc(70,23,5),
  paper: line('M24 12H64L78 26V88H24ZM64 12V26H78M33 38H69M33 46H69M33 54H56')+disc(40,72,6)+disc(60,72,6)+line('M46 72H54'),
  Tennis: line('M10 25H90V75H10ZM10 31H90M10 69H90M50 20V80M25 31V69M75 31V69M25 50H75')+disc(64,39,3),
  Basketball: line('M10 25H90V75H10ZM50 25V75M10 42H26V58H10M90 42H74V58H90M10 30C45 30 45 70 10 70M90 30C55 30 55 70 90 70')+disc(50,50,7)+disc(26,50,5)+disc(74,50,5),
}

export function print(item, number) {
  const book = item.kind === 'Book' || item.kind === 'Research', album = item.kind === 'Record'
  if (item.kind === 'Film') {
    // A tiny graph for combinatorics and a timeline that circles back to the diner.
    const mark = item.title === 'Good Will Hunting'
      ? '<path d="M12 15L34 5L57 25L80 15L57 5L34 25Z"/><g fill="currentColor">'+[[12,15],[34,5],[34,25],[57,5],[57,25],[80,15]].map(([x,y])=>disc(x,y,3)).join('')+'</g>'
      : '<path d="M18 15H76Q89 15 82 24Q78 29 67 25L30 5Q13 -2 9 10Q7 15 18 15L12 10M18 15L12 20"/>'
    return `<div class="stub"><span>ADMIT ONE</span><svg viewBox="0 0 92 30" stroke="currentColor" stroke-width="1.6" fill="none">${mark}</svg><span>GK &nbsp; ${item.year}</span></div>`
  }
  const drawing = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.2">${motifs[item.motif || item.title]}</svg>`
  if (!book && !album) return `<div class="etch">${drawing}</div>`
  return `<div class="${book?'cloth':'sleeve'}" style="--dye:${item.ink}">
    ${album?'<i class="lp"></i>':''}
    <div class="foil"><span>G &nbsp; K</span>${drawing}<span>№ &nbsp;${number}</span></div>
  </div>`
}
