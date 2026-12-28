import {isSuite,suiteFloors,suiteUnits} from './suites.js'
import {roomsOn} from './vsb.js'
import {sportsViews} from './sports.js'
import {firstCafe} from './places.js'
import {inRoom,walkLevel} from './layout.js'
import {clamp} from './world.js'
const $=id=>document.getElementById(id)
const {min,max,abs,sin,cos,PI}=Math
const label=(el,str)=>{if(el.textContent!==str)el.textContent=str}
const distance=m=>m>=1000?(m/1000).toFixed(2)+' km':Math.floor(m)+' m'

// One crossing of the table. Solve for the vertical velocity so each shot
// first bounces beyond the net. The restitution determines its return height.
export function shot(from,to,direction,duration){
 const bounce=.765*duration,gravity=9.81,vy=(gravity*.5*bounce*bounce-.25)/bounce
 const rebound=(gravity*bounce-vy)*.83
 return time=>{
  const t=min(duration,time),f=t/duration,u=t-bounce
  return {x:direction*(2*f-1)*1.32,z:from+(to-from)*f,
   height:.029+(u<0?.25+vy*t-.5*gravity*t*t:rebound*u-.5*gravity*u*u)}
 }
}

export function activities(s,clear){
 const row=$('activities'),ride=$('ride'),court=$('court'),shade=$('canopy')
 const dialog=$('training'),field=$('playfield'),g=field.getContext('2d')
 const begin=$('begin'),score=$('score'),cue=$('cue'),slower=$('slower'),faster=$('faster')
 const bike=s.bike,reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let session,raf,previous,game
 const pressed=new Set()
 const level=$('vsbLevel'),spot=$('vsbSpot')
 for(let n=0;n<=6;n++)level.add(new Option(n?'Floor '+n:'Ground',n))
 for(const [key,name] of Object.entries({entry:'Entrance',lobby:'Central lobby · G',westView:'Left open view',view:'Right open view',middle:'Middle corridor',left:'Left wing',right:'Right wing',mess:'Mess · G',common:'Common room · 1'}))spot.add(new Option(name,key))
 for(let i=1;i<=6;i++)spot.add(new Option('Lift L'+i+' · '+(i<3?'Mess':i<5?'Right':'Left'),'L'+i))
 for(let i=1;i<=5;i++)spot.add(new Option(i===5?'Emergency stairs':'Stairs '+i,'S'+i))
 for(let i=1;i<=4;i++)spot.add(new Option('Washroom · Stairs '+i,'W'+i))
 const roomStart=spot.length
 let displayed
 function showRooms(n){
  const rooms=roomsOn(n)
  if(displayed===rooms)return
  displayed=rooms
  spot.length=roomStart
  for(const i of [...rooms.keys()].sort((a,b)=>a-b))spot.add(new Option('Room '+String(i).padStart(2,'0'),'R'+i))
 }
 showRooms(s.vsbLevel)
 level.onchange=()=>{clear();s.visitVSB(+level.value);level.blur()}
 spot.onchange=()=>{clear();s.visitVSB(s.vsbLevel,spot.value);spot.value='';spot.blur()}
 const sLevel=$('suiteLevel'),sSpot=$('suiteSpot')
 for(const [key,name] of Object.entries({entry:'Entrance',common:'Common room',left:'Left corridor',right:'Right corridor',rear:'Rear corridor'}))sSpot.add(new Option(name,key))
 for(let i=1;i<=4;i++)sSpot.add(new Option('Lift L'+i+' · '+(i<3?'Left':'Right'),'L'+i))
 for(let i=1;i<=4;i++)sSpot.add(new Option('Stairs S'+i+' · '+(i<3?'Front':'Rear'),'S'+i))
 const unitStart=sSpot.length
 let shownSuiteFloor=-1,shownSuiteHall=null
 function showSuite(hall,n){
  const count=suiteFloors(hall)
  if(shownSuiteHall!==hall){
   shownSuiteHall=hall;sLevel.length=0
   for(let f=0;f<count;f++)sLevel.add(new Option(f?'Floor '+f:'Ground',f))
   shownSuiteFloor=-1
  }
  if(shownSuiteFloor===n)return
  shownSuiteFloor=n;sSpot.length=unitStart
  for(const [slot,,,tag] of suiteUnits)sSpot.add(new Option('Set '+String(n*100+slot).padStart(3,'0')+' · '+tag,'U'+slot))
 }
 sLevel.onchange=()=>{clear();s.visitSuite(+sLevel.value,null,s.idx);sLevel.blur()}
 sSpot.onchange=()=>{clear();s.visitSuite(s.suiteLevel,sSpot.value,s.idx);sSpot.value='';sSpot.blur()}
 const facility=$('facility')
 sportsViews.forEach(({name},i)=>facility.add(new Option(i?name:'Entrance',i)))
 const visit=i=>{clear();s.visitSport((i+sportsViews.length)%sportsViews.length);facility.blur()}
 facility.onchange=()=>visit(+facility.value)
 $('sportPrev').onclick=()=>visit(s.sport<0?-1:s.sport-1)
 $('sportNext').onclick=()=>visit(s.sport+1)
 const decks=row.querySelectorAll('[data-dining]')
 for(const b of decks)b.onclick=()=>{clear();s.visitDining(+b.dataset.dining)}
 ride.onclick=()=>{if((!row.hidden&&!ride.hidden)||bike.active){clear();s.ride()}}
 $('park').onclick=()=>{clear();s.dismount()}
 court.onclick=()=>{clear();s.showFeature('court')}
 shade.onclick=()=>{clear();s.showFeature('shade')}
 $('ping').onclick=()=>open(true)
 $('run').onclick=()=>open(false)
 $('leave').onclick=()=>dialog.close()
 dialog.onclose=()=>{
  cancelAnimationFrame(raf);pressed.clear()
  $('view').style.transform=''
  session.restore();session=null;game=null
 }
 function resize(){
  const density=min(2,devicePixelRatio)
  field.width=Math.round(innerWidth*density);field.height=Math.round(innerHeight*density)
  g.setTransform(density,0,0,density,0,0)
 }
 addEventListener('resize',()=>{if(session){resize();session.redraw()}})
 function open(table){
  clear()
  session=s.station(table)
  if(!session)return
  resize();pressed.clear()
  dialog.classList.toggle('running',!table)
  begin.hidden=false;slower.hidden=faster.hidden=table
  $('sport').textContent=table?'Table tennis':'Treadmill'
  dialog.setAttribute('aria-label',$('sport').textContent)
  game=table?tennis():treadmill()
  dialog.showModal();previous=performance.now()
  raf=requestAnimationFrame(loop)
 }
 function loop(now){
  if(!dialog.open)return
  const dt=clamp((now-previous)/1000,0,.08)
  previous=now
  if(!document.hidden){
   g.clearRect(0,0,innerWidth,innerHeight)
   game.frame(dt)
  }
  raf=requestAnimationFrame(loop)
 }
 function pause(){
  pressed.clear();bike.speed=bike.steer=0
  if(game)game.pause()
 }
 addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 dialog.onkeydown=e=>{
  if(e.code==='Escape')return
  if(e.code==='Space'||e.code==='Enter'&&e.target===dialog){
   e.preventDefault()
   if(!e.repeat)begin.click()
  }
  if(/^(Key[WASD]|Arrow.*)$/.test(e.code)){
   e.preventDefault();pressed.add(e.code)
   if(!e.repeat&&!slower.hidden){
    if(['ArrowUp','KeyW'].includes(e.code))faster.click()
    if(['ArrowDown','KeyS'].includes(e.code))slower.click()
   }
  }
 }
 dialog.onkeyup=e=>pressed.delete(e.code)
 field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);game.pointer?.(e,true)}
 field.onpointermove=e=>game.pointer?.(e,false)
 function treadmill(){
  let speed=8,time=0,metres=0,phase=0,running=false
  function run(v){
   running=v
   begin.textContent=running?'Pause':time?'Resume':'Start run'
   cue.textContent=running?'':'Adjust speed with + / − or W / S'
  }
  run(false);begin.onclick=()=>run(!running)
  const adjust=d=>{speed=clamp(speed+d,2,20);slower.disabled=speed===2;faster.disabled=speed===20}
  slower.onclick=()=>adjust(-1);faster.onclick=()=>adjust(1);adjust(0)
  return {pause(){run(false)},frame(dt){
   if(running){
    time+=dt;metres+=speed*dt/3.6;phase+=dt*(9+.75*speed)
   }
   const moving=running&&!reduce.matches
   const lift=moving?sin(phase)*.006*innerHeight:0
   $('view').style.transform=moving?'translateY('+lift+'px) scale(1.018)':''
   const stamp=[Math.floor(time/60),Math.floor(time%60)].map(x=>String(x).padStart(2,'0')).join(':')
   label(score,stamp+'  ·  '+distance(metres)+'  ·  '+speed+' km/h')
   // Live speed and cadence readout on the treadmill console.
   const f=(innerWidth<innerHeight?max(innerWidth,innerHeight*.76):innerHeight)*.5/Math.tan(34*PI/180)
   const w=min(.55*innerWidth,.36*f)
   g.save();g.translate(innerWidth*.5,innerHeight*.5+f*.106+lift)
   g.fillStyle='#112739';g.fillRect(-w*.5,-w*.185,w,.37*w)
   g.fillStyle='#d1ffec';g.textAlign='center';g.font='bold '+w*.143+'px monospace'
   g.fillText(speed+'.0',0,w*.008)
   for(let j=0;j<20;j++){
    g.fillStyle=j<speed?(j<12?'#70edca':'#ffca70'):'#345562'
    g.fillRect(w*(j*.042-.42),w*.068,w*.032,w*(.031+.015*sin(j*.7-phase)))
   }
   g.restore()
  }}
 }
 function tennis(){
  const bat=1.32
  let you=0,rival=0,player=0,cpu=0,target=0,aim=0,ball=null,age=0,dir=1,rally=0,flight=0
  let ended=false,paused=false,swing=0
  const focal=()=>(innerWidth<innerHeight?max(innerWidth,innerHeight*.76):innerHeight)*.5/Math.tan(PI/6)
  // Match the scene's table axis, camera pitch, eye height and focal length.
  function project(x,z,height){
   const along=x+2.49,y=height-.91,scale=focal()/(cos(.384)*along-sin(.384)*y)
   return [innerWidth/2+z*scale,innerHeight/2-(cos(.384)*y+sin(.384)*along)*scale,scale]
  }
  function point(won){
   if(won)you++;else rival++
   ended=max(you,rival)>=5;ball=null;paused=false
   cue.textContent=ended?(won?'You won the match!':'Campus won this round'):(won?'Your point':'Campus scores')+'  ·  '+rally+' returns'
   begin.hidden=false;begin.textContent=ended?'Play again':'Serve'
  }
  const intro='Move with A / D, arrows or drag  ·  First to 5'
  cue.textContent=intro;begin.hidden=false;begin.textContent='Serve'
  function strike(direction){
   dir=direction;age=0;swing=.14
   flight=max(.61,.99-.029*rally)
   const from=dir>0?player:cpu
   target=dir>0?clamp(player*1.5+(Math.random()-.5)*.34,-.7,.7):(Math.random()-.5)*1.31
   if(dir>0)aim=target+(Math.random()-.5)*(.32+min(.48,rally*.045))
   ball=shot(from,target,dir,flight)
  }
  begin.onclick=()=>{
   if(ended){you=rival=0;ended=false}
   if(!paused){rally=0;strike(1)}
   paused=false;begin.hidden=true;cue.textContent=''
  }
  function drawBat(x,z,near){
   const [u,v,k]=project(x,z,.226)
   g.save();g.translate(u,v+(near?1:-1)*k*.055)
   g.rotate((near?-.46:.46)+(swing*(near?-3:3)))
   g.fillStyle='#bb7c47';g.fillRect(-.025*k,.035*k,.05*k,.2*k)
   g.beginPath();g.ellipse(0,0,k*.105,k*.116,0,0,2*PI)
   g.fillStyle=near?'#da4637':'#202936';g.fill()
   g.strokeStyle='#ffdc9c';g.lineWidth=max(1,k*.008);g.stroke();g.restore()
  }
  return {
   pause(){if(ball){paused=true;cue.textContent='Rally paused';begin.hidden=false;begin.textContent='Resume'}},
   pointer(e,down){
    if(e.pointerType==='touch'&&!e.buttons&&!down)return
    player=clamp((e.clientX-innerWidth*.5)/project(-bat,0,.23)[2],-.72,.72)
    if(down&&!ball&&!ended)begin.click()
   },
   frame(dt){
    if(!paused){
     const right=pressed.has('KeyD')||pressed.has('ArrowRight'),left=pressed.has('KeyA')||pressed.has('ArrowLeft')
     player=clamp(player+(Number(right)-Number(left))*dt*1.7,-.72,.72)
     swing=max(0,swing-dt)
     if(ball){
      age+=dt
      const reach=dt*1.25
      if(dir>0&&age>.17)cpu=clamp(cpu+clamp(aim-cpu,-reach,reach),-.72,.72)
      if(age>=flight){
       if(abs(target-(dir>0?cpu:player))>(dir>0?.236:.255))point(dir>0)
       else{rally++;strike(-dir)}
      }
     }
    }
    label(score,'You  '+you+'  –  '+rival+'  Campus')
    drawBat(bat,cpu,false)
    const p=ball?ball(age):{x:-1.15,z:player,height:.35}
    let [u,v,k]=project(p.x,p.z,0)
    g.fillStyle='#0006';g.beginPath();g.ellipse(u,v,k*.048,k*.02,0,0,PI*2);g.fill()
    drawBat(-bat,player,true)
    ;[u,v,k]=project(p.x,p.z,p.height)
    const radius=max(4,k*.032)
    g.beginPath();g.arc(u,v,radius,0,PI*2);g.fillStyle='#ffb931';g.fill()
    g.strokeStyle='#fff4ce';g.lineWidth=1.6;g.stroke()
    g.beginPath();g.arc(u-radius*.25,v-radius*.3,radius*.32,0,PI*2);g.fillStyle='#fff7c1';g.fill()
   }
  }
 }
 return (hall,cafe)=>{
  const inside=inRoom(hall,s.cam),cycling=bike.active
  $('cycling').hidden=!cycling
  document.body.classList.toggle('riding',cycling)
  if(cycling){
   label($('odo'),(bike.speed*3.6).toFixed(1)+' km/h  ·  '+distance(bike.metres))
   $('bars').style.setProperty('--lean',(reduce.matches?0:bike.steer*6)+'deg')
  }
  court.hidden=!hall?.court||inside
  shade.hidden=inside||!(s.idx===9||s.idx===29)
  $('ping').hidden=$('run').hidden=!inside
  level.hidden=spot.hidden=s.idx!==24||inside
  if(s.idx===24)showRooms(s.vsbLevel)
  if(s.idx===24&&+level.value!==s.vsbLevel)level.value=s.vsbLevel
  const suite=isSuite(s.idx)&&hall
  sLevel.hidden=sSpot.hidden=!suite
  if(suite){
   showSuite(hall,s.suiteLevel)
   if(+sLevel.value!==s.suiteLevel)sLevel.value=s.suiteLevel
  }
  const sports=s.idx>=11&&s.idx<=13
  facility.hidden=$('sportPrev').hidden=$('sportNext').hidden=!sports
  if(sports&&+facility.value!==s.sport)facility.value=s.sport
  const dining=s.idx===7||s.idx===firstCafe+7
  for(const b of decks)b.hidden=!dining
  ride.hidden=s.idx===24||(suite&&s.suiteLevel>0)||sports||dining||inside||(s.mode==='walk'?walkLevel(s.cam.x,s.cam.z)>.2:!hall&&!cafe&&s.idx!==9)
  if(!court.hidden)label(court.lastElementChild,s.feature==='court'?'Hostel view':'Badminton court')
  if(!shade.hidden)label(shade.lastElementChild,s.feature==='shade'?'Hostel view':'Covered walk')
  row.hidden=s.tour||cycling||Array.from(row.children).every(b=>b.hidden)
 }
}
