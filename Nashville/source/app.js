import {years,eras,hours,times,seasons,weather,areas,places,describe} from './places.js'
import {details,markers,position} from './details.js'
import {createOrbit} from './orbit.js'
import {visitRoom} from './walk.js'
import {hasDoor} from './street.js'
import {visitBend} from './bend.js'
const $=id=>document.getElementById(id)
const small=()=>innerWidth<=700
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const icons={
  cube:'M12 2 2 7.5v9L12 22l10-5.5v-9L12 2ZM2 7.5l10 5.6 10-5.6M12 13.1V22',
  map:'M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
  help:'M12 2a10 10 0 1 1-.001 0M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.1-1 2.2M12 17h.01',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  night:'M20.9 13.5A9 9 0 0 1 10.5 3.1a9 9 0 1 0 10.4 10.4Z',
  dusk:'M3 17h18M6 21h12M7 14a5 5 0 1 1 10 0M12 2v3M4 6l2 2M18 8l2-2M2 13h2m16 0h2',
  rain:'M6 15a4 4 0 1 1 .6-8A6 6 0 0 1 18 9a3.5 3.5 0 1 1 .2 7M9 14l-1 4m5-3-1 5m4-2-.6 3',
  snow:'M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.5L7 6M17 18l-1-3.5 4-.5M4 14l4 .5L7 18M17 6l-1 3.5 4 .5',
  leaf:'M5 18C-2 8 12 5 20 3c0 13-4 20-15 15ZM3 21 15 9',
  down:'m6 9 6 6 6-6',close:'m6 6 12 12M6 18 18 6',arrow:'M4 12h16m-6-6 6 6-6 6',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6',
  play:'m6 4 13 8-13 8Z',pause:'M8 4v16M16 4v16'
}
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const close='<button class="icon" aria-label="Close" data-close>'+ico('close')+'</button>'
const top=title=>'<header><h2>'+title+'</h2>'+close+'</header>'
for(const b of document.querySelectorAll('[data-i]'))b.insertAdjacentHTML('afterbegin',ico(b.dataset.i))
const vp=$('viewport'),stage=$('stage'),place=$('place'),room=$('room'),dir=$('directory')
let era=0,season=0,hour=2,choice=null,clock=0,orbit=null,active3d=true,seq=0,toastTimer,hovered=null
const careerYear=Number(new URLSearchParams(location.search).get('year'))
if(careerYear)era=Math.max(0,years.findLastIndex(y=>y<=careerYear))
const route=[
  ['home',0,0,0],['cafe',0,0,0],['stag',0,1,1],['ridge',1,0,0],['ridge',2,0,1],['palace',3,2,2],['ridge',3,0,0],['depot',3,0,2]
]
let step=-1
function tourStep(n){
  if(n<0||n>=route.length){dismiss();return}
  stop()
  step=n
  const [id,y,s,t]=route[n]
  era=y;season=s;hour=t
  select(id,true)
  display()
  if($('next'))$('next').focus({preventScroll:true})
}
function journeyPanel(){
  if(street()){
    place.innerHTML='<header><span class="eyebrow">Riverfront · 2025</span>'+close+'</header><h2>June Ellis Way</h2><div class="tenant">Street dedication · Union Depot</div><button class="postcard" id="streetPhoto" aria-label="Enlarge street dedication"><img alt="June Ellis Way, beside Union Depot" src="'+asset('dedication')+'"></button><p>The old depot steps are full of people from the first writers’ night. June pulls the cover off the street sign. A little farther up the river, the studio lights are already on.</p>'
    $('streetPhoto').onclick=()=>{
      room.innerHTML=top('June Ellis Way')+'<img class="souvenir" src="'+asset('dedication')+'" alt="The street sign outside Union Depot at night">'
      room.showModal()
    }
  }else{
    $('inspect').remove()
    place.querySelector('.eyebrow').textContent='June’s story · '+years[era]
  }
  place.insertAdjacentHTML('beforeend','<div class="journey"><button id="prior" aria-label="Previous stop" '+(step===0?'disabled':'')+'>'+ico('arrow')+'</button><small>'+(step+1)+' / '+route.length+'</small><button id="next">'+(street()?'Finish':'Next stop')+ico('arrow')+'</button></div>')
  $('prior').onclick=()=>tourStep(step-1)
  $('next').onclick=()=>tourStep(step+1)
}
let zoom=1,x=0,y=0,w=0,h=0,target=null,lastView=null,version=0
const aspect=.776
const clamp=(a,m,M)=>Math.min(M,Math.max(m,a))
const city=()=>window.ART.map[years[era]]
const asset=name=>window.ART.images[name]||''
const roomPicture=name=>name&&(asset('hall-'+name)||asset(name))
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function message(t,duration=2400){
  clearTimeout(toastTimer);$('msg').textContent=t;$('msg').classList.toggle('on',!!t)
  if(t&&duration)toastTimer=setTimeout(()=>message(''),duration)
}
function state(){return {year:years[era],hour,season}}
function refresh(){
  document.body.dataset.light=hours[hour]
  $('chapter').textContent=years[era]+' · '+eras[era]
  $('lighting').innerHTML=ico([hours[hour],'leaf','snow','rain'][season])+'<span>'+times[hour]+'</span>'+ico('down')
  $('lighting').title=times[hour]+' · '+weather[season]
  for(const b of $('eras').children)b.setAttribute('aria-current',+b.dataset.era===era)
  $('mode').innerHTML=ico(active3d?'map':'cube')+'<span>'+(active3d?'Map view':'3D view')+'</span>'
  $('mode').setAttribute('aria-pressed',active3d)
  $('mode').title=active3d?'Return to the rendered map':'Explore the 3D model'
  $('mode').setAttribute('aria-label',$('mode').title)
  $('orbit').hidden=!active3d;stage.hidden=active3d
  $('roam').hidden=!active3d
  if(choice)panel()
  climate()
  particles()
}
async function display(){
  const turn=++seq;refresh()
  if(active3d){
    try{
      if(!orbit)orbit=createOrbit($('orbit'),window.ART.models,marker)
      if(orbit.year!==years[era])$('roam').disabled=true
      if(orbit.year!==years[era])message('Opening the model…',0)
      await orbit.update(state())
      if(turn!==seq)return
      orbit.show(true)
      $('roam').disabled=false
      if(choice)orbit.focus(choice,available(),street())
      message('')
    }catch(e){
      if(turn!==seq)return
      console.warn(e);active3d=false;if(choice?.startsWith('bway'))dismiss(false);message('3D needs WebGL 2. The illustrated map is available.');display()
    }
    return
  }
  orbit?.show(false)
  let name=[years[era],seasons[season],hours[hour]].join('-')
  const path=asset(name)
  if(!path){message('This lighting study is still rendering.');return}
  if(stage.lastChild?.dataset.key===name)return
  const img=new Image();img.alt='Nashville, '+years[era]+' · '+weather[season]+' · '+times[hour];img.dataset.key=name;img.src=path
  for(let retry=0;retry<4;retry++){
    if(turn!==seq)return
    try{await img.decode();break}
    catch{if(retry===3){if(turn===seq)message('Could not open this city view.');return}await wait(90)}
  }
  if(turn!==seq)return
  const old=Array.from(stage.children)
  img.style.opacity=old.length?'0':'1'
  stage.append(img);void img.clientWidth;img.style.opacity=1
  for(const el of old)el.style.opacity=0
  await wait(580);for(const el of old)el.remove()
}
function available(){
  let width=innerWidth,height=innerHeight,left=0,top=0
  if(choice){
    const r=place.getBoundingClientRect()
    if(small()){height=r.top-12;top=56;height-=top}
    else{width=r.left-16;top=60;height-=top+73}
  }
  return {cx:left+width/2,cy:top+height/2,width,height}
}
function units(){
  const offset=small()?176:innerHeight<600?60:104
  w=Math.min(innerWidth*(small()?2.26:.965),(innerHeight-offset)/.598)
  h=w*aspect
  stage.style.width='4096px';stage.style.height='3178px'
}
function reset(animate=true,full=false){
  lastView=null
  const z=small()&&full?innerWidth*.997/w:1
  move(z,(innerWidth-w*z)/2,innerHeight*.5-h*z*.502-(small()?13:3),animate)
  orbit?.reset()
}
function marker(px,py){
  const m=$('locator');m.style.display=choice&&!street()&&px>-1&&py>5?'block':'none'
  m.style.left=px+'px';m.style.top=py+'px'
}
function draw(){
  stage.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(zoom*w/4096)+')'
  if(!active3d&&choice){const p=street()?dedication():city()[choice].entry;marker(x+p[0]*w*zoom,y+p[1]*h*zoom)}
  if(!choice)marker(-1,-1)
}
function move(z,l,t,animate=false){
  const id=++version
  z=clamp(z,.39,5.6)
  const center=available()
  l=clamp(l,center.cx-.996*w*z,center.cx-.023*w*z)
  t=clamp(t,center.cy-.897*h*z,center.cy-.089*h*z)
  if(!animate||reduce.matches){zoom=z;x=l;y=t;draw();return}
  const start=performance.now(),az=zoom,ax=x,ay=y
  function frame(now){
    if(id!==version)return
    const p=1-(1-clamp((now-start)/460,0,1))**3
    zoom=az+(z-az)*p;x=ax+(l-ax)*p;y=ay+(t-ay)*p;draw()
    if(p<1)requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
function zoomAt(f,px=innerWidth*.5,py=innerHeight*.5){
  hideHover()
  if(active3d)return orbit?.zoom(f)
  const z=clamp(zoom*f,.39,5.6)
  move(z,px-(px-x)*z/zoom,py-(py-y)*z/zoom)
}
function street(){return step===route.length-1}
function dedication(){
  const [o,i,j]=city().origin
  return [0,1].map(k=>o[k]+15.8*(i[k]-o[k])-16.5*(j[k]-o[k]))
}
function focus(){
  if(!choice)return
  const a=available(),p=city()[choice]
  if(active3d){orbit?.focus(choice,a,street());return}
  const z=clamp(Math.min(a.width*.62/(w*.132),a.height*.66/(h*.143)),.75,3.22)
  if(street()){const [u,v]=dedication();move(z,a.cx-w*z*u,a.cy-h*z*v,true);return}
  move(z,a.cx-w*z*(p.roof[0]*.76+p.entry[0]*.24),a.cy-h*z*(p.roof[1]*.67+p.entry[1]*.33),true)
}
function resize(){
  units();orbit?.resize();particles()
  if(choice){lastView=null;focus()}else reset(false)
}
function panel(){
  const p=describe(choice,era),open=p.open[hour]==='1'
  const walkable=!!window.ART.walk?.[p.room]
  const stroll=active3d&&hasDoor(p.id)
  const status=p.open==='000'?'Vacant':open?'Open now':'Closed now'
  const hoursText={'111':'All day','100':'Daytime','011':'Evening & late','110':'Day & evening','000':'Between tenants'}[p.open]
  place.innerHTML='<header><span class="eyebrow">'+p.area+' · '+years[era]+'</span>'+close+'</header><h2>'+p.name+'</h2><div class="tenant">'+p.role+' · '+p.tenant+'</div><div class="hours row"><span class="'+(open?'':'off')+'">'+status+'</span>'+hoursText+'</div><p>'+p.story+'</p>'+
    (walkable?'<button class="primary" id="walk">'+ico('cube')+' Walk inside</button>':'')+
    (stroll?'<button class="'+(walkable?'second':'primary')+'" id="stroll">Walk the street here</button>':'')+
    (p.id==='depot'?'<button class="second" id="bus">Take the bus to New Orleans '+ico('arrow')+'</button>':'')+
    (roomPicture(p.room)?'<button class="'+(walkable||stroll?'second':'primary')+'" id="enter">'+(walkable?'Inspect room':open?'Step inside':'Preview interior')+' '+ico('arrow')+'</button>':'')+
    '<button class="'+(walkable||stroll||roomPicture(p.room)?'second':'primary')+'" id="inspect">'+p.action+'</button><p class="note" id="note" hidden>'+p.preview+'</p>'
  if(step>=0)journeyPanel()
  place.scrollTop=0
  if($('enter'))$('enter').onclick=enter
  if($('walk'))$('walk').onclick=async e=>{
    const button=e.currentTarget
    button.disabled=true
    try{await room3d(p)}
    catch(error){
      console.warn(error)
      message('3D unavailable. Use Inspect room to see the interior.')
    }finally{button.disabled=false}
  }
  if($('stroll'))$('stroll').onclick=()=>roam(p.id)
  if($('bus'))$('bus').onclick=()=>travel()
  if($('inspect'))$('inspect').onclick=()=>{
    $('note').hidden=!$('note').hidden
    if(!$('note').hidden)$('note').scrollIntoView({block:'nearest'})
    if(small())focus()
  }
}
function room3d(p){return visitRoom(p,{skyline:(id,z)=>active3d?orbit?.skyline(id,z):null})}
function roam(start){
  stop();dismiss(false);hideHover()
  orbit.walk(vp,id=>room3d(describe(id,era)),id=>describe(id,era).name,start)
}
async function travel(){
  stop();dir.close()
  message('Catching the bus to New Orleans…',0)
  try{await visitBend();message('')}
  catch(e){console.warn(e);message('New Orleans needs WebGL 2.')}
}
function enter(){
  const p=describe(choice,era)
  const hall=asset('hall-'+p.room)
  const source=hall||asset(p.room)
  // Photographs carry their own marker positions. The older drawings project the prop coordinates.
  const placed=hall&&markers[p.room]
  const locate=(point,i)=>placed?placed[i]:position(p.room,point)
  const points=details[p.room].map((point,i)=>placed?.[i][2]?[0,0,0,placed[i][2],placed[i][3]]:point)
  const spots=points.map((point,i)=>{
    const [px,py]=locate(point,i)
    return '<button class="spot" data-spot="'+i+'" aria-label="'+point[3]+'" title="'+point[3]+'" aria-pressed="false" style="left:'+px+'%;top:'+py+'%">'+ico('plus')+'</button>'
  }).join('')
  room.innerHTML=top(p.name)+'<div class="room-layout"><div class="frame"><div class="room-art"><img alt="'+p.name+' · interior" src="'+source+'">'+spots+'</div></div>'+
    '<section><div class="eyebrow">'+p.role+' · '+years[era]+'</div><div id="observations" aria-live="polite"></div>'+
    '<button id="roomAction" class="primary">'+p.action+'</button><button id="backRoom" class="second" hidden>Room overview</button></section></div>'
  if(hall)room.querySelector('.room-art').style.aspectRatio='8 / 5'
  const buttons=Array.from(room.querySelectorAll('[data-spot]'))
  let current=null
  function spaceMarkers(){
    const art=room.querySelector('.room-art'),width=art.clientWidth,height=art.clientHeight
    const targets=points.map(locate)
    const xy=targets.map(([px,py])=>[px*width/100,py*height/100])
    for(let iter=0;iter<8;iter++)for(let i=0;i<xy.length;i++)for(let j=i+1;j<xy.length;j++){
      const a=xy[i],b=xy[j],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
      if(d<48&&d>0){
        const q=(48-d)/d*.5
        a[0]-=dx*q;a[1]-=dy*q;b[0]+=dx*q;b[1]+=dy*q
      }
    }
    buttons.forEach((button,i)=>{
      button.style.left=xy[i][0]+'px'
      button.style.top=xy[i][1]+'px'
    })
  }
  const inspect=i=>{
    current=i===current?null:i
    const point=points[current]
    for(const [idx,b] of buttons.entries())b.setAttribute('aria-pressed',idx===current)
    $('observations').innerHTML=point?'<h3>'+point[3]+'</h3><p>'+point[4]+'</p>':current==='action'?'<h3>'+p.action+'</h3><p>'+p.preview+'</p>':'<p>'+p.story+'</p><small>Choose a + to take a closer look.</small>'
    $('roomAction').hidden=current==='action'
    $('backRoom').hidden=current===null
    if(current==='action')$('backRoom').focus({preventScroll:true})
    if(small()&&current!==null)$('observations').scrollIntoView({block:'nearest'})
  }
  buttons.forEach((b,i)=>b.onclick=()=>inspect(i))
  $('roomAction').onclick=()=>inspect('action')
  $('backRoom').onclick=()=>{inspect(null);room.scrollTop=0}
  inspect(null)
  room.showModal()
  const ro=new ResizeObserver(spaceMarkers)
  ro.observe(room.querySelector('.room-art'));spaceMarkers()
  room.addEventListener('close',()=>ro.disconnect(),{once:true})
  room.scrollTop=0
}
function select(id,touring=false){
  if(!active3d&&id.startsWith('bway')){active3d=true;display()}
  if(!touring)step=-1
  hideHover()
  if(!choice)lastView=[zoom,x,y]
  choice=id;document.body.classList.add('inspecting');place.hidden=false;panel()
  place.querySelector('button').focus({preventScroll:true})
  focus()
}
function dismiss(restore=true){
  if(!choice)return
  step=-1;choice=null;place.hidden=true;document.body.classList.remove('inspecting')
  marker(-1,-1)
  if(active3d)orbit?.unfocus(restore)
  if(restore){if(lastView)move(...lastView,true);else reset()}
  lastView=null
}
function directory(){
  dir.innerHTML=top('Places')+'<button id="story" class="second">Follow June · 1990–2025 '+ico('arrow')+'</button><button id="bend" class="second">Visit New Orleans · Crescent Bend '+ico('arrow')+'</button><input type="search" id="find" autofocus placeholder="Find a place or activity" aria-label="Find a place or activity"><div id="results"></div>'
  function search(){
    const q=$('find').value.toLowerCase().trim()
    $('results').innerHTML=areas.map(area=>{
      const items=places.map(({id})=>describe(id,era)).filter(p=>p.area===area&&[p.name,p.tenant,p.role,p.area,p.action,p.story].join(' ').toLowerCase().includes(q))
      if(!items.length)return ''
      return '<section><h3>'+area+'</h3>'+items.map(p=>'<button data-id="'+p.id+'">'+p.name+' <small>'+p.role+'</small></button>').join('')+'</section>'
    }).join('')||'<p class="note">No matches. Try “studio” or “radio”.</p>'
  }
  $('story').onclick=()=>{dir.close();tourStep(0)}
  $('bend').onclick=travel
  search();$('find').oninput=search
  $('find').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()}
  if(small()||window.parent!==window)$('find').removeAttribute('autofocus')
  dir.showModal();dir.scrollTop=0
}
function climate(){
  const opt=(k,names,marks,value)=>'<div class="options">'+names.map((name,i)=>'<button data-'+k+'="'+i+'" aria-pressed="'+(i===value)+'">'+ico(marks[i])+name+'</button>').join('')+'</div>'
  $('climate').innerHTML=top('City lights')+'<h3>Time of day</h3>'+opt('time',['Noon','Dusk','Night'],hours,hour)+'<h3>Season</h3>'+opt('season',['Summer','Fall','Winter','Spring'],['sun','leaf','snow','rain'],season)+'<div class="row"><small>'+weather[season]+' · '+times[hour]+'</small><button id="cycle">'+ico(clock?'pause':'play')+(clock?'Pause':'Cycle time')+'</button></div>'
}
function stop(){clearInterval(clock);clock=0}
function setEra(i){
  if(era===i&&step<0)return
  step=-1;era=i;hideHover();display();if(choice&&!active3d)focus()
}
$('eras').innerHTML=years.map((yr,i)=>'<button data-era="'+i+'" title="'+eras[i]+'">'+yr+'</button>').join('')
$('places').onclick=directory
$('lighting').onclick=()=>{climate();$('climate').showModal()}
$('mode').onclick=()=>{dismiss(false);active3d=!active3d;reset(false);hideHover();display()}
$('help').onclick=()=>{
  $('guide').innerHTML=top('Explore Nashville')+'<p>This is a visual study of June Ellis’s career. It never reads or writes a game save.</p><h3>Visit a place</h3><p>Choose Walk to explore the streets. Drag to turn, use the arrow pad to move, and tap the venue name to go inside. Choose a building or search Places, then pick Walk the street here to start outside its door. On the street, N and P jump between venues. Follow the freight warehouse by the bridge from 1990 to 2025.</p><h3>Move around</h3><p>Drag the map to pan. Pinch or scroll to zoom. In 3D, drag to orbit and use two fingers or Shift + drag to pan. The center zoom button resets the view.</p><h3>Change the scene</h3><p>Pick a year below or use the clock to change the light and season. The illustrated map shows the full seasonal artwork. The live model uses simplified lighting and foliage.</p><h3>Sound</h3><p>The streets, venues and river have sound. The speaker button turns it off everywhere in the city.</p><h3>New Orleans</h3><p>Open Places or Union Depot to ride to Crescent Bend. Walk the gallery street to the bandstand and on to the river.</p>'
  $('guide').showModal()
}
$('in').onclick=()=>zoomAt(1.32)
$('out').onclick=()=>zoomAt(.76)
$('fit').onclick=()=>{dismiss(false);reset(true,true)}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(el){
    const d=el.dataset
    if('close'in d){const dialog=el.closest('dialog');dialog?dialog.close():dismiss()}
    if('era'in d)setEra(+d.era)
    if('id'in d){dir.close();select(d.id)}
    if('season'in d){season=+d.season;display();$('climate').close()}
    if('time'in d){stop();hour=+d.time;display();$('climate').close()}
    if(el.id==='cycle'){
      if(clock)stop()
      else{hour=(hour+1)%3;clock=setInterval(()=>{if(!document.hidden&&!document.querySelector('dialog[open]')){hour=(hour+1)%3;display()}},8500)}
      display();$('climate').close()
    }
  }else if(e.target.tagName==='DIALOG'){
    const r=e.target.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
  }
})
function hit(px,py){
  if(active3d)return orbit?.hit(px,py)
  const u=(px-x)/(w*zoom),v=(py-y)/(h*zoom)
  let best=null,score=1e8
  for(const p of places){
    if(!city()[p.id])continue
    const {corners:c,roof,entry}=city()[p.id]
    const vs=[c[1],c[3],c[7],c[6],c[4],c[0]]
    let inside=true
    for(let i=0;i<vs.length;i++){
      const a=vs[i],b=vs[(i+1)%vs.length]
      if((b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0])<-.00018){inside=false;break}
    }
    if(inside){
      const d=(u-(roof[0]*.73+entry[0]*.27))**2+(v-(roof[1]*.6+entry[1]*.4))**2*.61
      if(d<score){score=d;best=p.id}
    }
  }
  return best
}
const hover=$('hover')
function hideHover(){hovered=null;hover.style.display='none';vp.style.cursor='grab'}
function highlight(px,py){
  const id=hit(px,py)
  if(!id){hideHover();return}
  vp.style.cursor='pointer'
  if(hovered!==id){hovered=id;hover.textContent=describe(id,era).name;hover.style.display='block'}
  const margin=hover.offsetWidth/2+7
  hover.style.left=clamp(px,margin,innerWidth-margin)+'px';hover.style.top=Math.max(64,py)+'px'
}
let pointers=new Map(),drag=false,anchor,pinch
function pair(){
  const [a,b]=Array.from(pointers.values())
  return {cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)}
}
vp.onpointerdown=e=>{
  vp.setPointerCapture(e.pointerId);hideHover();vp.style.cursor='grabbing'
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===1){anchor=[e.clientX,e.clientY];drag=false}
  if(pointers.size===2){pinch=pair();drag=true}
}
vp.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev){if(e.pointerType!=='touch'&&!pointers.size)highlight(e.clientX,e.clientY);return}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===2){
    const q=pair()
    if(pinch.d&&q.d){
      const scale=q.d/pinch.d
      if(active3d){orbit?.pan(q.cx-pinch.cx,q.cy-pinch.cy);orbit?.zoom(scale)}
      else{
        const next=clamp(zoom*scale,.39,5.6)
        move(next,q.cx-(pinch.cx-x)*next/zoom,q.cy-(pinch.cy-y)*next/zoom)
      }
    }
    pinch=q;return
  }
  if(Math.hypot(e.clientX-anchor[0],e.clientY-anchor[1])>5)drag=true
  if(drag){
    const dx=e.clientX-prev.x,dy=e.clientY-prev.y
    if(active3d){if(e.shiftKey||e.buttons===2)orbit?.pan(dx,dy);else orbit?.rotate(dx,dy)}
    else move(zoom,x+dx,y+dy)
  }
}
vp.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(!pointers.size&&!drag){
    const id=hit(e.clientX,e.clientY)
    if(id&&choice===id&&$('walk'))$('walk').click();else if(id)select(id);else dismiss()
  }
  if(!pointers.size)hideHover()
}
vp.onpointercancel=e=>{drag=true;pointers.delete(e.pointerId);hideHover()}
vp.onpointerleave=hideHover
vp.oncontextmenu=e=>e.preventDefault()
vp.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-clamp(e.deltaY,-180,180)*.0019),e.clientX,e.clientY)},{passive:false})
window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||document.body.classList.contains('roaming'))return
  if(choice&&e.code==='KeyE'&&!e.repeat&&$('walk')){$('walk').click();return}
  if(e.key==='Escape')dismiss()
  if(e.key==='+'||e.key==='=')zoomAt(1.25)
  if(e.key==='-')zoomAt(.8)
  if(e.key==='0')$('fit').click()
  if(e.key==='/'&&!e.ctrlKey){e.preventDefault();directory()}
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    const dx=e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0,dy=e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0
    if(active3d)orbit?.rotate(dx,dy);else move(zoom,x+dx,y+dy)
  }
})
let fxFrame
function particles(){
  const c=$('weatherFx'),ctx=c.getContext('2d');cancelAnimationFrame(fxFrame)
  c.width=innerWidth;c.height=innerHeight
  if(!season||reduce.matches)return
  const count=Math.min(450,Math.round(c.width*c.height/[0,32000,8100,3700][season]))
  const flakes=Array.from({length:count},()=>[Math.random()*c.width,Math.random()*c.height,.31+.76*Math.random()])
  let last=0
  function frame(t){
    fxFrame=requestAnimationFrame(frame)
    if(t-last<30)return
    const dt=Math.min(55,t-last)/1000;last=t
    ctx.clearRect(0,0,c.width,c.height)
    for(const p of flakes){
      const [x,y,k]=p
      p[0]=(x+(season===3?-161:24+Math.cos(y*.024)*28)*k*dt+c.width)%c.width
      p[1]=(y+[0,72,93,793][season]*dt*k)%c.height
      ctx.fillStyle=season===1?'#ef9b46a1':'#fff8eec4'
      if(season===3){ctx.strokeStyle='#b1deff62';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2*k,y+12*k);ctx.stroke()}
      else{ctx.beginPath();ctx.ellipse(x,y,k*(season===1?5:2),k*2,t*.003+x,0,Math.PI*2);ctx.fill()}
    }
  }
  fxFrame=requestAnimationFrame(frame)
}
$('roam').onclick=()=>roam()
window.addEventListener('resize',resize)
resize()

display()
