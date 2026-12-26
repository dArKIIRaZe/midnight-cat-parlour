(() => {
'use strict'

const T=window.Theme, $=id=>document.getElementById(id)
const editor=$('settings'), stage=$('stage'), q=new URLSearchParams(location.search)
const test=!editor&&q.get('test')==='1', demo=!editor&&q.get('demo')==='1'
const C=T.custom, S=T.shelf, F=T.frames, N=T.cards.length

const defaults={
  channel:'',command:T.command,rewardId:'',cooldown:60,
  position:'centre',scale:1,sound:false,volume:30
}

if(S)defaults.shelfCooldown=S.cooldown
if(F)defaults.frame=Object.keys(F)[0]
if(C)Object.assign(defaults,{customName:'',customFile:'',customChance:C.chance})

function filename(s){
  return s.length<=255 && /^[\p{L}\p{N}_-][\p{L}\p{N}\p{M} _().-]*\.(png|jpe?g|webp|gif)$/iu.test(s)
    && !s.includes('..') && !/^(con|prn|aux|nul|com\d|lpt\d) *\./i.test(s)
}

const plain=s=>String(s??'').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim()
const reserved=[T.reset,S?.command].filter(Boolean)

function clean(obj){
  const o={...defaults,...obj}

  function num(k,min,max){
    const n=Number(o[k])
    return String(o[k]).trim()===''||!Number.isFinite(n)?defaults[k]:Math.min(max,Math.max(min,n))
  }

  const channel=String(o.channel).trim().replace(/^[@#]/,'').toLowerCase()
  const cmd=String(o.command).trim().toLowerCase()

  const a={
    channel:/^[a-z0-9_]{1,25}$/.test(channel)?channel:'',
    command:/^\S{1,50}$/.test(cmd)&&!reserved.includes(cmd)?cmd:T.command,
    rewardId:String(o.rewardId||'').trim(),
    cooldown:num('cooldown',0,86400),
    position:['left','centre','right'].includes(o.position)?o.position:'centre',
    scale:num('scale',.5,2),
    sound:/^(1|true|on)$/i.test(String(o.sound)),
    volume:num('volume',0,100)
  }

  if(S)a.shelfCooldown=num('shelfCooldown',0,86400)
  if(F)a.frame=Object.keys(F).includes(o.frame)?o.frame:defaults.frame

  if(C){
    a.customName=Array.from(plain(o.customName)).slice(0,40).join('')
    const file=String(o.customFile??'').trim()
    a.customFile=filename(file)?file:''
    a.customChance=num('customChance',1,20)
  }

  return a
}

let config=clean({...window.CONFIG,...Object.fromEntries(q)})
document.title=T.title

function paint(){
  const set=(k,v)=>document.documentElement.style.setProperty('--'+k,v)
  for(const [k,v] of Object.entries({...T.colors,...F?.[config.frame]}))set(k,v)
  T.palette.forEach((v,i)=>set('base'+i,v))
}

paint()

if(demo&&q.get('background')==='scene')stage.className='scene'

stage.innerHTML='<div id="unit" hidden><div id="case"><div>'+T.box+'</div><div id="cap">'+T.lid+
  '</div></div><div id="flare">'+T.flare+'</div><div id="result"><div id="art"></div><div id="label">'+
  '<div id="title" dir="auto"></div><div id="tier"></div><div id="viewer" dir="auto"></div><div id="count"></div></div>'+
  '<div id="prize" hidden></div></div></div>'+
  (S?'<div id="shelf" hidden><div id="owner" dir="auto"></div><div id="grid"></div><div id="progress"></div></div>':'')

const unit=$('unit'), shelf=$('shelf')
let cols=6

function layout(){
  const w=stage.clientWidth,h=stage.clientHeight

  function place(el,width,height,z){
    const pad=Math.min(w*.04,Math.max(0,(w-width*z)/2))
    el.style.left=({left:pad,right:w-pad-width*z,centre:(w-width*z)/2})[config.position]+'px'
    el.style.bottom=Math.min(h*.056,(h-height*z)/2)+'px'
    el.style.transform='scale('+z+')'
  }

  const f=editor?Math.min(w/470,h/570):Math.min(w/1920,h/1080)
  const height=$('prize').hidden?366:414
  place(unit,300,height,Math.min(f*1.4*config.scale,w/320,h/(height+24)))

  if(shelf){
    const width=cols*150+48
    shelf.style.width=width+'px'
    place(shelf,width,412,Math.min(f*config.scale,w/(width+24),h/440))
  }
}

layout()
new ResizeObserver(layout).observe(stage)

function fit(id,value,max=254){
  const el=$(id)
  el.textContent=value
  el.style.transform='none'
  el.style.transform='scaleX('+Math.min(1,max/Math.max(el.offsetWidth,1))+')'
}

let picture=null, fileKey, status='disabled'
const ready=()=>status==='ready'
const total=()=>N+Number(ready())

function loadPicture(onChange){
  if(!C)return

  const file=config.customName&&config.customFile
  if(file===fileKey)return

  fileKey=file
  picture=null
  status=file?'loading':'disabled'

  if(!file)return

  const img=picture=new Image()
  img.alt=''
  img.className='photo'

  function settle(ok){
    if(picture!==img)return
    status=ok?'ready':'error'
    if(!ok)picture=null
    if(onChange)onChange()
  }

  img.onload=()=>settle(img.naturalWidth>0&&img.naturalHeight>0)
  img.onerror=()=>settle(false)
  img.src='./'+encodeURIComponent(file)
}

function render(el,i,missing=false,prefix=''){
  let markup=i===N?C.art(missing):missing?S.shadow(i):T.portrait(i)
  if(prefix)markup=markup.replace(/id="|url\(#/g,s=>s+prefix)
  el.innerHTML=markup
  if(i===N&&!missing&&ready())el.appendChild(picture)
}

const groups=T.tiers.map((_,t)=>T.cards.map((c,i)=>c[1]===t?i:-1).filter(i=>i>=0))
let now=Date.now,random=Math.random

function roll(){
  let n=random()*100

  if(ready()){
    const p=config.customChance
    if(n<p)return N
    n=(n-p)*100/(100-p)
  }

  for(let i=0;i<T.tiers.length;i++){
    n-=T.tiers[i][1]

    if(n<0||i===T.tiers.length-1){
      const group=groups[i]
      return group[Math.min(group.length-1,Math.floor(random()*group.length))]
    }
  }
}

const prefix=T.key+(test?'.test.':'.')+config.channel+'.'
const memory=new Map()
let persistent=!demo&&!editor

function read(k){
  if(memory.has(k))return memory.get(k)

  if(persistent)try{
    return localStorage.getItem(prefix+k)
  }catch{
    persistent=false
  }

  return null
}

function save(k,v){
  memory.set(k,v)

  if(persistent)try{
    localStorage.setItem(prefix+k,v)
  }catch{}
}

function stored(id){
  let data
  try{
    data=JSON.parse(read('u.'+id))
  }catch{}

  return Array.isArray(data)?
    [...new Set(data.filter(i=>Number.isInteger(i)&&i>=0&&i<N+Number(!!C)))]:[]
}

const collection=id=>stored(id).filter(i=>i<total())

function record(turn){
  const {id,card}=turn,list=stored(id),fresh=!list.includes(card)

  if(fresh)list.push(card)

  save('u.'+id,JSON.stringify(list))
  turn.count=list.filter(i=>i<total()).length

  if(T.celebration&&fresh&&turn.count===total()&&!read('done.'+id)){
    save('done.'+id,'1')
    turn.complete=true
  }
}

const waiting=[],cooldowns=new Map(),shelfCooldowns=new Map()
let current=null,finish,context,master

function sound(){
  if(!config.sound||!config.volume)return

  try{
    if(!context){
      context=new AudioContext()
      master=context.createGain()
      master.connect(context.destination)
    }

    master.gain.value=config.volume/100
    if(context.state==='suspended')context.resume().catch(()=>{})

    for(const [start,f,end,length,amp] of [
      [.46,156,53,.2,.16],
      [.78,245,95,.11,.06],
      [1.03,215,90,.12,.06],
      [1.37,520,1120,.32,.062],
      [1.46,1060,1050,.58,.038],
      [1.5,1590,1570,.48,.018]
    ]){
      const osc=context.createOscillator()
      const gain=context.createGain()
      const t=context.currentTime+start

      osc.frequency.setValueAtTime(f,t)
      osc.frequency.exponentialRampToValueAtTime(end,t+length)
      gain.gain.setValueAtTime(.0001,t)
      gain.gain.exponentialRampToValueAtTime(amp,t+.016)
      gain.gain.exponentialRampToValueAtTime(.0001,t+length)
      osc.connect(gain).connect(master)
      osc.start(t)
      osc.stop(t+length+.01)
    }
  }catch{}
}

function draw(turn,animate){
  const i=turn.card
  const [name,tier]=i===N?[config.customName]:T.cards[i]
  const [label,,color]=i===N?C.tier:T.tiers[tier]

  unit.className=''
  unit.hidden=false
  unit.style.setProperty('--accent',color)

  render($('art'),i)

  $('tier').textContent=label
  $('count').textContent=T.count(turn.count,total())
  $('prize').hidden=!turn.complete
  $('prize').textContent=turn.complete?T.celebration:''

  layout()
  fit('title',name)
  fit('viewer',turn.name)

  if(animate){
    void unit.offsetWidth
    unit.className=turn.complete?'playing won':'playing'
    sound()
  }
}

function showShelf(turn){
  const list=collection(turn.id),grid=$('grid')

  turn.owned=list
  turn.count=list.length
  turn.total=total()
  cols=Math.ceil(turn.total/2)

  grid.textContent=''

  for(let i=0;i<turn.total;i++){
    const tile=document.createElement('div')
    const art=document.createElement('div')
    const missing=!list.includes(i)

    tile.className=missing?'missing':'lit'
    render(art,i,missing,'slot'+i+'_')
    tile.appendChild(art)
    grid.appendChild(tile)
  }

  layout()
  void shelf.offsetWidth
  shelf.hidden=false
  fit('owner',turn.name,cols*150)
  $('progress').textContent=T.count(turn.count,turn.total)
}

function next(){
  if(current||!waiting.length)return

  current=waiting.shift()

  if(current.shelf)showShelf(current)
  else{
    current.card=roll()
    record(current)
    draw(current,true)
  }

  finish=setTimeout(()=>{
    unit.hidden=true
    if(shelf)shelf.hidden=true
    current=null
    next()
  },6500)
}

function enqueue(id,name,isShelf=false){
  const t=now(),map=isShelf?shelfCooldowns:cooldowns

  if(waiting.length>=50||t<(map.get(id)??0))return false

  const seconds=isShelf?config.shelfCooldown:config.cooldown

  if(seconds)map.set(id,t+seconds*1000)

  if(map.size>500){
    for(const [k,v] of map)if(v<=t)map.delete(k)
  }

  waiting.push(isShelf?{id,name,shelf:true}:{id,name})
  next()
  return true
}

const unescapeTag=s=>s.replace(/\\(.)/g,(_,x)=>({s:' ',':':';',r:'\r',n:'\n','\\':'\\'}[x]??x))

function message(line){
  const m=/^@([^ ]+) +:([^! ]+)(?:![^ ]+)? +PRIVMSG +#([^ ]+) +:(.*)$/i.exec(line)
  if(!m||config.channel&&m[3].toLowerCase()!==config.channel)return false

  const tags=Object.create(null)

  for(const kv of m[1].split(';')){
    const pos=kv.indexOf('=')
    if(pos>0)tags[kv.slice(0,pos)]=unescapeTag(kv.slice(pos+1))
  }

  const id=tags['user-id'],login=m[2].toLowerCase()
  if(!/^\d+$/.test(id||'')||!/^[a-z0-9_]{1,25}$/.test(login))return false

  const [cmd,arg]=m[4].trim().toLowerCase().split(/\s+/)
  const reward=config.rewardId&&config.rewardId===tags['custom-reward-id']
  const isShelf=!!S&&cmd===S.command&&!reward
  const trigger=cmd===T.reset||cmd===config.command||reward||isShelf
  const known=read('n.'+login)

  if(known!==id&&(known||trigger||read('u.'+id))){
    const old=read('login.'+id)
    if(old&&old!==login&&read('n.'+old)===id)save('n.'+old,'')
    save('n.'+login,id)
    save('login.'+id,login)
  }

  if(!trigger)return false

  if(cmd===T.reset){
    if(!(tags.mod==='1'||/(^|,)(broadcaster|moderator)\/1(,|$)/.test(tags.badges||'')||login===config.channel))return false

    const target=(arg||'').replace(/^@/,'')
    if(!/^[a-z0-9_]{1,25}$/.test(target))return false

    const uid=read('n.'+target)
    if(!/^\d+$/.test(uid||''))return false

    save('u.'+uid,'[]')
    if(T.celebration)save('done.'+uid,'')

    cooldowns.delete(uid)
    shelfCooldowns.delete(uid)
    return true
  }

  return enqueue(id,plain(tags['display-name'])||login,isShelf)
}

function sample(){
  const n=Math.floor(random()*T.guests.length),id='sample'+n

  cooldowns.delete(id)
  enqueue(id,T.guests[n])
}

if(test){
  window.__test={
    feed:raw=>message(String(raw).replace(/[\r\n]+$/,'')),

    state:()=>JSON.parse(JSON.stringify({
      active:current,
      queue:waiting,
      config,
      total:total(),
      collections:Object.fromEntries(
        [...memory.keys()].filter(k=>k.startsWith('u.')).map(k=>[k.slice(2),collection(k.slice(2))])
      ),
      cooldowns:Object.fromEntries(cooldowns),
      shelf:current?.shelf?current:null,
      shelfCooldowns:Object.fromEntries(shelfCooldowns),
      custom:C?{
        status,
        ready:ready(),
        index:N,
        name:config.customName,
        file:config.customFile,
        chance:ready()?config.customChance:0
      }:null
    })),

    setClock:fn=>{now=fn},
    setRandom:fn=>{random=fn}
  }
}

function listen(){
  let socket=null,retry=null,delay=1000,watch,stopped=false

  function later(){
    if(stopped||socket||retry!==null)return

    retry=setTimeout(()=>{
      retry=null
      connect()
    },delay)

    delay=Math.min(delay*2,60000)
  }

  function connect(){
    if(socket||stopped)return

    let ws
    try{
      ws=new WebSocket('wss://irc-ws.chat.twitch.tv:443')
    }catch{
      later()
      return
    }

    socket=ws

    function arm(ms){
      clearTimeout(watch)
      watch=setTimeout(()=>ws.close(),ms)
    }

    arm(20000)

    const send=s=>{
      if(ws.readyState===1)ws.send(s+'\r\n')
    }

    ws.onopen=()=>{
      send('CAP REQ :twitch.tv/tags twitch.tv/commands')
      send('NICK justinfan'+Math.floor(10000000+Math.random()*89999999))
    }

    ws.onmessage=event=>{
      for(const line of String(event.data).split(/\r?\n/)){
        if(!line)continue

        if(line.startsWith('PING')){
          send('PONG'+line.slice(4))
          arm(420000)
        }else if(/^:\S+ 001 /.test(line)){
          send('JOIN #'+config.channel)
          delay=1000
          arm(420000)
        }else if(/^(?:\S+ +)?RECONNECT\b/.test(line)){
          ws.close()
        }else{
          message(line)
        }
      }
    }

    ws.onerror=()=>ws.close()

    ws.onclose=()=>{
      if(socket!==ws)return
      clearTimeout(watch)
      socket=null
      later()
    }
  }

  window.addEventListener('pagehide',()=>{
    stopped=true
    clearTimeout(retry)
    retry=null
    socket?.close()
  })

  window.addEventListener('pageshow',()=>{
    if(stopped){
      stopped=false
      connect()
    }
  })

  connect()
}

if(editor)settings()
else{
  loadPicture()

  if(demo){
    sample()
    setInterval(sample,7000)
  }
  else if(!test&&config.channel)listen()
}

function settings(){
  $('brand').textContent=T.title

  const fields=editor.elements,link=$('url'),note=$('status')
  const extra=$('options')

  if(F)extra.insertAdjacentHTML('beforeend',
    '<label>'+T.frameLabel+'<select name="frame">'+
    Object.keys(F).map(k=>'<option>'+k+'</option>').join('')+'</select></label>')

  if(S)extra.insertAdjacentHTML('beforeend',
    '<label>'+S.command+' cooldown (s)<input name="shelfCooldown" type="number" min="0" max="86400" required></label>')

  if(C)extra.insertAdjacentHTML('beforeend',
    '<label class="wide">'+C.label+'<input name="customName" maxlength="40" placeholder="Name"></label>'+
    '<label class="wide">Picture beside overlay.html<input name="customFile" placeholder="portrait.png" maxlength="255"></label>'+
    '<label>Chance (%)<input name="customChance" type="number" min="1" max="20" step="any" required></label>'+
    '<p id="imageStatus" role="status"></p>')

  for(const [k,v] of Object.entries(config)){
    if(k==='sound')fields[k].checked=v
    else fields[k].value=v
  }

  let index=0

  function preview(animate){
    clearTimeout(finish)

    if(index>=total())index=0

    draw({
      card:index,
      name:T.guests[index%T.guests.length],
      count:index+1
    },animate)

    if(animate)finish=setTimeout(()=>{unit.className=''},6500)
  }

  function pictureChanged(){
    if(ready())index=N
    preview(false)
    hint()
  }

  function hint(){
    if(C)$('imageStatus').textContent=({
      disabled:'Optional · PNG, JPG, WebP or GIF',
      loading:'Loading…',
      error:'Picture unavailable. Card omitted.',
      ready:'Picture loaded.'
    })[status]
  }

  function update(e){
    const obj={}

    for(const k of Object.keys(defaults))obj[k]=fields[k].value
    obj.sound=fields.sound.checked
    config=clean(obj)

    fields.channel.setCustomValidity(!config.channel?'Use a channel login without spaces.':'')

    fields.command.setCustomValidity(
      obj.command.trim().toLowerCase()!==config.command?
        'Choose one word other than '+reserved.join(' or ')+'.':''
    )

    if(C){
      fields.customFile.setCustomValidity(
        (obj.customFile.trim()||config.customName)&&!config.customFile?
          'Enter a local image filename only.':''
      )

      fields.customName.setCustomValidity(
        config.customFile&&!config.customName?'Enter a name.':''
      )

      loadPicture(pictureChanged)

      if(ready()&&e?.target?.name?.startsWith('custom'))index=N
      hint()
    }

    paint()

    $('size').textContent=Math.round(config.scale*100)+'%'
    $('level').textContent=config.volume+'%'
    fields.volume.disabled=!config.sound

    const url=new URL('overlay.html',location.href)
    url.search=new URLSearchParams(config)
    link.value=url.href

    note.textContent=editor.checkValidity()?'Ready to use':'Check the channel and settings before exporting.'

    layout()

    if(master)master.gain.value=config.sound?config.volume/100:0

    if(!e||e.target.name?.startsWith('custom')||e.target.name==='frame')preview(false)
  }

  editor.addEventListener('input',update)
  editor.addEventListener('submit',e=>e.preventDefault())

  $('play').onclick=()=>{
    index=(index+1)%total()
    preview(true)
  }

  $('save').onclick=()=>{
    update()
    if(!editor.reportValidity())return

    const blob=new Blob(['window.CONFIG = '+JSON.stringify(config,null,2)+'\n'],{type:'text/javascript'})
    const a=document.createElement('a')

    a.href=URL.createObjectURL(blob)
    a.download='config.js'
    a.click()

    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
    note.textContent='Replace config.js beside overlay.html with your download.'
  }

  $('copy').onclick=async()=>{
    update()
    if(!editor.reportValidity())return

    link.focus()
    link.select()

    try{
      await navigator.clipboard.writeText(link.value)
      note.textContent='Local URL copied.'
    }catch{
      note.textContent='URL selected. Press Ctrl+C or Command+C.'
    }
  }

  update()
}
})()
