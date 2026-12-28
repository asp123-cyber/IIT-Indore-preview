import {buildSuite,isSuite} from './suites.js'
import {buildVSB} from './vsb.js'
import {sports} from './sports.js'
import {halls} from './layout.js'
import {mess} from './mess.js'
import {commonRoom,cluster,endBays} from './halls.js'
import {library,tower,residence,pod,bridge,precinct} from './detail.js'
import {random} from './materials.js'
const {PI,sin,cos,hypot,atan2,round,max,min,abs}=Math,tau=PI*2
const pearl=0xe2e2d9,white=0xfffef8,stone=0xdcd9cd,glass=0xffffff,steel=0x344754
export function architecture(lib,geo){
 const {tri,quad,box,cyl,beam,plane,wall,strip,lamp,lod,tree,collider,band,ground,obstacles}=lib,r=random(517)
 function local(cx,cz,theta){
  const c=cos(theta),s=sin(theta),at=(x,z)=>[cx+c*x-s*z,cz+s*x+c*z],pt=(x,y,z)=>{let [a,b]=at(x,z);return [a,y,b]}
  function block(x,y,z,w,h,d,col=white,k=0,u,v){
   let [a,b]=at(x,z);box(a,y,b,w,h,d,col,k,theta,u,v)
  }
  function front(x,y,z,w,h,col,k=0,u=1,v=1,back=false){
   if(back)w=-w
   wall(...at(x-w/2,z),...at(x+w/2,z),y,h,col,k,u,v)
  }
  function sign(x,y,z,w,id,back=false){front(x,y,z,w,w/9,white,id,.999,.999,back)}
  function column(x,y,z,rad,h,col=white,n=10){let [a,b]=at(x,z);cyl(a,y,b,rad,h,col,n)}
  function solid(x,z,w,d,h){collider(...at(x,z),w,d,h,theta)}
  return {at,pt,block,front,sign,column,solid}
 }
 precinct(lib,local)
 // West curtain wall, rounded end wings, recessed back portal, glazed return walls.
 {
  const {at,block:B,front,sign,column,solid}=local(237.1,-113.4,1.608)
  library(lib,local(237.1,-113.4,1.608))
  solid(0,-5,65,35,25);solid(0,15.8,35,17,25);solid(-35,4,15,26,13);solid(35,4,15,27,9)
  B(0,0,-2,64,21,27,white);B(0,1,7.6,61.7,15,13,glass,2)
  B(0,16.1,6,63,4.65,9,white,18,3.3,.25);B(0,16.1,11.59,61,2.05,1.2,white,2); B(0,19,11.47,28,1.94,1.65)
  B(0,20.4,-1,61,1,25,stone)
  B(0,21,-1,32,1.8,24,0xf1f0ec)
  B(0,22.8,0,30,.24,22,0xb7c4c7)
  for(let j=0;j<10;j++)B(-13.5+3*j,23.01,0,2.7,.18,19,0x3d5667)
  for(let y of [1,5,9.5,14,16])B(0,y,14.1,62,.46,.72)
  for(let x of [-1,1]){
   B(x*26,0,-15,12,22,14);B(x*22.2,0,-17,6,23.1,12)
   for(let j=0;j<4;j++)for(let i=0;i<5;i++)front(x*(30.4-j*2.6),.77+4.33*i,-22.05,1.24,3.85,white,2,.14,.4,true)
   B(x*19.9,0,15,5.5,7,3)
   column(x*19.9,0,16.3,2.7,7,white,16)
  }
  B(0,0,-16,35,17,8,0xffffff,2)
  for(let i=0;i<2;i++)B(0,7.3+4.53*i,-18.5,36,4.6-i*.45,9.6-i*2,glass,2)
  for(let i=0;i<3;i++)B(0,7.2+4.43*i,-18.7,36,.73,10.4-i*1.7)
  B(0,19.44,-15.8,37,.64,9.1,0xaf6946)
  for(let j=-2;j<=2;j++)column(j*7,0,-22,.47,7.3)
  sign(0,6.8,-24.13,19,20,true)
  // Elliptical, faceted glass. UVs are continuous across the mullions.
  function arc(rx,rz,y,h,col,k=0,segments=32,offset=0,z0=12,start=0,span=PI){
   for(let i=0;i<segments;i++){
    const a=start+span*i/segments,b=a+span/segments
    let [x,z]=at(offset+rx*cos(a),z0+rz*sin(a)),[X,Z]=at(offset+rx*cos(b),z0+rz*sin(b))
    let l=.18+.78*max(0,.84*sin(a)+.52*cos(a))
    let u=i*.125,v=(i+1)*.125
    tri([X,y+h,Z,v,0],[x,y+h,z,u,0],[x,y,z,u,h/10],col,k,l)
    tri([x,y,z,u,h/10],[X,y,Z,v,h/10],[X,y+h,Z,v,0],col,k,l)
    tri([at(offset,z0)[0],y+h,at(offset,z0)[1]],[X,y+h,Z],[x,y+h,z],k?0xd9dad8:col,0,.93)
   }
  }
  arc(17.7,12.7,.18,20.8,0xefedfc,2);arc(18,12.93,7.3,.36,white)
  arc(18.2,13.05,20.66,.6,white);arc(17.58,12.5,21.19,1.08,0xebe9e4)
  B(0,20.91,24.8,16,1.64,.75);sign(0,20.91,25.19,15.7,20)
  B(0,0,23.96,18,3.74,1.85,glass,2);B(0,3.73,24,19,.6,4.24,0xb18465)
  for(let j=-2;j<=2;j++)column(j*4.2,0,25.72,.28,3.86)
  for(let x of [-33.8,33.8]){
   let h=x<0?10.8:6.4
   B(x,0,2.8,15.1,h,21,white,2)
   if(x<0){
    arc(7.55,6.92,0,h,white,2,20,x,13.22)
    for(let y of [0,4.03,h-1.65])arc(7.78,7.16,y,1.56,white,0,20,x,13.22)
   }
   B(x,h-1,3,15.92,1.23,21.36)
   B(x,3.82,3,15.68,.64,21.4)
   for(let j=-1;j<=1;j++)B(x+j*6.7,0,13.36,.6,h,1)
  }
  plane(235,-113,58,91,.052,0xfff5eb,4,.036)
  for(let i=0;i<5;i++)B(0,.101+i*.094,28-i*.46,17.7,.105,.51,0xcfc3ad)
  for(let i of [-1,1]){
   for(let j=0;j<20;j++)tree(...at(i*(11+j),29),1.46,12,1.46,.11)
   for(let j=0;j<3;j++)tree(...at(i*(14+8*j),29),4.3+r(),10,1,.1)
  }
  strip(168,-111,209,-110,5.2,.135,0xffebd7,4)
  for(let side of [-1,1]){
   for(let j=0;j<62;j++) {
    let x=174+j*.427,z=-110.5+side*(5.65+sin(j*.074)*.3)
    tree(x,z,1.15+r()*.51,j%13>9?13:12,1.34)
    if(j%16===0)tree(x,z+side*1.1,3.8+r()*1.1,10)
   }
   for(let j=0;j<57;j++)tree(198,side*(j*.84+9)-111,1.13+r()*.5,12,1.29)
   for(let j=0;j<4;j++)lamp(198,side*(j*11+11)-111)
  }
  for(let [x,z,h,k] of [[62,-158,11,7],[56,-153,13,10],[56,-132,10.6,11],[70,-164,7.6,9],[59,-145,9.1,6],[72,-169,12,5],[80,-57,7,8],[93,-53,8,5],[129,-51,7,9],[165,-58,7,7],[194,-149,8,8],[192,-79,9,8],[156,-162,8,9],[35,-116,12,9],[90,-168,6,8]])tree(x,z,h,k)
  for(let i=0;i<255;i++){
   let a=PI*.77+i/255*2.27,R=58.8+1.9*r(),x=114.9+R*cos(a),z=-112.8+R*sin(a)
   if(abs(z+120)<3)continue
   tree(x,z,1.44+r()*.79,i%28<8?13:12,1.6)
  }
  for(let i of [-1,1])for(let j=0;j<3;j++){
   let a=at(i*(9.8+1.76*j),26.9)
   cyl(a[0],.22,a[1],.51,.71,0xb67048,9);tree(...a,1.76,13,1.13,.81)
  }
  plane(188,-110,15.4,9.7,.15,0xf9ebd6,4,.08)
  for(let j=0;j<7;j++){
   let x=78+j*16
   tree(x,-176,7+r()*2,10,1.02)
   if(j%2===0)tree(x,-57,6.2+r()*2,11)
  }
  for(let j=0;j<8;j++){
   for(let z of [-168,-59])tree(174+r()*21,z+r()*7,1.5+r()*1.7,r()<.5?12:13,1.28)
  }
 }
 // Administration tower. Stacked louvred boxes flank an open central volume.
 {
  const {at,block:B,front,sign,column,solid}=local(157.2,-22.4,PI+.034)
  tower(lib,local(157.2,-22.4,PI+.034))
  for(let s of [-1,1]){
   let x=s*14.8
   solid(x,1,13.6,47,40)
   B(x,0,0,13.7,37.4,45.8,glass,2)
   for(let i=0;i<=4;i++)B(x,i*4.15,0,14.8,.66,47.7)
   for(let j=-3;j<=3;j++){B(s*21.96,0,j*7.53,.8,17,1.14);B(s*7.86,0,j*7.53,.8,17,1.05)}
   for(let j=-1;j<=1;j++)B(x+j*6.6,0,23.07,.68,17,.98)
   for(let y of [17,28.35]){
    for(let a of [0,8.36])B(x,y+a,0,15,.82,48)
    for(let j=0;j<19;j++)B(s*21.79,y,-22.2+j*2.47,1.97,8.62,.72)
    for(let j of [-1,1])B(x+j*6.64,y,23.35,.95,8.65,1.72)
    B(x, y+8.15,23.42,13.88,.8,1.6)
    B(x,y,23.77,14.74,.65,.82)
   }
   B(s*8.05,0,0,1.1,37.8,47)
   B(s*6.75,0,12,2.88,38.6,8.15)
   B(s*6.75,1.2,16.19,1.14,36.96,.52,white,2)
   B(s*21.24,0,13,2.62,16.9,.96)
   B(s*8.05,0,23.8,1.08,38,.94)
   B(x,37.2,0,15,1.07,48)
  }
  B(0,0,-13,16,39,11,white,2);solid(0,-13,16,11,39)
  B(0,0,-19,12,39.5,2);B(0,0,-20.4,4,40,1,0xffffff,2)
  for(let j=1;j<9;j++)B(0,4.13*j,-.9,16,.75,4.4)
  B(0,7.6,18,19,.61,14);B(0,16.59,19.82,18,.65,7)
  for(let j of [-1,1])column(j*6.8,0,24,.55,8.1)
  sign(0,38,23.38,15.3,21)
  B(23.42,38.21,0,.29,2.45,19.4,white)
  wall(...at(23.59,9.5),...at(23.59,-9.5),38.3,2.3,white,21)
  for(let i=0;i<12;i++){
   let t=i*PI/24,u=(i+1)*PI/24
   let p=(w,t)=>[157+w,1.3+5.2*cos(t),-46.5-9*sin(t)]
   quad(p(-4,t),p(-4,u),p(4,u),p(4,t),white,0,.99-.056*i)
  }
  strip(158,-41,157,-58,10,.159,0xfff9ec,4)
  for(let k=0;k<38;k++)tree(129,-42+k*1.09,1.21+r()*.64,k%9<2?13:12,1.42)
  for(let k=0;k<4;k++)tree(127.5,-40+k*12,5.2+r(),10)
  for(let k=0;k<7;k++)tree(140+k*6,5.5,2+r()*1.2,8)
  column(0,37,0,.11,8,steel)
  for(let i=0;i<3;i++)front(2,44.14-i*.82,0,4,.83,[0xe98332,white,0x287238][i])
  for(let j=0;j<24;j++){
   const p=(i,t)=>[155.21+.35*t*cos(i*PI/12),43.73+.35*t*sin(i*PI/12),-22.5]
   quad(p(j,1),p(j+1,1),p(j+1,.92),p(j,.92),0x173f79,0,1)
   tri(p(j,.98),p(j+.21,.98),p(0,0),0x173f79,0,1)
  }
  plane(157,-22,63,50,.065,0xf3e5d5,4,.04)
 }
 function extent(p){
  let a=p.map(q=>q[0]),b=p.map(q=>q[1])
  return [(max(...a)+min(...a))*.5,(max(...b)+min(...b))*.5,max(...a)-min(...a),max(...b)-min(...b)]
 }
 function flat(p,y,col,k=0){
  let [x,z]=extent(p)
  for(let j=1;j<p.length;j++){
   const point=([a,b])=>[a,y+ground(a,b),b,a/7,b/7]
   tri(point([x,z]),point(p[j-1]),point(p[j]),col,k,-.85)
  }
 }
 // Connected but separate research PODs.
 for(let [id,name,p] of geo.lots){
  if(!name.startsWith('POD 1'))continue
  let [x,z,w,d]=extent(p),h=25.6
  let {at,block:B,sign,solid}=local(x,z,.038)
  w-=3;d-=3;solid(0,0,w,d,h)
  pod(lib,local(x,z,.038),w,d,h)
  B(0,0,0,w,h,d,white,16,round(w/19),1.75)
  B(0,h,0,w+.61,.91,d+.42)
  B(-w*.18,h,0,12,2.74,9,stone,18,1,.25)
  B(w*.19,h,0,7,1.67,10)
  for(let s of [-1,1]){
   for(let y of [4.14,12.41,20.68]){
    B(0,y,s*(d/2+.13),w-9,1.09,.38,0x263133)
    B(0,y,s*(d/2+.61),w-9,.21,1.53)
   }
   B(s*(w/2-1.32),0,0,3,h,9,white,19,.33,1.75)
   for(let j=0;j<3;j++)B(s*(w/2-.38),j*8.38,0,1.95,3.47,13,white,16,.66,.25)
  }
  sign(0,3.55,d/2+1.57,7.25,25)
  plane(x,z,w+5,d+6,.075,0xffede1,4,.038)
  B(0,h+.94,0,w-1.3,.15,d-1.3,0xc4c1b6)
  for(let ix of [-1,1])for(let iz of [-1,1])B(ix*w*.37,h+1.1,iz*4.2,3.2,1.07,3,0xe5e9e6)
 }
 for(let [x,z,X,Z] of [[321,-134,321,-119],[362,-133,362,-119],[337,-101,337,-90],[375,-101,375,-90],[419,-130,419,-117],[454,-130,454,-117],[376,-145,382,-145],[382,-106,400,-106]]){
  for(let j=1;j<=3;j++){
   let y=j*7.41
   const L=local((x+X)/2,(z+Z)/2,atan2(Z-z,X-x)),length=hypot(X-x,Z-z)
   L.block(0,y,0,length,.35,2.35,stone)
   bridge(lib,L,length,y)
  }
 }
 for(let z of [-126,-96])strip(285,z-3,476,z+4,4,.13,0xeed5bd,4)
 for(let i=0;i<86;i++)tree(306+i*1.66,-128+i*.054,.9+r()*.55,i%11<3?14:12,1.66)
 // A rounded roof plan for the three distinct lecture, seminar and auditorium footprints.
 for(let [id,name,p] of geo.lots.filter(v=>/Nalanda Auditorium|Lecture Hall|Seminar Hall/.test(v[1]))){
  let [x,z,w,d]=extent(p),aud=name.startsWith('Nalanda'),h=aud?22.7:name.startsWith('Lecture')?16.1:14.2
  let c=aud?[413,143]:name.startsWith('Lecture')?[379,78]:[452,95]
  for(let i=1;i<p.length;i++){
   let [u,v]=p[i-1],[U,V]=p[i],l=hypot(U-u,V-v)
   let k=aud?0:18
   wall(u,v,U,V,0,h,white,k,l/18,1,.63+.33*(v<V))
   wall(u,v,U,V,h-1.17,1.43,stone)
   tri([c[0],h,c[1]],[u,h,v],[U,h,V],0xe4e1d8,0,.91)
   collider((u+U)/2,(v+V)/2,l,1.1,h,atan2(V-v,U-u))
  }
  collider(c[0],c[1],w*.57,d*.54,h)
  if(aud){
   let {block:B,sign,solid}=local(410,169,.047)
   B(0,0,6.5,30,21,5,glass,2);B(0,19,9,39,2.2,10)
   for(let j=-1;j<=1;j+=2){B(j*16,0,8,5,20,5);B(j*17,0,11.7,1,20,1.5)}
   for(let j=-2;j<=2;j++)B(j*3.33,3,9.21,1.27,15,.6,[0xdf8740,0xd1aa57,0x7dacbe,0xa4ac69,0xc24b2e][j+2])
   B(0,0,10.1,11,3.41,1.9,steel,2);B(0,3.49,11.5,15,.5,3.31);B(-8,21,1,21,2.66,13);sign(0,19.16,14.09,17.2,23)
   solid(0,9,38,5,21)
  }else{
   let {block:B,sign}=local(x,z-d*.38,.075+PI)
   B(0,0,4,24,12,5,glass,2);B(0,0,7.14,8,3.6,1.8,steel,2);B(0,3.7,7.8,10,.3,2);B(0,10.5,6.7,29,1.76,6)
   for(let j of [-1,1])B(j*12,0,8,1.32,11,1.32)
   if(name.startsWith('Lecture'))sign(0,10.62,9.77,15,26)
  }
 }
 // Hostels, staff residences and other campus facilities
 for(let [id,name,p] of geo.lots){
  const [x,z,w,d]=extent(p),a=.374
  if(name==='pond'){
   flat(p,.095,0x52797a,-2);obstacles.push([x,z,w,d]);continue
  }
  if(name.includes('Parking')){
   flat(p,.15,0x989d9c);obstacles.push([x,z,w,d])
   if(w<85){
    lod(340)
    for(let i=-d*.36;i<d*.36;i+=3)plane(x-w*.19,z+i,min(w*.35,5),.1,.21,white)
    lod()
   }continue
  }
  if(/Hostel|hostel|Hall of Residence|Narmada|Kshipra/.test(name)){
   let staff=/Narmada|Kshipra/.test(name),long=name.startsWith('Jagdish'),pm=name.startsWith('PM')
   const hall=halls.find(row=>row.id===id)
   if(hall?.index===24){buildVSB(lib);continue}
   if(isSuite(hall?.index)){
    buildSuite(lib,hall)
    commonRoom(lib,hall,true)
    obstacles.push([x,z,w,d])
    continue
   }
   if(hall?.index===8||hall?.index>=23){
    cluster(lib,hall)
    commonRoom(lib,hall)
    obstacles.push([x,z,w,d])
    continue
   }
   const W=staff?82:hall.w,D=staff?44:hall.d,theta=staff?.34:hall.site.a
   let {block:B,column,at,solid,sign}=local(x,z,theta)
   let floors=staff?7:long?9:6,h=floors*3.31
   for(let j of [-1,1]){
    let zz=j*(D-12)*.5
    if(hall&&j>0){
     // Keep the upper floors above a real opening in the street-facing slab.
     B(0,4.23,zz,W,h-4.23,12,white,18,round(W/17),(floors-1)/4)
     const span=(W-17.8)/2
     for(let m of [-1,1]){
      const center=m*(W-span)/2
      B(center,.14,zz,span,4.1,12,white,18,span/17,.25)
      solid(center,zz,span,12,h+1)
     }
    }else{
     B(0,.14,zz,W,h,12,white,staff?17:18,round(W/17),floors/4)
     solid(0,zz,W,12,h+1)
    }
    B(0,h,zz,W+.54,.93,12.64)
    for(let s of [-1,1]){
     let xi=s*(W*.29)
     B(xi,0,zz+j*6,pm?3.32:5.54,h+2.12,3.76,white,19,.36,floors*.25)
     B(xi,h+1.9,zz,5.8,.44,14.5)
     for(let n=1;n<floors;n++)B(s*W*.131,n*3.31,zz+j*6.28,W*.237,.23,1.44)
    }
   }
   for(let j of [-1,1]){
    let xx=(W-11)*.5*j
    B(xx,0,0,11,h,D-20,white,17,1.67,floors/4)
    solid(xx,0,11,D-20,h)
    B(xx,h,0,11.82,1.23,D-18)
    B(xx+j*4.5,0,0,5.5,h+2.24,9.2)
   }
   for(let j of [-1,1]){
   for(let k=0;k<4;k++){
    B((k-1.5)*W*.216,h+.97,j*(D-12)*.5,W*.195,.24,5.43,0x48606c)
   }
   for(let k=-1;k<=1;k++)B(k*W*.268,h+.6,j*(D-10)*.5,3.8,1.46,3,0xcfccc4)
  }
   // The annotated aerials show shallow setbacks, projecting end bays,
   // services on the terraces and narrow caps around the courts.
   if(!staff&&!long){
    residence(lib,local(x,z,theta),W,D,floors,pm,id===1369517512||id===1369516802)
    lod(480)
    const deck=pm?0x646e78:0xaaa9a3
    for(let j of [-1,1]){
     let z0=j*(D-12)*.5
     B(0,h+.928,z0,W-.4,.085,11.86,deck)
     for(let m of [-1,1]){
      B(0,h+1,z0+m*5.96,W+.23,.66,.22)
      B(j*(W-11)/2+5.37*m,h+1.23,0,.24,.54,D-18)
      for(let l=0;l<3;l++){
       let offset=m*(W*.14+l*W*.098)
       B(offset,h+1.21,z0, .15,.14,5.2,0x9ba4a6)
      }
      if(!pm){
       let x=m*(W*.5-5.7)
       B(x,h+1.22,j*(D*.5-12),8.34,1.48,4.4,0xe5e0d5)
       for(let i=0;i<6;i++)B(x-3.22+i*1.29,h+2.7,j*(D*.5-12),.64,.17,2.6,0x737479)
      }
     }
     // Paired stepped cheeks on the courtyard returns, clerestories and sun fins.
     for(let m of [-1,1]){
      let xx=j*(W-11)*.5,z=m*(D*.5-15)
      for(let k=0;k<3;k++){
       let X=xx+j*(5.37+k*.61),Z=z-m*k*2.61
       B(X,.25,Z,1.8,h-.23,2.83,0xfffcf3,19,.18,1.5)
       B(X,h,Z,2.42,.46,2.96)
      }
      B(xx,h+1.21,m*5.28,5.64,1.59,3.76,0xede6dc)
      B(xx,h+2.77,m*5.28,6.17,.24,4.11)
      B(m*W*.32,0,j*(D*.5-11.8),3.4,h+1.74,2.45,white,19,.28,1.5)
     }
     lod(205)
     let bays=pm?10:20
     for(let k=0;k<=bays;k++){
      let x=(k/bays-.5)*W
      B(x,j>0&&abs(x)<9?4.25:.32,j*(D*.5+.26),.19,j>0&&abs(x)<9?h-4.14:h-.2,.89,0xf6f4f2)
     }
     for(let k=1;k<=floors;k++){
      if(j<0||k>1)B(0,k*3.31-.1,j*(D*.5+.1),W+.86,.23,.77)
      B(j*(W*.5+.19),k*3.31,0,.68,.2,D-20)
     }
     lod(480)
    }
    // Thin rooftop fittings stay within each original slab's perimeter.
    lod(255)
    for(let j of [-1,1])for(let m of [-1,1]){
     const a=m*W*.29,b=j*(D-12)*.5
     B(a,h+2.35,b,4.38,.27,12.41,0xb9b7b2)
     for(let k of [-1,1])B(a+k*2.24,h+2.35,b,.14,.52,13.3)
     for(let k=0;k<4;k++)B(a-1.54+k*1.06,h+2.62,b+j*3.42,.69,.27,2.1,0x737674)
     if(!pm){
      const xx=m*(W*.5-5.6)
      for(let k=0;k<3;k++){
       const zz=j*(D*.5-15-k*2.62)
       B(xx+m*(.73*k),h+1.27,zz,9+k*.55,.31,2.73,0xd1d0c9)
       B(xx+m*(4.71+k*.62),h+1.23,zz,.29,.93,2.78)
       B(xx+m*(4.71+k*.62),h+2.11,zz,.56,.12,2.94)
      }
      B(m*W*.44,h+.98,b,8.29,1.33,6.21,0xcfcac0)
      B(m*W*.44,h+2.29,b,8.63,.21,6.71)
     }
    }
    lod()
   }
   if(hall){endBays(lib,hall,h);commonRoom(lib,hall)}
   else{
    B(0,3.45,D*.5,16,.63,8)
    for(let s of [-1,1])column(7*s,0,D*.5+3,.28,3.52)
   }
   if(!hall&&!pm&&!long)for(let side of [-1,1]){
    tree(...at(side*13,0),6+r()*2)
   }
   plane(x,z,W+6,D+7,.094,0xfff3dc,4,theta);obstacles.push([x,z,w,d])
  }
  if(name.startsWith('Central Dinn'))mess(lib)
  if(name.startsWith('Multi Purpose')){
   let {block:B,pt,solid}=local(x,z,.046)
   for(let m of [-1,1]){
    quad(pt(-31,7,m*19),pt(31,7,m*19),pt(31,12,0),pt(-31,12,0),0xa7482f,0,m>0?.88:.61)
    for(let i=-5;i<=5;i++)B(i*5.9,0,m*17,.48,7.6,.48)
   }
   plane(x,z,62,39,.12,0xddd2c0);B(24,0,0,12,7,33,white,18);solid(24,0,12,33,7)
   obstacles.push([x,z,w,d])
  }
  if(/Vidyanchal|Health Centre|Suvidha|Fresco|Workshop|CITC|SIC|Kendriya|ESS |Laundry/.test(name)){
   let guest=name.startsWith('Vidy'),medical=name==='Health Centre',kv=name.startsWith('Kendriya'),work=name==='Central Workshop',multi=name==='Multi Purpose Hall'
   let angle=guest?PI/2+.036:kv?.38:medical?.053:multi?PI/2:.04
   let W=guest?68:kv?84:multi?33:w*.81,D=guest?35:kv?23:multi?55:d*.76,h=guest?9:medical?13:multi?12:kv?6.7:work?8:name==='CITC'?13:7
   let {block:B,at,column,solid,sign}=local(x,z,angle)
   B(0,0,0,W,h,D,white,multi||work?19:18,Math.max(1,round(W/16)),Math.max(.5,round(h/3.5)*.25))
   B(0,h,0,W+1,.61,D+1,work?0xa95448:stone)
   solid(0,0,W,D,h+1)
   if(W>22){
    B(0,0,D/2,13,h+1,4,glass,2);
    B(0,0,D/2+2.31,6,3.9,.42,0x899eb3,2);B(0,3.9,D/2+3.8,11,.38,4.55)
    for(let q of [-1,1])B(q*5,0,D/2+5.8,.36,4,.36)
    B(0,h,D/2+1,18,1,6,guest?0x9c694b:white)
    for(let m of [-1,1])B(m*7.3,0,D/2+2,1.4,h,1.6,guest?0xb07c58:medical?0xcf6d61:white)
    if(guest||medical)sign(0,h+1,D/2+2.1,14,guest?28:29)
   }
   if(name==='CITC'){
    B(0,1.1,D*.5+2.69,W*.85,h-1.35,.49,0xb1e6ff,2,2.28,1.12)
    for(let j=-7;j<=7;j++)B(j*W*.0575,1.1,D*.5+2.99,.077,h-.94,.16,pearl)
    for(let j=0;j<6;j++)B(0,1.1+2.29*j,D*.5+2.99,W*.86,.085,.16,pearl)
    B(0,0,D*.5+3,7.65,3.67,1.2,0x99becf,2)
   }
   if(name==='SIC'){
    for(let s of [-1,1]){
     for(let end of [-1,1]){
      const pt=(u,y,v)=>{const [a,b]=at(u,v);return [a,y,b]}
      const x=s*(W*.5+.94),z=end*(D*.5+1.05)
      tri(pt(0,h+2.95,z),pt(x,h+.62,z),pt(0,h+.62,z),0xe0ddd3,0,.79)
      if(end>0)quad(pt(0,h+2.95,z),pt(x,h+.62,z),pt(x,h+.62,-z),pt(0,h+2.95,-z),0x4b5d70)
     }
    }
   }
   if(kv){for(let s of [-1,1]){B(s*36,0,21,12,h,33,white,18,1,.5);solid(s*36,21,12,33,h)}}
  }
 }
 // Sports precinct
 {
  sports(lib)
  obstacles.push([-110,-210,39,65],[-73,-109,133,134],[-60,-357,180,141],[372,-220,148,50])
  function oval(x,z,w,d,y,col){
   for(let j=0;j<92;j++){
    const p=t=>[x+w*cos(t*tau/92),y,z+d*sin(t*tau/92)]
    tri([x,y,z],p(j),p(j+1),col,0,-.93)
   }
  }
  oval(-73,-109,63,63,.126,0x6d934c)
  for(let j=0;j<4;j++)band(-73,-109,10+j*14,16+j*14,.137,.137,0x759d55)
  band(-73,-109,59.8,60,.152,.152,white)
  plane(-73,-109,4,23,.165,0xd6b878)
  for(let j of [-1,1])for(let i=-1;i<=1;i++)box(-73+i*.13,.16,-109+j*10,.05,.71,.06,white)
  oval(-59,-360,80,58,.11,0xb85141);oval(-59,-360,71,49,.14,0x72924f)
  for(let j=0;j<8;j++){
   let w=79-j*1.13,h=57-j*1.13
   for(let i=0;i<96;i++){
    let p=(t,k)=>[-59+(w+k)*cos(t*tau/96),.15,-360+(h+k)*sin(t*tau/96)]
    quad(p(i,0),p(i+1,0),p(i+1,.15),p(i,.15),white,0,-1)
   }
  }
  plane(-59,-360,96,58,.17,0x699649);band(-59,-360,9,9.27,.2,.2,white)
  for(let s of [-1,1]){
   plane(-59+48*s,-360,.2,58,.2,white);plane(-59,-360+29*s,96,.2,.2,white)
  }
  plane(-59,-360,.2,58,.2,white)
  for(let [x,z] of [[85,742]]){
   plane(x,z,23,13,.14,0xb8764e);plane(x,z,.15,13,.16,white);band(x,z,1.68,1.77,.17,.17,white)
   for(let j of [-1,1]){plane(x+j*11,z,.15,13,.16,white);plane(x,z+j*6.35,22,.15,.16,white)}
  }
 }
 // Gate frames and guard pavilions. Locations come from the point layer.
 for(let [name,x,z] of geo.markers.filter(m=>m[0].includes('Gate'))){
  let a=name.endsWith('1B')?1.949:1.53
  let {at,pt,block:B,column,solid,sign}=local(x,z,a),g=ground(x,z)
  for(let i of [-1,1]){
   let p=i*14.4
   B(p,g,0,5.72,3.8,7.5,white);B(p,g+1.1,0,5.87,2.1,7.65,glass,2)
   B(p,g+3.65,0,6.86,.57,9)
   column(i*11.1,g,0,.23,5.17);solid(p,0,6,8,g+4.2)
   beam(pt(0,g+2.99,0),pt(i*12,g+5.69,0),.68,white)
   for(let t of [3,6,9,12])beam(pt(0,g+8,0),pt(i*t,g+3.36+t*.225,0),.063,0xb9b8ad)
  }
  column(0,g,0,.31,8.13)
  for(let j of [-1,1]){
   for(let i=3;i<33;i++){
    let [u,v]=at(0,j*i)
    if(name.endsWith('1B')&&j<0)continue
    tree(u,v,1.24+r()*.45,12,1.32)
   }
   for(let k of [-1,1]){
    for(let i=0;i<5;i++){
     let [u,v]=at(k*16,j*(9+i*7))
     tree(u,v,5+r()*4,i===1?10:6,1.1)
    }
   }
  }
  obstacles.push([x,z,85,36]);B(-21,g,1,8,2.37,1.5,0x39434a);sign(-21,g+.69,1.82,7.52,22)
 }
}
