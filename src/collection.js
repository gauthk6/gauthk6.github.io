// Outlines are in the original photograph's 1672 × 1171 coordinate space.
// Keep the shape separate from the entry so the LP and its jacket can share a card.
export const outlines = [
  '231,342 330,338 344,852 251,855',
  '333,338 415,335 431,851 347,852',
  '416,334 542,329 553,852 432,853',
  '546,340 613,338 619,850 556,850',
  '615,339 712,335 716,848 622,850',
  '824,308 872,308 890,326 891,850 845,850 829,748',
  '870,304 906,302 951,325 947,850 894,850 892,326',
  '937,309 976,310 1009,327 998,849 949,849 953,326',
  '1009,329 1088,329 1068,849 1000,849',
  '1089,329 1147,329 1123,849 1071,849',
  '1149,330 1208,330 1177,847 1125,849',
  '418,969 571,949 593,1085 428,1104',
  '617,945 657,938 766,955 744,1093 594,1086 591,1050',
  '1200,727 1257,701 1266,680 1298,653 1336,641 1365,646 1395,665 1410,706 1443,714 1460,735 1438,778 1400,811 1386,838 1330,845 1276,833 1264,815 1220,776',
  '1672,486 1640,505 1606,539 1576,587 1560,643 1558,696 1573,759 1605,817 1646,862 1672,886',
  '907,910 910,887 939,882 1310,849 1325,860 1542,1062 1539,1115 1210,1171 1087,1171 1080,1150',
  '1207,359 1240,319 1293,280 1350,255 1413,243 1474,247 1536,266 1598,304 1645,354 1672,402 1672,485 1621,522 1584,575 1562,632 1557,695 1569,746 1510,769 1452,773 1460,730 1412,703 1399,670 1361,641 1308,646 1271,676 1256,701 1235,700 1191,641',
]

export const vinyl = outlines.length - 1

const book = (title, by, year, note, ink, motif) => ({
  kind:'Book', title, by, year, note, ink, motif,
  link:'Find the book', url:'https://books.google.com/books?q=' + encodeURIComponent(title+' '+by),
})
const record = (title, by, year, note, ink, motif, spotifyPath, track) => ({
  kind:'Record', title, by, year, note, ink, motif,
  link:track || 'Full album', url:'https://open.spotify.com/'+spotifyPath,
})
const film = (title, by, year, note, slug) => ({
  kind:'Film', title, by, year, note, link:'Letterboxd', url:'https://letterboxd.com/film/'+slug+'/',
})

export const collection = [
  book('Man’s Search for Meaning','Viktor E. Frankl',1946,'Maybe we have to find the meaning ourselves. I love the Nietzsche line Frankl quotes here. He who has a <em>why</em> to live can bear almost any <em>how</em>.','#474e42','stars'),
  book('Shoe Dog','Phil Knight',2016,'Of all the things Phil Knight did, I think I’m most jealous of his trip around the world at 24.','#853825','track'),
  book('A Promised Land','Barack Obama',2020,'At some point Obama was just a dude who liked hooping with the boys and grabbing beers after. I find that oddly inspiring.','#24394a','dome'),
  book('The Stranger','Albert Camus',1942,'Life’s absurd and ultimately meaningless. For a second opinion, go three books to the left.','#bf6732','sun'),
  book('The Man Who Solved the Market','Gregory Zuckerman',2019,'I’d have been pretty happy just being Jim Simons the mathematician. He went and invented a second career.','#293d38','wave'),
  record('Modern Vampires of the City','Vampire Weekend',2013,'Listened a thousand times. Couldn’t tell you a single lyric.','#455260','city','track/5GwSD4gZHdZBYa23zwqBia','Finger Back'),
  record('Channel Orange','Frank Ocean',2012,'Pyramids…','#cf5219','pyramid','track/4QhWbupniDd44EDtnh2bFJ','Pyramids'),
  record('Is This It','The Strokes',2001,'It’s hard to explain.','#842f24','pulse','track/2LMloFiV7DHpBhITOaBSam','Hard to Explain'),
  record('Animals','Pink Floyd',1977,'Better than The Dark Side of the Moon. I’ll die on this hill. Listen to it end to end.','#524d43','factory','album/6BfZ9GnsdUdiXqLmnvkARo'),
  record('Yeezus','Kanye West',2013,'Always on at the gym.','#353334','noise','track/1gqkRc9WtOpnGIqxf2Hvzr','On Sight'),
  record('Man on the Moon','Kid Cudi',2009,'','#493956','moon','track/6Icd8HCkwcwiEOKNK4fOTv','Up Up & Away'),
  film('Pulp Fiction','Quentin Tarantino',1994,'All that chaos, completely out of order, and somehow we’re right back in the diner.','pulp-fiction'),
  film('Good Will Hunting','Gus Van Sant',1997,'A few weeks before I saw this, I’d solved one of Will’s blackboard problems in combinatorics. Made me feel smart.','good-will-hunting'),
  {kind:'Sport', title:'Tennis', note:'I peaked in high school.', link:'Federer vs. Nadal · AO 2017',url:'https://www.youtube.com/watch?v=9gUvgm23qMU'},
  {kind:'Sport', title:'Basketball', by:'Golden State Warriors', note:'Full-time Steph Curry enthusiast.', link:'BANG! BANG!',url:'https://www.youtube.com/watch?v=uC0VY3EeBnA'},
  {kind:'Research', title:'Papers', note:'One tests what AI models understand about physics. The other teaches one to translate code.', ink:'#1d2938', motif:'paper', links:[
    ['World models · ACL 2025','https://arxiv.org/abs/2506.21876'],
    ['CoTran · ECAI 2024','https://arxiv.org/abs/2306.06755'],
  ]},
]

// The two books answer each other from opposite ends of the row.
export const companion = new Map([[0,3],[3,0]])
