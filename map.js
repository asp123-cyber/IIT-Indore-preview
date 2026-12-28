import {vsb,link,wingEnd} from './layout.js'
import {sportsViews} from './sports.js'
import {messSite,cafes,halls,parking,walks,residenceAt} from './layout.js'
import {places,hostelPins,anchors,firstCafe} from './places.js'
import {clamp} from './world.js'
const $=id=>document.getElementById(id)
export function atlas(s,icon){
 const {geo,cam}=s,canvas=$('bigmap'),mini=$('compass'),pins=[],map=$('atlas')
 const layers=Array.from(map.querySelectorAll('[data-layer]'))
 const matches=(i,layer)=>layer==='all'||(layer==='food'?i>=firstCafe:!!residenceAt(i))
 let layer='all',focus={x:179,z:126},zoom=1,scale=1,drag=null,high=-1
 const base=document.createElement('canvas')
 base.width=3300;base.height=2880
 const g=base.getContext('2d')
 g.fillStyle='#254238';g.fillRect(0,0,base.width,base.height);g.scale(1.2,1.2);g.translate(1010,1060)
 function poly(p,fill,stroke,w){
  g.beginPath();p.forEach(([x,z],j)=>j?g.lineTo(x,z):g.moveTo(x,z))
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
 }
 poly(geo.boundary,'#375749','#70956c',1.8)
 for(let i=0;i<2600;i++){
  let x=Math.sin(i*36)*1310+358,z=Math.sin(i*7.236)*1210+94
  g.fillStyle=i%2?'#24463444':'#52705142';g.beginPath();g.arc(x,z,4+i%16,0,7);g.fill()
 }
 for(let [id,type,p] of geo.roads)poly(p,null,/path|footway/.test(type)?'#92a893':'#90a294',/path|footway/.test(type)?2.2:6)
 for(let [id,name,p] of geo.lots){
  let color=/pond|Lake|Pool/.test(name)?'#549da8':/Ground|ground/.test(name)?'#719561':name.includes('Parking')?'#718277':'#dcdac4'
  let mark=Object.values(hostelPins).find(entry=>entry[0]===id)
  if(id===vsb.id){
   for(const [x,z,w,d] of [[-26,0,14,2*wingEnd],[26,0,14,2*wingEnd],[0,0,2*link.start,12],[-link.x,0,link.length,2*link.half],[link.x,0,link.length,2*link.half],[0,-8,9,4],[0,-16,18,12],[0,8,9,4]])
    poly(vsb.site.rect(x,z,w,d),mark[1]+'c9','#233528',1.3)
   continue
  }
  poly(p,mark?mark[1]+'c9':color,'#233528',1.5)
 }
 const surface=(x,z,w,d,c)=>poly([[x,z],[x+w,z],[x+w,z+d],[x,z+d],[x,z]],c,'#e9e9ce',.65)
 surface(-15,-234,16,29,'#547fa4')
 surface(-12.5,-210,12,21,'#c7734a')
 surface(-60,-288,36,32,'#86aa8b')
 surface(-91,-300,64,8,'#536e87')
 for(const z of [-285,-270])surface(-54,z,24,11,'#5179b2')
 for(let z=-234;z< -212;z+=8)surface(-54,z,14,6,'#459783')
 poly(messSite.rect(0,-1,51,71),'#dedbc5','#233528',1.5)
 poly(messSite.rect(-33,24,16,32),'#c0bba7','#233528',1.5)
 surface(-63,-208,31,12,'#7794a3')
 for(let z=-234;z< -214;z+=7)surface(-28,z,10,6,'#e4be88')
 for(const {site,i} of cafes)poly(site.rect(0,0,i===5?15.7:6,i===5?11.4:4),'#f1b974','#4b4029',1)
 for(const {court} of halls)if(court){
  poly(court.rect(0,0,7,14),'#188278','#f1edd8',.85)
  poly([court.at(-3.5,0),court.at(3.5,0)],null,'#fff9d2',.8)
 }
 let panel=0
 for(const {site,w,n} of walks)for(let i=0;i<n;i++)poly(site.rect((i+.5)*w/n-w/2,0,w/n,3.03),['#538dc4','#3eaaa4','#ffdc63','#f79c47','#c75855'][panel++%5])
 for(let s of [-1,1])poly(parking.rect(5.42*s,0,5.9,37),'#94b0ba')
 poly(cafes[5].site.rect(17,.26,6,17),'#94b0ba')
 g.beginPath();g.arc(115,-113,51,0,Math.PI*2);g.strokeStyle='#e1c59e';g.lineWidth=5;g.stroke()
 function paint(c,x,z,m,small){
  let w=c.width,h=c.height,g=c.getContext('2d')
  g.fillStyle='#244539';g.fillRect(0,0,w,h)
  g.drawImage(base,w/2-(x+1010)*m,h/2-(z+1060)*m,2750*m,2400*m)
  g.save();g.translate(w/2+(cam.x-x)*m,h/2+(cam.z-z)*m);g.rotate(cam.yaw)
  let a=small?33:23,fade=g.createRadialGradient(0,0,0,0,0,a*5);fade.addColorStop(0,'#fff6bdc9');fade.addColorStop(1,'#fbdf7f00')
  g.beginPath();g.moveTo(0,0);g.arc(0,0,a*5,-.58,.58);g.fillStyle=fade;g.fill()
  g.beginPath();g.moveTo(a,0);g.lineTo(-a*.62,-a*.63);g.lineTo(-a*.31,0);g.lineTo(-a*.62,a*.63);g.closePath()
  g.fillStyle='#f0aa44';g.strokeStyle='white';g.lineJoin='round';g.lineWidth=small?6:4;g.fill();g.stroke();g.restore()
  return g
 }
 function minimap(){paint(mini,cam.x,cam.z,Math.max(.38,1.26-cam.y*.0025),true)}
 // Fan the five adjacent labels out at touch-friendly intervals.
 function foodLabels(g,w,h){
  const small=w<960||h<760,step=small?50:64,span=small?160:220
  const offset=Math.max(0,step-14.46*scale)
  const top=h/2+(-266-focus.z)*scale
  const lift=clamp(2*offset,0,Math.max(0,top-step*1.15))
  g.font='600 '+(small?23:27)+'px DM,sans-serif'
  for(const {i,name,number,site} of cafes){
   const id=i+firstCafe,x=w/2+(site.x-focus.x)*scale,y=h/2+(site.z-focus.z)*scale
   if(x<0||y<0||x>w||y>h)continue
   const hot=high===id||id===s.idx,fg=hot?'#ffe6ac':'#ffbc71'
   const left=number||i===6||i===8
   const label=number?number+'  '+['Yevle','A-S Canteen','Juice','Rolls','Sandwich'][i]:name
   const d=Math.min(span,g.measureText(label).width+28),r=step*.42
   const X=clamp(x+(left?-d-26:26),6,w-d-6)
   const Y=clamp(y+(i===9?step*1.63:number?(4-i)*offset-lift:(left?-1:1)*step*.54),r+5,h-r-5)
   g.strokeStyle=fg;g.lineWidth=3
   g.beginPath();g.moveTo(x,y);g.lineTo(left?X+d:X,Y);g.stroke()
   g.beginPath();g.arc(x,y,hot?13:9,0,7);g.fillStyle=fg;g.fill();g.strokeStyle='#203527';g.stroke()
   g.beginPath();g.roundRect(X,Y-r,d,2*r,11);g.fillStyle=hot?fg:'#102823f2';g.fill()
   g.fillStyle=hot?'#142c28':'#ffedcb';g.textBaseline='middle';g.fillText(label,X+14,Y+1,d-28)
   pins.push([id,X,Y-r,d,2*r],[id,x-12,y-12,24,24])
  }
  g.textBaseline='alphabetic'
 }
 function draw(){
  if(!map.open)return
  const w=canvas.width=canvas.clientWidth*2,h=canvas.height=canvas.clientHeight*2
  scale=zoom*(layer==='food'?Math.min(w/660,h/444):layer==='halls'?Math.min(w/680,h/710):Math.min(w/1350,h/1370))
  const g=paint(canvas,focus.x,focus.z,scale,false)
  pins.length=0
  if(layer==='food')foodLabels(g,w,h)
  const used=[]
  let ids=places.map((_,i)=>i).filter(i=>i!==21&&layer!=='food'&&matches(i,layer)&&(i<firstCafe||[2,5,7].includes(i-firstCafe))).sort((i,j)=>(i!==high)-(j!==high)||(i!==s.idx)-(j!==s.idx))
  for(let i of ids){
   let [name,,pose]=places[i],x=w/2+(anchors[i][0]-focus.x)*scale,y=h/2+(anchors[i][1]-focus.z)*scale
   if(x<0||y<0||x>w||y>h)continue
   let food=i>=firstCafe,selected=i===s.idx||i===high
   g.beginPath();g.arc(x,y,selected?16:10,0,7);g.fillStyle=selected?'#ffcb77':food?'#ffaf61':hostelPins[i]?.[1]||'#fffce8';g.fill();g.lineWidth=4;g.strokeStyle='#1c3931';g.stroke()
   pins.push([i,x-22,y-22,44,44])
   if(!food&&i%2===1&&i!==1&&!selected&&scale<1.3)continue
   let text=food?({2:'Food street',5:'POD cafés',7:'Dining cafés'})[i-firstCafe]:({1:'Library',2:'Administration',5:'Nalanda',8:'CVR',7:'Dining',9:'Hostels',10:'Bose · South',11:'Sports',13:'Athletics',15:'Guest house',16:'Residences',17:'Workshop',22:'PM-AJAY',23:'HJB',24:'VSB · BH07',27:'APJ',28:'Sunset'})[i]||name
   g.font='600 27px DM, sans-serif';let d=g.measureText(text).width+24,X=clamp(x-d/2,1,w-d-1),Y=y-68
   if(used.some(([a,b,c])=>Math.abs(b-Y)<51&&a<X+d&&a+c>X))continue
   if(i!==high&&ids.some(j=>{
    let A=w/2+(anchors[j][0]-focus.x)*scale,B=h/2+(anchors[j][1]-focus.z)*scale
    return j!==21&&j!==i&&A>X-10&&A<X+d+10&&B>Y-12&&B<Y+58
   }))continue
   used.push([X,Y,d]);g.beginPath();g.roundRect(X,Y,d,46,11)
   g.fillStyle=selected?'#ffe5a6':'#142b27dc';g.fill()
   g.fillStyle=selected?'#152f27':'white';g.fillText(text,X+12,Y+33)
   pins.push([i,X,Y,d,46])
  }
  g.lineWidth=3;g.strokeStyle='white';g.fillStyle='white';g.font='500 24px DM';let unit=scale<.78?250:scale>3.5?25:100
  g.fillRect(26,h-78,scale*unit,3);g.fillText(unit+' m',26,h-88)
  g.fillText('N',32,46)
 }
 function select(i){map.close();s.jump(i)}
 function category(key){
  layer=key;zoom=1;high=-1
  focus=key==='food'?{x:354,z:-130}:key==='halls'?{x:510,z:-230}:{x:176,z:110}
  layers.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.layer)))
  $('filter').value='';populate();$('list').scrollTop=0;draw()
 }
 layers.forEach(b=>b.onclick=()=>category(b.dataset.layer))
 const normalize=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[.\s-]+/g,' ').trim()
 function populate(){
  const q=normalize($('filter').value)
  const aliases=['lake water','lrc library','admin','research','lhc','auditorium','','mess cdf lifts','hostel','hostels','hostels','gym swimming pool squash tennis volleyball basketball','cricket nets','running track high jump football']
  const results=places.map(([name,tag],i)=>[name,tag,i]).filter(([n,t,i])=>{
   const food=cafes[i-firstCafe],hall=residenceAt(i)
   const words=[n,t,hostelPins[i]?.[2],aliases[i],food&&('food cafe '+food.alias),hall&&('hostel common room '+hall.name+(hall.court?' badminton court':''))].join(' ')
   return (q||matches(i,layer))&&normalize(words).includes(q)
  })
  if(q)results.sort((a,b)=>Number(a[2]===10)-Number(b[2]===10))
  $('list').innerHTML=''
  for(let [name,tag,i] of results){
   let b=document.createElement('button');b.setAttribute('aria-current',String(s.idx===i));b.innerHTML='<i>'+icon('pin')+'</i><span>'+name+'<small>'+tag+'</small></span>'
   const sport=q&&i===11?sportsViews.findIndex(({name})=>normalize(name).includes(q)):-1
   b.onclick=()=>{if(sport>0){map.close();s.visitSport(sport)}else select(i)};b.onmouseenter=()=>{high=i;draw()};b.onmouseleave=()=>{high=-1;draw()}
   $('list').append(b)
  }
  if(!results.length)$('list').textContent='No matching locations.'
 }
 function open(){
  category(s.idx>=firstCafe?'food':'all')
  let current=$('list').querySelector('[aria-current=true]');if(current)current.scrollIntoView({block:'nearest'})
 }
 $('filter').oninput=populate;$('filter').onkeydown=e=>{if(e.key==='Enter')$('list').querySelector('button')?.click()}
 $('plus').onclick=()=>{zoom=Math.min(zoom*1.43,10);draw()};$('minus').onclick=()=>{zoom=Math.max(zoom/1.43,.49);draw()}
 $('centre').onclick=()=>{focus={x:cam.x,z:cam.z};zoom=2.2;draw()}
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0014),.49,10);draw()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,focus.x,focus.z]}
 canvas.onpointermove=e=>{
  if(!drag)return
  focus.x=clamp(drag[2]+(drag[0]-e.clientX)*2/scale,-870,1600);focus.z=clamp(drag[3]+(drag[1]-e.clientY)*2/scale,-850,1150);draw()
 }
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
   let b=canvas.getBoundingClientRect(),x=(e.clientX-b.x)*2,y=(e.clientY-b.y)*2
   let pin=pins.find(([i,a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h)
   if(pin){if(layer==='all'&&pin[0]>=firstCafe)category('food');else select(pin[0])}
  }drag=null
 }
 canvas.onpointercancel=()=>drag=null
 return {minimap,draw,open}
}
