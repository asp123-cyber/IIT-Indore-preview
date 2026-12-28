import {sportsViews} from './sports.js'
import {activities} from './activities.js'
import {residenceAt,inRoom} from './layout.js'
import {music} from './music.js'
import {boot} from './scene.js'
import {places,firstCafe} from './places.js'
import {atlas} from './map.js'
const $=id=>document.getElementById(id)
const shapes={
 cycle:'M5 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 16l4-8h7l-5 8H5Zm6 0L8 5H6m13 11L15 4h3',
 court:'M2 5h20v14H2z M12 5v14M8 6v12M16 6v12M2 12h6m8 0h6',
 bat:'M14 14c3-3 5-8 2-11S8 2 5 5s-4 7-1 10 6 2 7 2l5 5 3-3-5-5ZM5 8l9 8M20 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
 musicOn:'M9 18V5l12-2v13M9 9l12-2M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0ZM21 16a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0Z',
 musicOff:'M9 18v-6M9 6V5l12-2v13M14 8l7-1M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0ZM14 16q0-1 1-1.8M2 2l20 20',
 tune:'M3 6h3m5 0h10M3 12h10m5 0h3M3 18h5m5 0h8M11 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM13 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 fly:'M21 3 3 10l7.7 3.1L14 21z M10.7 13.1 21 3',
 walk:'M12 5a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 12 5ZM5 13l2-4 4.8-2 4.2 4 3 1 M12 7l-2 7 4 3 1.5 5M9.8 14l-1.5 4-4 3',
 map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4.3 4.3l2.1 2.1m11.2 11.2 2.1 2.1M4.3 19.7l2.1-2.1M17.6 6.4l2.1-2.1',
 sunset:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M2 9l2.5 2M22 9l-2.5 2',
 moon:'M21 14A9.5 9.5 0 1 1 10 3a8 8 0 0 0 11 11Z',
 down:'m6 9 6 6 6-6',prev:'m14 6-6 6 6 6',next:'m10 6 6 6-6 6',
 help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM9 9a3 3 0 1 1 4.5 2.6c-1.5.9-1.5 1.5-1.5 2.4M12 17h.01',
 expand:'M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5',
 shrink:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 play:'m6 4 13 8-13 8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',close:'M6 6l12 12M6 18 18 6',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 centre:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM2 12h4M18 12h4M12 2v4m0 12v4M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+shapes[id]+'" '+(id==='play'||id==='pause'?'style="fill:currentColor"':'')+'/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
function setup(s){
 const canvas=$('view'),menu=$('lights'),help=$('help'),map=$('atlas'),presets=[['Daylight','sun'],['Golden hour','sunset'],['Twilight','moon']]
 const charts=atlas(s,icon)
 music(icon)
 let active=new Map(),lastDistance
 const quality=$('qualities'),levels=$('levels'),settings=$('graphics')
 for(const [i,name] of ['Low','Medium','High','Ultra'].entries()){
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{hide();s.setQuality(i);settings.focus()}
  levels.append(button)
 }
 function hide(){quality.hidden=true;settings.setAttribute('aria-expanded','false');menu.hidden=true;$('lighting').setAttribute('aria-expanded','false')}
 function quiet(){let on=document.body.classList.toggle('clean');$('restore').hidden=!on;hide()}
 function clear(){s.keys.clear();active.clear();s.stick.x=s.stick.y=0;$('stick').firstElementChild.style.transform=''}
 function panel(which){
  hide();clear();s.dismount();s.stop();which.showModal()
  if(which===map)charts.open()
 }
 for(let modal of [map,help]){
  modal.querySelector('.close').onclick=()=>modal.close()
  modal.onclick=e=>{if(e.target===modal)modal.close()}
 }
 for(let [i,[name,shape]] of presets.entries()){
  let b=document.createElement('button');b.innerHTML='<i>'+icon(shape)+'</i>'+name
  b.onclick=()=>{hide();s.lighting(i)};menu.append(b)
 }
 settings.onclick=()=>{
  const open=quality.hidden;hide()
  quality.hidden=!open;settings.setAttribute('aria-expanded',String(open))
  $('renderer').textContent=s.info.renderer==='WebGL2'?'WebGL2 · Adaptive resolution':'WASM · Software rendering'
 }
 $('lighting').onclick=e=>{const show=menu.hidden;hide();menu.hidden=!show;$('lighting').setAttribute('aria-expanded',String(!menu.hidden))}
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#lighting,#lights,#graphics,#qualities'))hide()})
 $('guide').onclick=()=>{
  panel(help)
  const download=help.querySelector('a[download]')
  if(download&&!download.dataset.checked){
   download.dataset.checked='yes'
   // A source checkout can run before the first local packaging step.
   fetch(download.href,{method:'HEAD'}).then(r=>{download.hidden=!r.ok}).catch(()=>{download.hidden=true})
  }
 }
 $('map').onclick=$('mini').onclick=()=>panel(map)
 $('home').onclick=()=>{s.control('fly');s.jump(0)}
 $('prev').onclick=()=>s.jump(s.idx-1);$('next').onclick=()=>s.jump(s.idx+1)
 $('tour').onclick=s.play;$('restore').onclick=quiet
 $('walk').onclick=()=>s.control('walk');$('fly').onclick=()=>s.control('fly')
 $('screen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{quiet()}
 }
 document.onfullscreenchange=()=>{$('screen').innerHTML=icon(document.fullscreenElement?'shrink':'expand');s.disturb()}
 let resize=()=>{s.disturb();charts.draw()}
 addEventListener('resize',resize);addEventListener('blur',clear)
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
  if(e.target?.tagName==='SELECT')return
  if(e.target===$('volume')&&e.code!=='Escape')return
  if(!e.repeat){
   if(e.code==='Home')$('home').click()
   if(e.code==='KeyM')panel(map)
   if(e.code==='KeyH')quiet()
   if(e.code==='KeyC')$('ride').click()
   if(e.code==='Escape'){s.dismount();hide();s.stop();if(document.body.classList.contains('clean'))quiet()}
  }
  if(/^(Key[WASDQE]|ShiftLeft|ShiftRight|Arrow.*)$/.test(e.code)){e.preventDefault();s.keys.add(e.code)}
 })
 addEventListener('keyup',e=>s.keys.delete(e.code))
 const gap=()=>{let [a,b]=active.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);active.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(active.size===2)lastDistance=gap()
 }
 canvas.onpointerup=canvas.onpointercancel=e=>active.delete(e.pointerId)
 canvas.onpointermove=e=>{
  let p=active.get(e.pointerId);if(!p)return
  let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
  if(active.size===2){let d=gap();s.zoom((lastDistance-d)*.17);lastDistance=d}
  else s.look(dx*.0037,-dy*.0037)
 }
 canvas.onwheel=e=>{e.preventDefault();s.zoom(Math.max(-6,Math.min(6,e.deltaY*.035)))}
 const stick=$('stick')
 function moveStick(e){
  if(!stick.hasPointerCapture(e.pointerId))return
  let b=stick.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,len=Math.max(b.width*.31,Math.hypot(x,y))
  s.stick.x=x/len;s.stick.y=y/len
  stick.firstElementChild.style.transform='translate('+s.stick.x*26+'px,'+s.stick.y*26+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
 stick.onpointermove=moveStick
 stick.onlostpointercapture=()=>{s.stick.x=s.stick.y=0;stick.firstElementChild.style.transform=''}
 for(let [id,k] of [['up','KeyE'],['lower','KeyQ']]){
  $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);s.keys.add(k)}
  $(id).onlostpointercapture=()=>s.keys.delete(k)
 }
 const renderActivities=activities(s,clear)
 const lounge=$('lounge')
 lounge.onclick=()=>{clear();if(s.idx>=firstCafe)s.toggleArea();else s.visitRoom()}
 s.listen(cameraOnly=>{
  const hall=residenceAt(s.idx),cafe=s.idx>=firstCafe
  renderActivities(hall,cafe)
  lounge.hidden=!(hall||cafe)||s.tour
  if(hall||cafe){
   const label=cafe?(s.area?'Shop view':'Area view'):inRoom(hall,s.cam)?'Entrance':'Common room'
   if(lounge.textContent!==label)lounge.textContent=label
  }
  charts.minimap()
  if(s.idx===24&&s.mode==='walk')$('region').textContent=s.vsbLevel?'VSB · Floor '+s.vsbLevel:'VSB · Ground floor'
  if(s.idx===27&&s.mode==='walk')$('region').textContent=s.suiteLevel?'APJ · Floor '+s.suiteLevel:'APJ · Ground floor'
  if(cameraOnly)return
  ;[...levels.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(s.quality===i)))
  let [name,region]=places[s.idx]
  if(s.idx===24&&s.mode==='walk')region=s.vsbLevel?'VSB · Floor '+s.vsbLevel:'VSB · Ground floor'
  if(s.idx===27&&s.mode==='walk')region=s.suiteLevel?'APJ · Floor '+s.suiteLevel:'APJ · Ground floor'
  if(s.sport>0){name=sportsViews[s.sport].name;region='Sports Complex'}
  if(s.deck)region=s.deck===1?'First floor · Dining':'Second floor · Dining'
  if(s.feature==='court'){region=name;name='Badminton court'}
  if(s.feature==='shade'){region='PODs · DAH · CVR';name='Covered walk'}
  $('name').textContent=name;$('name').classList.toggle('long',name.length>18);$('region').textContent=region
  for(let id of ['fly','walk'])$(id).setAttribute('aria-pressed',String(s.mode===id))
  $('lift').hidden=s.mode==='walk'
  $('tour').querySelector('i').innerHTML=icon(s.tour?'pause':'play')
  $('tour').querySelector('span').textContent=s.tour?'Stop tour':'Start tour'
  $('lighting').querySelector('span').textContent=presets[s.light][0]
  $('lighting').querySelector('i').innerHTML=icon(presets[s.light][1])
  ;[...menu.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(s.light===i)))
 })
 $('loading').style.opacity='0';$('loading').style.pointerEvents='none';setTimeout(()=>$('loading').hidden=true,400)
}
boot().then(setup).catch(e=>{console.error(e);$('loadText').textContent='Unable to load the campus. Reload or open the supplied local server.'})
