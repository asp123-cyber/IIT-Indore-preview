import {isSuite,suiteFloors,suiteY,suiteFloor,suiteStairHeight,suitePose,suiteLifts,suiteStairs} from './suites.js'
import {vsb,vsbLounge,rise,wingEnd} from './layout.js'
import {vsbPose,vsbFloor,stairHeight,lifts,stairs,inOpenView} from './vsb.js'
import {sportsViews} from './sports.js'
import {messSite,deckHeight,arcadeLevel,halls,residenceAt,walkLevel,inRoom,areaPose,shadePose,cafes,row} from './layout.js'
import {accelerate} from './gpu.js'
import {drift} from './air.js'
import {build,clamp,smooth} from './world.js'
import {textures} from './materials.js'
import {places,anchors,firstCafe} from './places.js'
const $=id=>document.getElementById(id)
const {sin,cos,hypot,atan2,abs,max,min,PI}=Math
export async function boot(){
 let [wasm,geo,dem]=await Promise.all([
  fetch('render.wasm').then(t=>t.arrayBuffer()).then(t=>WebAssembly.instantiate(t,{})),
  fetch('campus.json').then(t=>t.json()),fetch('terrain.bin').then(t=>t.arrayBuffer())])
 let api=wasm.instance.exports,canvas=$('view'),g,gpu,info={},quality=2,scaleGPU=.86,frames=[],then=0
 await textures(api)
 const world=build(api,geo,new Int16Array(dem))
 const query=new URLSearchParams(location.search)
 try{
  const saved=query.get('quality')??localStorage.getItem('simrol-quality')
  if(saved!==null&&/^[0-3]$/.test(saved))quality=Number(saved)
 }catch{}
 // Probe on a separate canvas so unsupported drivers leave a clean 2D context.
 if(query.get('renderer')!=='wasm'){
  const candidate=canvas.cloneNode()
  try{
   gpu=accelerate(candidate,api,world)
   canvas.replaceWith(candidate);canvas=candidate
  }catch(e){console.warn('Using software rendering',e.message)}
 }
 if(!gpu)g=canvas.getContext('2d',{alpha:false})
 let cam={x:0,y:0,z:0,yaw:0,pitch:0},mode='fly',idx=0,light=1,time=0,fov=54,targetFov=54
 let nearCenter=[140,-110],origin=[140,-110],transition=null,last=0,wake=1,moveTime=0,detail=0,tour=false,wait=0
 let update=()=>{}
 let keys=new Set(),stick={x:0,y:0}
 const bake=()=>{nearCenter=origin=[cam.x,cam.z];if(!gpu)api.bake(world.count,...origin,light)}
 let deck=0,area=false,feature=''
 const bike={active:false,speed:0,metres:0,steer:0}
 function dismount(){
  if(!bike.active)return
  bike.active=false;bike.speed=bike.steer=0
  cam.y=world.floor(cam.x,cam.z)+1.68
  fov=targetFov=60;keys.clear();disturb();update()
 }
 function ride(){
  if(bike.active)return dismount()
  const h=residenceAt(idx),shop=cafes[idx-firstCafe]
  if(vsbLevel||suiteLevel||sport>=0||deck||idx===firstCafe+7||tour||inRoom(h,cam))return
  if(transition){Object.assign(cam,transition.b);transition=null;bake();disturb();update()}
  if(mode==='fly'){
   if(!h&&!shop&&idx!==9)return
   const [x,z]=feature==='shade'||idx===9?row.at(45,22.7):
    h?h.door.at(3.8,Math.max(5,(h.road-h.front)*.55)):shop.site.at(2.5,shop.i<5?11.55:10.8)
   if(!world.clear(x,z))return
   Object.assign(cam,{x,z,yaw:feature==='shade'||idx===9?row.a:h?h.door.a+PI/2:shop.site.a+PI/2})
  }
  if(walkLevel(cam.x,cam.z)>.2||!world.clear(cam.x,cam.z))return
  area=false;feature='';mode='walk';keys.clear()
  bike.active=true;bike.metres=0
  cam.y=world.floor(cam.x,cam.z)+1.58;cam.pitch=-.12
  fov=targetFov=67;bake();disturb();update()
 }
 function frameView([x,y,z,X,Y,Z],angle){
  transition=null;area=false;tour=false;keys.clear()
  Object.assign(cam,{x,y,z,yaw:atan2(Z-z,X-x),pitch:atan2(Y-y,hypot(Z-z,X-x))})
  fov=targetFov=angle;bake();disturb();update()
 }
 let vsbLevel=0,suiteLevel=0
 function visitVSB(level,where){
  if(!Number.isInteger(level)||level<0||level>6)return
  if(!where){
   const [a,b]=vsb.site.inverse(cam.x,cam.z)
   const near=(items,r)=>items.findIndex(([x,z])=>hypot(x-a,z-b)<r)
   const l=near(lifts,2.4),t=near(stairs,2.7)
   where=inOpenView(a,b)?(a<0?'westView':'view'):l>=0?'L'+(l+1):t>=0?'S'+(t+1):'middle'
  }
  if(where==='entry'||where==='mess'||where==='lobby')level=0
  if(where==='common')level=1
  const [a,b,c,d]=vsbPose(level,where)
  dismount();deck=0;feature='';mode='walk';sport=-1;idx=24;vsbLevel=level;suiteLevel=0
  const y=where==='entry'?1.81:2.32+level*rise
  const tilt=where.startsWith('S')?(level===6?-.31:.065):where==='entry'?.13:where.startsWith('L')?.14:where.startsWith('R')?.035:where==='common'?-.115:(where==='view'||where==='westView')?-.138:-.075
  const dest=vsb.site.point(c,y+Math.tan(tilt)*hypot(c-a,d-b),d)
  frameView([...vsb.site.point(a,y,b),...dest],where.startsWith('W')?92:where.startsWith('R')?82:76)
 }
 function visitSuite(level,where,target=idx){
  const h=residenceAt(isSuite(target)?target:27)
  if(!h||!Number.isInteger(level)||level<0||level>=suiteFloors(h))return
  if(!where){
   const [a,b]=h.site.inverse(cam.x,cam.z)
   const near=(items,r)=>items.findIndex(([x,z])=>hypot(x-a,z-b)<r)
   const l=near(suiteLifts,2.5),t=near(suiteStairs,2.8)
   where=l>=0?'L'+(l+1):t>=0?'S'+(t+1):(abs(a)<8.9&&b>=14&&b<=26)?'common':a<-19?'left':a>19?'right':b<-15?'rear':'common'
  }
  if(where==='entry')level=0
  const [a,b,c,d]=suitePose(level,where)
  dismount();deck=0;feature='';mode='walk';sport=-1;idx=h.index;vsbLevel=0;suiteLevel=level
  const y=where==='entry'?1.81:suiteY(level)+1.68
  const tilt=where.startsWith('S')?(level===suiteFloors(h)-1?-.28:.06):where==='entry'?.11:where.startsWith('L')?.12:where.startsWith('U')?.035:-.04
  const dest=h.site.point(c,y+Math.tan(tilt)*hypot(c-a,d-b),d)
  frameView([...h.site.point(a,y,b),...dest],where.startsWith('U')?84:76)
 }
 let sport=-1
 function visitSport(n){
  if(!sportsViews[n])return
  vsbLevel=0;suiteLevel=0;dismount();deck=0;feature='';mode='walk';sport=n
  idx=n===8?13:n===7?12:11
  const [x,z,X,Y,Z]=sportsViews[n].p
  frameView([x,world.floor(x,z)+1.68,z,X,Y,Z],72)
 }
 function visitDining(n){
  sport=-1;vsbLevel=0;suiteLevel=0
  dismount()
  idx=n>=3?firstCafe+7:7
  feature='';mode='walk';deck=n<3?n:0
  const p=messSite.point,y=1.85+deck*deckHeight
  if(n===4)frameView([...p(-37.4,6.62,26),...p(-31,5.9,12)],72)
  else if(n===3)frameView([...p(-32,2,40),...p(-32,2,15)],80)
  else if(n===0)frameView([...p(0,y,32),...p(0,1.75,21)],70)
  else frameView([...p(5.4,y,19),...p(-3,y-.62,-4)],68)
 }
 function showFeature(type){
  const court=residenceAt(idx)?.court
  if(type==='court'&&!court)return
  dismount()
  if(feature===type){jump(idx,false);return}
  feature=type;mode='fly'
  if(type==='court'){
   const small=idx===22,short=idx===10
   frameView([...court.point(small?4.4:short?4.9:6.1,small?10:8,small?8.8:11.6),...court.point(0,0,0)],innerWidth<innerHeight?82:68)
  }else frameView(shadePose,innerWidth<innerHeight?85:54)
 }
 // Pin the camera to the actual table or running deck while the game overlay is open.
 function station(table){
  const h=residenceAt(idx)
  if(!inRoom(h,cam))return
  const before={...cam},angle=fov,oldFeature=feature
  const local=table?[-5.4-2.49*cos(.1),-8.12-2.49*sin(.1)]:[5.52-.46*sin(.24),-9.27+.46*cos(.24)]
  const [x,z]=(h===vsb?vsbLounge:h.door).at(...local)
  const y=(table?2.35:2.55)+(h===vsb?vsbLevel*rise:suiteLevel?suiteY(suiteLevel)-.64:0),a=h.door.a+(table?.1:.24-PI/2)
  feature=''
  frameView([x,y,z,x+cos(a),y+Math.tan(table?-.384:-.36),z+sin(a)],table?60:68)
  const redraw=()=>{paint(false);wake=0;detail=1}
  redraw()
  return {redraw,restore(){
   feature=oldFeature;Object.assign(cam,before);fov=targetFov=angle
   bake();disturb();update()
  }}
 }
 function pose(i){
  let p=area?areaPose(i-firstCafe):places[i][2],x,y,z,X,Y,Z
  if(i===0&&innerWidth<innerHeight*.85)p=[31,18,-133,228,3,-102]
  if(mode==='fly'){
   ;[x,y,z,X,Y,Z]=p
   y+=world.ground(x,z);Y+=world.ground(X,Z)
  }else{
   ;[x,z,X,Y,Z]=places[i][3]
   if(!world.clear(x,z)){
    let found=false
    for(let d=1;d<75&&!found;d++)for(let n=0;n<24;n++){
     let a=x+d*sin(n*.262),b=z+d*cos(n*.262)
     if(world.clear(a,b)){x=a;z=b;found=true;break}
    }
   }
   y=world.floor(x,z)+1.68;Y+=world.ground(X,Z)
  }
  return {x,y,z,yaw:atan2(Z-z,X-x),pitch:atan2(Y-y,hypot(Z-z,X-x))}
 }
 function disturb(){wake=1;detail=0;moveTime=performance.now()}
 function stop(){
  tour=false
  if(transition){
   transition=null
   if(mode==='walk'&&cam.y>world.floor(cam.x,cam.z)+2)mode='fly'
   if(mode==='fly')cam.y=max(cam.y,world.ceiling(cam.x,cam.z)+1.7,world.ground(cam.x,cam.z)+2)
  }
  update()
 }
 function jump(i,animate=true,automatic=false,overview=false){
   dismount();feature=''
   sport=-1
   if(vsbLevel||suiteLevel)animate=false
   vsbLevel=0;suiteLevel=0
   if(deck||inRoom(residenceAt(idx),cam))animate=false
   deck=0
   area=overview&&i>=firstCafe
   if(area)mode='fly'
   if(!automatic)tour=false
   keys.clear()
   idx=(i+places.length)%places.length
   fov=targetFov=54
   const goal=pose(idx),d=hypot(goal.x-cam.x,goal.z-cam.z)
   if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    let diff=goal.yaw-cam.yaw
    goal.yaw=cam.yaw+atan2(sin(diff),cos(diff))
    transition={a:{...cam},b:goal,t:performance.now(),duration:automatic?clamp(1730+d*3.3,2100,4250):clamp(760+d*2.6,940,2350),lift:clamp(d*.33,12,135)}
   }else {Object.assign(cam,goal);transition=null;bake()}
   wait=performance.now()+4600;disturb();update()
 }
 function control(m){
  dismount()
  const court=residenceAt(idx)?.court
  if(feature==='court'&&m==='walk'&&court){
   mode='walk';feature=''
   const z=idx===22?8.35:10.4
   frameView([...court.point(0,1.81,z),...court.point(0,1,0)],63)
   return
  }
  if(feature==='shade'&&m==='walk'){
   mode=m;feature=''
   frameView([...row.point(45,1.82,22.7),...row.point(65,1.65,22.7)],65)
   return
  }
  if(m===mode&&!transition)return
  stop()
  if(m==='fly'){
   mode=m
   if(vsbLevel||suiteLevel||sport>=0||deck||idx===7||idx===firstCafe+7||inRoom(residenceAt(idx),cam))return jump(idx,false)
   const b={...cam,y:max(cam.y+14,world.ceiling(cam.x,cam.z)+4),pitch:-.21}
   if(reduced.matches)Object.assign(cam,b)
   else transition={a:{...cam},b,t:performance.now(),duration:700,lift:0}
  }else{
   mode=m
   let x=cam.x,z=cam.z
   if(idx===11)return visitSport(0)
   if(idx===24)return visitVSB(0,'entry')
   if(isSuite(idx))return visitSuite(0,'entry',idx)
   if(idx>=firstCafe||residenceAt(idx)||!world.clear(x,z)||cam.y>125||hypot(x-114.9,z+112.8)<58||(idx===0&&cam.y>10))jump(idx)
   else{
    const b={...cam,y:world.floor(x,z)+1.68,pitch:clamp(cam.pitch,-.1,.24)}
    if(reduced.matches)Object.assign(cam,b)
    else transition={a:{...cam},b,t:performance.now(),duration:750,lift:0}
   }
  }disturb();update()
 }
 function manual(){
  if(transition||tour)stop()
  disturb()
 }
 function visitRoom(){
  const h=residenceAt(idx)
  if(!h)return
  dismount();feature='';stop();keys.clear();mode='walk'
  if(h===vsb)return visitVSB(1,inRoom(h,cam)?"entry":"common")
  if(inRoom(h,cam))jump(idx,false)
  else{
   const [x,z]=h.door.at(-1.1,-10.3)
   Object.assign(cam,{x,z,y:world.floor(x,z)+1.68,yaw:h.door.a+atan2(6.8,2.1),pitch:-.115})
   fov=targetFov=73;bake();disturb();update()
  }
 }
 function walkTo(x,z){
  const [a,b]=vsb.site.inverse(x,z)
  if(vsbLevel||abs(a)<34&&abs(b)<wingEnd+1){
   const old=cam.y-1.68
   const stair=stairHeight(a,b,old)
   if(stair===null)return
   if(stair!==undefined){
    vsbLevel=clamp(Math.round((stair-.64)/rise),0,6)
    cam.x=x;cam.z=z;cam.y=stair+1.68
    return
   }
   if(vsbLevel&&!vsbFloor(a,b,vsbLevel))return
   if(abs(old-.64-vsbLevel*rise)>.32&&old>.88)return
   if(!world.clear(x,z,vsbLevel))return
   cam.x=x;cam.z=z;cam.y=vsbLevel?2.32+vsbLevel*rise:world.floor(x,z)+1.68
   return
  }
  const sh=halls.find(h=>{
   if(!isSuite(h.index))return false
   const [u,v]=h.site.inverse(x,z)
   return (suiteLevel&&idx===h.index)||(abs(u)<35&&abs(v)<27)
  })
  if(sh){
   const [u,v]=sh.site.inverse(x,z)
   const old=cam.y-1.68
   const stair=suiteStairHeight(u,v,old,sh)
   if(stair===null)return
   if(stair!==undefined){
    const lv=stair<4.25?(stair-.64)/3.61:1+(stair-4.25)/3.26
    suiteLevel=clamp(Math.round(lv),0,suiteFloors(sh)-1)
    cam.x=x;cam.z=z;cam.y=stair+1.68
    return
   }
   if(suiteLevel&&!suiteFloor(u,v,suiteLevel))return
   if(abs(old-suiteY(suiteLevel))>.36&&old>.88)return
   if(!world.clear(x,z,suiteLevel))return
   cam.x=x;cam.z=z;cam.y=suiteLevel?suiteY(suiteLevel)+1.68:world.floor(x,z)+1.68
   return
  }
  const [u,v]=messSite.inverse(x,z)
  if(deck&&(abs(u)>23.85||v< -35||v>33.12))return
  const level=deck?undefined:arcadeLevel(u,v,cam.y-1.68)
  if(level===null||(level===undefined&&!world.clear(x,z)))return
  cam.x=x;cam.z=z;cam.y=(level??world.floor(x,z)+deck*deckHeight)+1.68
 }
 function travel(dx,dz,dh){
  if(mode==='walk'){
   const n=Math.ceil(hypot(dx,dz)/.23)||1
   for(let j=0;j<n;j++){
    if(bike.active){
     const x=cam.x+dx/n,z=cam.z+dz/n
     if(!world.clear(x,z)||walkLevel(x,z)>.2){bike.speed=0;break}
     cam.x=x;cam.z=z;bike.metres+=hypot(dx/n,dz/n)
     continue
    }
    walkTo(cam.x+dx/n,cam.z)
    walkTo(cam.x,cam.z+dz/n)
   }
   if(bike.active)cam.y=world.floor(cam.x,cam.z)+1.58
  }else {
   let x=cam.x+dx,z=cam.z+dz
   if(world.ceiling(x,z)<cam.y-1.3){cam.x=x;cam.z=z}
   cam.y=clamp(cam.y+dh,max(world.ground(cam.x,cam.z)+2,world.ceiling(cam.x,cam.z)+1.6),1050)
  }
  cam.x=clamp(cam.x,-865,1620);cam.z=clamp(cam.z,-857,1190)
 }
 const action=(now,dt)=>{
  if(transition){
   let {a,b,t,duration,lift}=transition,p=clamp((now-t)/duration,0,1),m=smooth(p)
   for(let k in cam)cam[k]=a[k]+(b[k]-a[k])*m
   cam.y+=4*m*(1-m)*lift
   if(lift>0&&p<1)cam.y=max(cam.y,world.ceiling(cam.x,cam.z)+1.4,world.ground(cam.x,cam.z)+1.5)
   if(p>=1){transition=null;wait=now+4500}
   disturb()
  }else if(tour&&now>wait)jump(idx+1,true,true)
  if(tour&&!transition&&!reduced.matches)targetFov=50.5+3.5*smooth((wait-now-1200)/3300)
  if(abs(targetFov-fov)>.015){
   fov=reduced.matches?targetFov:fov+(targetFov-fov)*(1-Math.exp(-14*dt))
   disturb()
  }
  if(keys.size||stick.x||stick.y||bike.speed||bike.steer){
   manual()
   const k=(a,b)=>(keys.has(a)?1:0)-(keys.has(b)?1:0)
   if(bike.active){
    const push=clamp(k('KeyW','KeyS')+k('ArrowUp','ArrowDown')-stick.y,-1,1)
    const turn=clamp(k('KeyD','KeyA')+k('ArrowRight','ArrowLeft')+stick.x,-1,1)
    bike.steer+=(turn-bike.steer)*min(1,11*dt)
    if(abs(bike.steer)<.002)bike.steer=0
    bike.speed=clamp(bike.speed+dt*(push>0?push*4.6:push<0?push*8:-1.7),0,9)
    cam.yaw+=bike.steer*dt*(1.3+.09*bike.speed)
    travel(dt*bike.speed*cos(cam.yaw),dt*bike.speed*sin(cam.yaw),0)
   }else{
   cam.yaw+=k('ArrowRight','ArrowLeft')*dt*1.48;cam.pitch=clamp(cam.pitch+k('ArrowUp','ArrowDown')*dt*1.3,-1.53,1.51)
   let step=dt*(mode==='walk'?(walkLevel(cam.x,cam.z)===.64?2.1:4.6):19+cam.y*.33)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?2.5:1)
   let f=k('KeyW','KeyS')-stick.y,r=k('KeyD','KeyA')+stick.x
   travel(step*(f*cos(cam.yaw)-r*sin(cam.yaw)),step*(f*sin(cam.yaw)+r*cos(cam.yaw)),step*k('KeyE','KeyQ'))
   }
   const [vx,vz]=vsb.site.inverse(cam.x,cam.z)
   const hall=mode==='walk'&&(vsbFloor(vx,vz,vsbLevel)?vsb:halls.find(h=>(isSuite(h.index)&&suiteFloor(...h.site.inverse(cam.x,cam.z),suiteLevel))||inRoom(h,cam)))
   if(hall){
    if(idx!==hall.index){idx=hall.index;update()}
   }else if(hypot(cam.x-anchors[idx][0],cam.z-anchors[idx][1])>65){
    let nearest=idx,best=105
    places.forEach((p,i)=>{if(i===21)return;let d=hypot(anchors[i][0]-cam.x,anchors[i][1]-cam.z);if(d<best){nearest=i;best=d}})
    if(nearest!==idx){sport=-1;area=false;feature='';idx=nearest;update()}
   }
  }
 }
 const air=gpu?null:drift(canvas,api),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 reduced.addEventListener('change',disturb)
 let recovering=false
 function recover(){
  if(recovering)return
  recovering=true
  const url=new URL(location.href)
  url.searchParams.set('renderer','wasm');url.searchParams.set('place',idx)
  url.searchParams.set('mode',area?'area':inRoom(residenceAt(idx),cam)?'room':mode);url.searchParams.set('light',light)
  location.replace(url)
 }
 let samples=[],movingLimit=732,lastRipple=0,buffer,stillMotion=false,focal=1,idleInterval=100
 function paint(moving){
  let t=performance.now()
  const wide=[1080,1440,1920,2560][quality],tall=[760,960,1250,1600][quality]
  let scale=min(devicePixelRatio*(moving?1:1.26),(moving?movingLimit:min(1920,wide))/innerWidth,(moving?max(510,movingLimit*.68):min(1250,tall))/innerHeight)
  if(gpu){
   const frame=t-then;then=t
   if(moving&&frame<160&&frame>2){
    frames.push(frame)
    if(frames.length>=10){
     const mean=frames.sort((a,b)=>a-b)[5]
     scaleGPU=clamp(scaleGPU+(mean>31?-.1:mean<19?.045:0),.48,1)
     frames.length=0
    }
   }
   scale=min(devicePixelRatio*[.85,1,1.15,1.42][quality],wide/innerWidth,tall/innerHeight)
   if(moving)scale*=scaleGPU
  }
  let w=max(2,2*Math.floor(innerWidth*scale*.5)),h=max(2,2*Math.floor(innerHeight*scale*.5))
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  if(!gpu&&hypot(cam.x-origin[0],cam.z-origin[1])>205&&!moving)bake()
  else if(!gpu&&!moving&&hypot(cam.x-nearCenter[0],cam.z-nearCenter[1])>26){nearCenter=[cam.x,cam.z];api.contact(...nearCenter)}
  const focus=focal=(innerWidth<innerHeight?max(w,h*.76):h)*.5/Math.tan(fov*PI/360)
  const d=hypot(cam.x-115,cam.z+113,cam.y)
  const ahead=cos(cam.yaw)*(115-cam.x)+sin(cam.yaw)*(-113-cam.z)
  let reflects=d<(gpu?1530:706)&&(ahead> -56 || cam.pitch<-.73 || w/focus>2.3)
  // Indoors reuse the lake reflection pass for the polished floor on this storey.
  if(mode==='walk'&&abs(cam.y-2.32-vsbLevel*rise)<.01&&vsbFloor(...vsb.site.inverse(cam.x,cam.z),vsbLevel))reflects=2
  if(gpu){
   try{
    const result=gpu.frame(cam,quality,light,reduced.matches?0:time,focus,moving,reflects)
    info={renderer:'WebGL2',quality,moving,...result}
   }catch(e){console.warn('GPU frame failed',e);recover()}
   return
  }
  api.frame(w,h,cam.x,cam.y,cam.z,cos(cam.yaw),sin(cam.yaw),cos(cam.pitch),sin(cam.pitch),focus,time,reflects,+moving)
  const data=new Uint8ClampedArray(api.memory.buffer,api.address(-3),w*h*4)
  buffer=new ImageData(data,w,h);g.putImageData(buffer,0,0);stillMotion=(d<180&&ahead>0)||api.geometry()>0
  info={renderer:'WASM',quality,moving,width:w,height:h,triangles:world.count+api.geometry()}
  let cost=performance.now()-t
  if(moving){
   samples.push(cost)
   if(samples.length>=5){
    let ms=samples.reduce((a,b)=>a+b)/samples.length
    if(ms>53)movingLimit=max(480,movingLimit-120)
    if(ms<28)movingLimit=min(1280,movingLimit+100)
    samples=[]
   }
  }
  if($('stats'))$('stats').textContent=(world.count+api.geometry())+' triangles · '+w+'×'+h+' · '+round(cost)+' ms · '+[cam.x,cam.y,cam.z].map(round).join(', ')
 }
 const round=Math.round
 function tick(now){
  let dt=clamp((now-last)*.001,.001,.115);last=now
  if(!document.hidden&&!document.querySelector('dialog[open]')){
   action(now,dt);time=now*.001
   let moving=now-moveTime<110
   if(wake||(!moving&&!detail)){
    paint(moving);wake=0;detail=+!moving;update(true);lastRipple=now
   }else if(gpu&&!reduced.matches&&now-lastRipple>=[94,66,41,32][quality]){
    paint(false);lastRipple=now
   }else if(!gpu&&stillMotion&&detail&&now-lastRipple>idleInterval&&!reduced.matches){
    const start=performance.now()
    api.ripple(time);g.putImageData(buffer,0,0)
    lastRipple=performance.now();idleInterval=clamp((lastRipple-start)*.85,44,350)
   }
   air?.(cam,focal,time,light,detail||!moving)
  }
  requestAnimationFrame(tick)
 }
 const state={visitVSB,get vsbLevel(){return vsbLevel},visitSuite,get suiteLevel(){return suiteLevel},visitSport,get sport(){return sport},visitDining,get deck(){return deck},geo,cam,world,bike,ride,dismount,station,showFeature,get feature(){return feature},keys,stick,control,jump,disturb,manual,stop,travel,visitRoom,
  get area(){return area},
  toggleArea(){jump(idx,true,false,!area)},
  get info(){return info},get quality(){return quality},
  setQuality(q){
   if(!Number.isInteger(q)||q<0||q>3)return
   quality=q;frames=[];scaleGPU=.86
   try{localStorage.setItem('simrol-quality',String(q))}catch{}
   disturb();update()
  },
  get idx(){return idx},get light(){return light},get mode(){return mode},get tour(){return tour},
  lighting(id){light=id;bake();disturb();update()},
  play(){tour=!tour;if(tour){mode='fly';jump(idx+1,true,true)}update()},
  look(dx,dy){manual();cam.yaw+=dx;cam.pitch=clamp(cam.pitch+dy,-1.53,1.52)},
  zoom(delta){manual();targetFov=clamp(targetFov+delta,23,83)},
  listen(fn){update=fn;fn()},
 }
 const start=Number(query.get('place'))
 if(query.get('mode')==='walk'||query.get('mode')==='room')mode='walk'
 if(/^[0-2]$/.test(query.get('light')))light=Number(query.get('light'))
 jump(Number.isInteger(start)&&start>=0&&start<places.length?start:0,false,false,query.get('mode')==='area')
 const sceneMode=query.get('mode')
 if(idx===11&&query.has('sport'))visitSport(Number(query.get('sport')))
 if(sceneMode==='dining'&&idx===7)visitDining(clamp(Math.trunc(Number(query.get('floor'))||0),0,4))
 if(sceneMode==='room')visitRoom()
 if(idx===24&&sceneMode!=='room'&&query.has('floor'))visitVSB(+query.get('floor'),query.get('zone')||'middle')
 if(isSuite(idx)&&sceneMode!=='room'&&query.has('floor'))visitSuite(+query.get('floor'),query.get('zone')||'common',idx)
 if(sceneMode==='court'||(sceneMode==='shade'&&(idx===9||idx===29)))showFeature(sceneMode)
 if(sceneMode==='ride')ride()
 time=performance.now()*.001;paint(false)
 if(gpu){
  canvas.addEventListener('webglcontextlost',recover,{once:true})
  const err=gpu.gl.getError()
  if(err){console.warn('WebGL error',err);recover()}
 }
 detail=1;wake=0;lastRipple=performance.now()
 window.simrol=state
 requestAnimationFrame(tick)
 return state
}
