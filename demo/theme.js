(() => {
'use strict'

const ink='#1a102d',plum='#352043',silk='#935380',rose='#ed97a7',
  gold='#ffc675',light='#ffe7a8',milk='#fff4dc',lilac='#c8afff',
  sky='#91e2dc',red='#a33d65',jade='#32727c'

const soot=['#5d4979','#382951','#735789',gold]
const butter=['#ffb568','#c16046','#ffdc97',jade]
const mint=['#8cd5c5','#427586','#ceffe9','#ffae70']

const line=(s,w)=>s?' stroke="'+s+'" stroke-width="'+w+'"':''
const p=(d,f,s,w=3)=>'<path d="'+d+'" fill="'+f+'"'+line(s,w)+'/>'
const l=(d,s=ink,w=2)=>p(d,'none',s,w)
const e=(x,y,a,b,f,s,w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"'+line(s,w)+'/>'
const g=(x,y,k,v,r=0,h=k)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+' '+h+')">'+v+'</g>'
const pair=v=>v+g(0,0,-1,v,0,1)

const grad=(id,a,b)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
const metal='url(#metal)',velvet='url(#velvet)'

const svg=v=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+v+'</svg>'

const defs='<defs>'+
  grad('metal',light,'#e38d4e')+
  grad('velvet','#964669','#461e47')+
  grad('night','#302045','#775084')+
  '</defs>'

const star=(x,y,k,c=light)=>g(x,y,k,
  p('M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11Z',c)
)

const moon=(x,y,k,r=0)=>g(x,y,k,
  p('M6 -21 C-28 -17 -24 26 6 21 Q18 19 22 9 C2 21 -14 -7 6 -21Z',metal,light,1.4)+
  star(10,-5,.72),r
)

const moth=(x,y,k,r=0,c=lilac)=>g(x,y,k,pair(
  p('M0 2 C6 -13 31 -22 29 -10 Q29 2 15 4 C28 12 12 26 1 10Z',c,ink,2.5)+
  p('M5 0 Q19 -13 26 -12 Q24 -2 5 0M4 5 Q22 7 11 14Z',silk)+
  e(19,-6,3,3,light)+
  l('M0 -3 Q1 -11 7 -14',gold,1.5)
)+e(0,2,3.5,10,gold,ink,2),r)

const handle=l('M31 -11 C65 -26 58 11 30 10',ink,10)+
  l('M31 -11 C65 -26 58 11 30 10',gold,5)

const tea=(x,y,k,c=jade)=>g(x,y,k,
  handle+
  e(0,23,49,7,metal,ink)+
  p('M-38 -14 Q-36 25 0 24 Q36 25 38 -14Z',c,ink)+
  l('M-29 2 Q-21 18 -4 18',milk,2)+
  e(0,-14,38,8,'#5e3240',gold,3)+
  l('M-24 -14 Q-14 -18 5 -16',rose)+
  star(6,5,.9)+
  l('M-6 -31 C-22 -43 4 -42 -6 -59 M9 -28 C0 -38 19 -38 12 -48',milk,2.5)
)

const bow=(x,y,k,c=red,r=0)=>g(x,y,k,pair(
  p('M3 1 L23 23 L12 21 L10 27 L0 6Z',c,ink,2)+
  p('M0 0 Q31 -29 25 6 Q20 17 0 4Z',c,ink)+
  l('M9 -1 L17 -5',rose)
)+e(0,1,7,7,metal,ink,2),r)

function eye(x,kind,color){
  if(kind==='sleep')return l('M11 3 Q25 16 40 2',ink,4.3)
  if(kind==='joy')return l('M11 7 Q23 -10 39 5',ink,4.5)

  return g(x,2,1,
    p('M-14 -3 Q-8 -16 8 -11 L17 -14 L13 -6 C18 16 -10 23 -13 4Z',ink)+
    e(0,2,10.7,11.6,color)+
    e(-1,-1,6.2,10,ink)+
    e(-5,-5,4.2,4.3,milk)+
    e(5,6,2,2,milk)+
    l('M-11 -18 Q-6 -22 1 -21',color,2.6),
    0,1
  )
}

function head(coat,mark='',mood='',detail=''){
  const [a,b,c,iris]=coat

  return p('M-60 -3 Q-67 -46 -56 -66 Q-51 -72 -22 -38 Q-12 -42 -4 -41 L-9 -49 Q6 -46 10 -40 L16 -46 L16 -39 L25 -37 Q49 -69 56 -65 Q65 -57 59 -6 Q64 2 60 8 L68 8 L59 18 L64 20 Q49 43 0 43 Q-45 43 -63 22 L-57 19 L-68 12 L-60 10Z',a,ink,4.5)+
    pair(
      p('M31 -32 Q50 -59 54 -56 Q59 -50 54 -17 Q46 -28 31 -32Z',b)+
      p('M37 -32 L52 -50 L52 -23 L48 -28 L43 -27Z',rose)+
      l('M39 -34 L51 -51',c,2.5)
    )+
    p('M-59 14 Q-46 30 -10 30 Q36 35 61 13 L54 19 L60 21 Q43 42 0 41 Q-42 41 -60 23 L-51 20Z',b)+
    p('M-43 -24 Q-21 -42 3 -37 Q-27 -33 -43 -24Z',c)+
    (
      mark==='bib'?
        p('M0 -17 C-10 7 -7 17 -42 18 Q-36 34 0 36 Q38 34 41 17 C11 18 9 2 0 -17Z',milk):
      mark==='tab'?
        pair(p('M6 -37 Q8 -4 15 -36Z M19 -34 Q16 -9 27 -31Z M56 7 L41 13 L56 12Z M53 17 L41 19 L48 22Z',b)):
        ''
    )+
    pair(
      e(39,16,8,3.6,rose)+
      l('M44 13 L73 6 M46 18 L71 22',ink,2.4)
    )+
    eye(25,mood,iris)+
    g(0,0,-1,eye(25,mood==='wink'?'joy':mood,iris),0,1)+
    l('M-10 17 Q-4 23 0 15 Q4 23 10 17',ink,2.4)+
    p('M-4 11 Q0 9 4 11 Q2 16 0 16 Q-2 16 -4 11Z',rose,ink,1.8)+
    detail
}

const paw=(x,y,c,r=0,pads=false)=>g(x,y,1,
  e(0,0,14,11,c[0],ink,3)+
  (pads?
    e(0,2,6,4,rose)+
    pair(e(7,-3,2.2,2.3,rose))+
    e(0,-5,2.3,2.3,rose):
    l('M-5 9 L-4 4 M3 9 L4 5',c[1],2)
  ),r
)

const tail=(d,c)=>l(d,ink,33)+l(d,c[1],26)+g(-2,-3,1,l(d,c[0],18))

function sit(c,x,y,r,mark,mood,detail,neck,extra='',lift=false){
  const [a,b,d]=c

  return g(x,y,1,
    p('M-40 17 Q-61 51 -52 65 Q-74 98 -38 105 L42 105 Q75 98 53 62 Q52 39 39 18Z',b,ink,4)+
    p('M-38 35 Q-52 70 -32 99 L33 99 Q50 54 34 32Z',a)+
    p('M-26 38 Q-24 75 -11 87 L-5 80 L1 91 L9 81 L13 84 Q26 61 25 38Z',d)+
    l('M-32 69 L-28 97 M-11 77 L-10 98 M10 77 L10 98 M32 69 L28 97',ink,2.5)+
    paw(-20,100,c)+
    (lift?'':paw(20,100,c))+
    l('M-40 37 Q0 60 40 37',ink,13)+
    l('M-40 37 Q0 60 40 37',red,8)+
    g(0,0,1,head(c,mark,mood,detail),r)+
    neck+
    (lift?
      p('M20 94 Q50 90 56 55 L36 48 L15 75',a,ink,3)+
      paw(47,49,c,-28,true):
      ''
    )+
    extra
  )
}

const loaf=(c,x,y,r,mark,mood,detail='')=>g(x,y,1,
  p('M-26 18 C-20 -54 69 -74 89 -7 Q106 38 57 41 L-48 40Z',c[0],ink,4)+
  l('M49 -39 Q81 -30 81 -4',c[2],5)+
  tail('M76 7 Q89 43 12 32',c)+
  g(-33,-8,.96,head(c,mark,mood,detail),r)+
  paw(-49,36,c)+
  paw(-15,36,c)
)

const curl=c=>tail('M185 209 C268 216 208 134 240 136',c)
const loop=c=>tail('M122 205 C45 224 51 133 80 152 Q94 162 79 171',c)

const hat=g(0,-39,1,
  p('M-37 1 Q-13 -14 -17 -47 Q-8 -65 39 -53 Q9 -53 38 1Z','#685188',ink,4)+
  p('M-25 -17 Q5 -25 26 -17 L32 -3 L-29 -4Z',red,ink,2)+
  p('M-61 4 Q-55 -9 -15 -9 Q46 -12 62 4 Q47 17 -59 9Z',silk,ink,4)+
  l('M-50 4 Q0 -10 52 3',gold,2)+
  star(0,-17,1.15)+
  star(2,-41,.62),-8
)

const tiers=[
  ['Common',60,lilac],
  ['Uncommon',30,sky],
  ['Rare',10,'#ffaecf']
]

const cards=[
  [
    'Button',0,
    ()=>curl(soot)+
      sit(soot,147,114,-6,'bib','',bow(-36,-40,.69,red,-25),bow(4,51,.95))
  ],
  [
    'Crumpet',0,
    ()=>loaf(butter,152,171,7,'tab','sleep')+
      tea(211,208,.78)
  ],
  [
    'Matcha',1,
    ()=>g(155,134,.93,head(mint,'tab','wink',bow(35,-40,.7,red,19)),-8)+
      g(144,198,1.72,
        handle+
        p('M-41 -19 Q-38 21 0 20 Q38 21 41 -19Z',jade,ink)+
        e(0,-18,41,6,plum,gold,2)+
        moon(0,1,.63,-26)+
        pair(star(23,0,.5))
      )+
      paw(118,166,mint)+
      paw(173,167,mint)+
      moth(77,76,.64,-31)
  ],
  [
    'Thistle',2,
    ()=>loop(soot)+
      sit(soot,154,127,3,'bib','wink',hat,moon(-2,53,.65,-20),'',true)+
      star(218,145,1.05)
  ]
]

function frame(i,accent,body){
  return svg(
    defs+
    p('M32 237 L32 126 C32 -26 268 -26 268 126 L268 237Z','url(#night)',ink,9)+
    l('M32 228 L32 126 C32 -26 268 -26 268 126 L268 228',accent,3)+
    l('M39 220 L39 126 C39 -16 261 -16 261 126 L261 220',silk,2)+
    (
      i===1?
        moon(94,66,.9,-17):
      i===0||i===2?
        g(150,0,1,pair(star(83,87,.75,gold))+moon(0,40,.64,-20)):
        ''
    )+
    g(150,0,1,pair(
      star(60,53,.56)+
      star(99,115,.85,accent)+
      star(91,102,.35)+
      star(36,38,.36)+
      e(69,81,2,2,light)+
      e(19,34,1.6,1.6,light)+
      e(101,164,2,2,accent)
    ))+
    p('M28 220 Q38 196 81 205 L222 205 Q257 194 272 220 L269 244 L32 244Z',velvet,ink,5)+
    l('M32 224 Q150 243 268 224',gold,3)+
    body+
    star(43,186,.88)+
    star(260,194,.66)
  ).replace(/id="|url\(#/g,s=>s+'pic')
}

function portrait(i){
  const [,tier,draw]=cards[i]
  return frame(i,tiers[tier][2],draw())
}

const chest=g(150,0,1,
  p('M-99 127 L99 127 L92 224 Q0 244 -92 224Z',velvet,ink,7)+
  pair(
    p('M71 140 L95 133 L89 222 L70 225Z',plum)+
    p('M49 145 L61 139 L60 228 L48 229Z',metal,ink,2)+
    p('M90 189 Q65 201 64 225 L90 222Z',metal,ink,2)+
    e(82,215,3.4,3.4,ink)+
    star(31,197,.65)+
    star(76,166,.45)
  )+
  l('M-88 222 Q0 239 88 222',gold,4)+
  p('M-100 129 L-76 104 L76 104 L100 129 Q0 156 -100 129Z',ink,gold,4)+
  p('M0 129 L28 155 L0 190 L-28 155Z',metal,ink,4)+
  e(0,154,7,8,ink)+
  p('M0 155 L6 172 L-6 172Z',ink)
)

const lid=svg(defs+g(150,0,1,
  p('M-106 129 L-106 105 Q-103 54 -59 53 Q0 42 59 53 Q103 54 106 105 L106 129 Q0 152 -106 129Z',velvet,ink,7)+
  p('M-105 101 Q-9 116 105 101 L105 127 Q0 150 -105 127Z',plum,ink,4)+
  pair(
    p('M46 52 Q59 68 56 138 L72 134 Q74 66 61 54Z',metal,ink,3)+
    p('M99 99 Q103 72 75 58 Q93 81 88 102Z',metal)+
    star(33,77,.77)+
    star(85,117,.57)+
    e(64,122,3,3,ink)
  )+
  l('M-101 125 Q0 146 101 125',gold,3)+
  e(0,103,32,32,plum,ink,5)+
  e(0,103,30,30,'none',gold,3)+
  moon(0,103,1,-23)+
  g(0,48,1,pair(
    p('M0 0 Q32 -47 53 -27 Q64 -7 4 5Z',red,ink,4)+
    p('M14 -3 Q47 -29 50 -17 Q47 -8 14 -3Z',plum)+
    l('M12 -11 Q35 -32 44 -28',rose,3)
  )+e(0,-4,12,12,metal,ink))
)).replace(/id="|url\(#/g,s=>s+'lid')

const flare=svg(g(150,137,1,pair(
  star(116,-47,1.35)+
  star(95,-86,.65,lilac)+
  star(51,-104,1.15,gold)+
  star(126,13,.77,milk)+
  star(103,61,1.2,gold)+
  l('M67 -51 L89 -71 M94 -17 L116 -24 M72 22 L94 31',light,3)
)+star(0,-117,1.4)))

window.Theme={
  title:'Midnight Cat Parlour Free',
  command:'!cat',
  reset:'!catreset',
  key:'mcp.free.1',

  guests:['MapleMoon','TeaGoblin','Sora','Hazel_17','NightOwl','小夜'],
  count:(n,total)=>n+' / '+total+' collected',

  tiers,
  cards,
  portrait,
  flare,
  box:svg(defs+chest),
  lid,

  colors:{ink,plum,gold,light,milk,lilac,rose,sky,silk},
  palette:['#160f27','#281a39','#392449']
}
})()
