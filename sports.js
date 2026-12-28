import {frame,roomStride,liftSign,signUV} from './layout.js'
import {kit,chalk,iron} from './fittings.js'
const hall=frame(-52,-215),blue=0x264e90,red=0xb63547,metal=0xabb5c0,dark=0x1a2636
const signs=['Sports Complex','Badminton','Gym','Swimming pool','Squash','Basketball','Volleyball','Cricket nets','Athletics','Tennis']
export const sportsViews=[
 [-68,-184,-68,2.7,-209],[-54,-212.6,-42,1.7,-230],[-61,-202,-35,1.2,-202],
 [-95,-188,-117,1,-224],[-29.25,-224,-18,1.5,-224],[-1,-233,-9,1.5,-216],
 [4,-196,-9,1.6,-200],[-79,-153,-104,1.3,-153],[-119,-343,-66,2,-304],
 [-27,-265,-48,1,-265]
].map((p,i)=>({name:signs[i],p}))
export function sportsAtlas(g){
 g.save();g.textAlign='center';g.textBaseline='middle'
 signs.slice(0,5).forEach((s,i)=>{
  g.fillStyle=i?'#1e4172':'#305995';g.fillRect(0,i*48,512,48)
  g.font='bold 33px Arial';g.fillStyle=i?'#ffffff':'#ffcf58'
  g.fillText(s.toUpperCase(),256,i*48+25,487)
 })
 for(let i=0;i<liftSign+10;i++){
  const [x,y]=signUV(i),j=i-liftSign
  const t=j<0?(Math.floor(i/roomStride)||'G')+String(1+i%roomStride).padStart(2,'0'):j<6?'L'+(j+1):['WC','MESS','LOUNGE','BATH'][j-6]
  g.fillStyle=j<0?'#154c50':'#873334';g.fillRect(x,y,25,16)
  g.font='bold 11px Arial';g.fillStyle='#fff';g.fillText(t,x+12.5,y+8,21)
 }
 g.restore()
}
function label(k,i,x,y,z,w,h){k.face(x,y,z,w,h,chalk,30,[0,48*i,512,48*i+48])}
function mesh(k,x,z,w,y,h,color,n=12,m=5){
 for(let i=0;i<=n;i++)k.face(x+w*(i/n-.5),y,z,.017,h,color)
 for(let i=0;i<=m;i++)k.face(x,y+h*i/m,z,w,.017,color)
}
function net(k,w,h=1.55,drop=.76){
 for(const s of [-1,1]){
  k.B(s*w/2,.18,0,.085,h,.09,dark)
  k.B(s*w/2,.18,0,.28,.14,.55,dark)
 }
 mesh(k,0,0,w,.18+h-drop,drop,dark,Math.round(w*4),5)
 k.face(0,.17+h,0,w,.047,chalk)
 k.solid(0,0,w,.09,h+.2)
}
function court(k,tennis=false){
 const {floor}=k,w=tennis?10.97:6.1,d=tennis?23.77:13.4
 floor(0,0,w+.92,d+.92,.183,tennis?0x466ab2:0x2cb58d)
 for(const s of [-1,1]){
  for(const x of [w/2,w/2-(tennis?1.37:.46)])floor(s*x,0,.055,d,.195,chalk)
  for(const z of [d/2,...(tennis?[]:[d/2-.76])])floor(0,s*z,w,.054,.195,chalk)
  const a=tennis?6.4:1.98
  floor(0,s*a,tennis?w-2.74:w,.05,.195,chalk)
  floor(0,s*(tennis?a/2:(d/2+a)/2),.048,tennis?a:d/2-a,.195,chalk)
 }
 net(k,w+.5,tennis?.99:1.55,tennis?.94:.76)
}
function stands(k,n,step,rise,color){
 for(let i=0;i<n;i++){
  const y=.18+i*rise
  k.face(0,y,-i*step,21,rise,color)
  k.floor(0,-(i+.5)*step,21,step,y+rise,chalk)
  for(const s of [-1,1])k.floor(s*5,-(i+.5)*step,.92,step,y+rise+.003,metal)
 }
 k.solid(0,-n*step/2,21,n*step,.18+n*rise)
}
function indoor(k){
 const {B,solid,sub,floor,face,lib,Q}=k
 lib.roofs.push({frame:hall,w:71,d:41,h:15.5})
 const wall=(x,z,w,d,h=12,c=chalk)=>{B(x,0,z,w,h,d,c);solid(x,z,w,d,h)}
 floor(0,0,71,41,.152,0xece7da)
 // Long colonnade with a recessed red-railed gallery under a blue metal roof.
 for(const s of [-1,1]){
  wall(35*s,-8,.36,24)
  wall(35*s,13,.36,14)
  B(s*35,3,5,.38,9,2.5)
  const flank=sub(s*35.22,0,-s*Math.PI/2)
  flank.face(0,9,0,40,3.1,0x3866a2)
  for(let x=-16;x<=16;x+=4){
   flank.face(x,5.5,0,3.4,3,0x394c59)
   flank.face(x,6.9,.01,3.45,.07,metal)
   flank.face(x,5.5,.01,.09,3,metal)
  }
  B(s*35,0,4.02,.26,3,1.3,blue,0,s*.92)
  B(s*35,0,6.02,.26,3,1.3,blue,0,-s*.92)
 }
 wall(0,-20,70,.4)
 B(0,5,17,70,5,1,chalk,2)
 B(0,4.85,19,73,.34,6.6)
 B(0,9.2,20,71,3.25,.41,0x3866a2)
 // Two separate street entrances. The squash passage bypasses the main hall.
 for(const [l,r] of [[-35,-18],[-14,22],[26,35]]){
  wall((l+r)/2,19.6,r-l,.42,5.14,0xb4c5cb)
  for(let x=l+2;x<=r-1.8;x+=4){
   face(x,.68,19.83,3.65,3.42,0x75919d)
   face(x,3.26,19.84,3.26,.095,chalk)
   face(x,.68,19.84,.085,3.42,chalk)
  }
 }
 for(const x of [-16,24]){
  B(x,3.42,19.65,4.1,1.44,.38,blue)
  label(k,x<0?0:4,x,3.62,19.86,3.8,.61)
  floor(x,26,6,13,.15,0xc5bda8,4)
  for(const s of [-1,1]){
   B(x+s*1.72,.14,20.15,.18,3.28,1.62,blue,0,.14*s)
   B(x+s*1.72,1.56,20.15,.21,.84,.52,0x789cad,0,.14*s)
  }
 }
 for(let x=-34;x<=34;x+=4){
  B(x,0,20.15,.45,9.4,.66)
  face(x,5.1,22.15,.062,1.21,red)
  if(Math.abs(x)>9){
   face(x,10.25,20.25,1.3,1.33,dark)
   face(x,10.36,20.26,1.08,1.1,0x7495b2)
   face(x,10.35,20.27,.075,1.14,chalk)
  }
 }
 for(let j=0;j<4;j++)face(0,5.45+j*.27,22.15,72,.065,red)
 label(k,0,0,9.72,20.31,17,2.05)
 for(const s of [-1,1]){
  Q([-36,12,22*s],[36,12,22*s],[36,15.4,0],[-36,15.4,0],0x336598)
  Q([35*s,12,-20],[35*s,12,20],[35*s,15.45,0],[35*s,12,-20],blue)
 }
 lib.lod(170);lib.interior(true)
 floor(8,-8,24,24,.172,0xb73758)
 floor(0,12,70,16,4.8,chalk)
 floor(-20,-8,31,24,4.8,chalk)
 wall(20,0,.25,40)
 wall(8,4,24,.2);wall(4.5,6.45,31,.18,4.9)
 for(const z of [9,17])wall(-11,z,.24,5.3,5)
 B(-11,3,13,.24,2,3)
 label(sub(-11.14,13,Math.PI/2),2,0,3.24,0,3,.67)
 // Open waiting area with drinking stations on the left and a direct pool passage.
 function purifier(x,z){
  const p=sub(x,z,Math.PI)
  p.B(0,.17,0,1.1,1.52,.74,metal)
  p.face(0,.94,.38,.87,.69,blue)
  for(const a of [-1,1])p.B(.23*a,1.19,.43,.082,.13,.21,chalk)
  p.B(0,.85,.49,1,.09,.32,iron)
  p.solid(0,0,1.1,.76,1.7)
 }
 for(const x of [-31,-29,28,30])purifier(x,18.74)
 for(const x of [-30,-23]){
  B(x,.17,11,4,.48,.78,0x9c704c);B(x,.63,11.34,4,.51,.11,iron)
  solid(x,11,4,.82,1.17)
 }
 label(sub(-34.7,5,-Math.PI/2),3,0,3.3,0,3.4,.64)
 for(let x=-31;x<=-7;x+=6)for(const z of [-16,-7,1,8,15])B(x,4.63,z,2.31,.12,.34,chalk,31)
 // Washrooms, separate short hall and steps to spectator seating.
 for(const z of [-13,-7])wall(-23,z,24,.18,5)
 for(const z of [-16.5,-10]){
  for(const delta of [-2,2])wall(-11,z+delta,.18,2.32,5)
  const wc=sub(-10.87,z,-Math.PI/2)
  wc.face(0,3,0,2,.42,blue)
  for(let x=-31;x<=-15;x+=4){
   B(x,.18,z,1.2,.86,.62,metal);solid(x,z,1.2,.66,1.04)
   floor(x,z,.89,.48,1.05,chalk)
  }
 }
 for(let i=0;i<9;i++)B(-28+i*.52,.14,-3,.53,.24+i*.26,3.5,0xb0adb0)
 solid(-26,-3,4.8,3.5,2.68)
 wall(-4,-14.8,.2,10.4);wall(-4,-1.2,.2,10.4)
 B(-4,3,-8,.22,9,3.3)
 for(const s of [-1,1])B(-4.63,0,-8+s*1.65,1.32,3,.12,blue)
 label(sub(-4.15,-8,Math.PI/2),1,0,3.22,0,4,.73)
 for(const side of [sub(8,-19.76,0),sub(8,3.88,Math.PI)]){
  for(let i=-10;i<=10;i+=4){
   side.face(i,.17,0,2.28,3.95,blue)
   side.face(i,5,0,3.62,6.44,dark)
   for(let j=1;j<=4;j++)side.face(i,5+j*1.29,.025,3.6,.048,metal)
  }
 }
 for(let x=-30;x<=32;x+=6){
  k.rod([x,11.82,-20],[x,14.85,0],.22,metal)
  for(const z of [-15,-8,-1]){
   face(x,9.9,z,1.12,.16,chalk,31)
   face(x,10.06,z,.04,1.66,metal)
   floor(x,z,1.12,.8,9.91,chalk,31)
  }
  B(x,11.7,-8,.2,.35,24,metal)
  for(let z=-17;z<=2;z+=2)k.rod([x,12,z],[x,12.15+(z+20)*.125,z+1],.09,metal)

 }
 for(const z of [-15.8,-8,-.2])court(sub(4.9,z,Math.PI/2))
 const end=sub(13.4,-8,Math.PI/2)
 stands(end,9,.696,.48,0xc6bcbc)
 mesh(end,0,.03,21,1.16,1.1,red,28,3)
 for(let j=0;j<9;j++)end.face(0,.57+j*.48,-j*.696+.01,21,.063,red)
 B(4.9,.16,3,.8,1.81,.7,blue)
 B(4.9,1.95,3,.75,.13,.78,iron)
 B(4.9,1.95,3.32,.74,.72,.09,blue)
 gym(sub(4.5,13,0))
 squash(sub(28,-5,Math.PI/2))
 lib.interior(false);lib.lod()
}
function gym(k){
 const {B,face,floor,solid,rod}=k
 floor(0,0,30.66,12.72,.166,0x383941)
 for(let i=-15;i<15;i++)for(let j=-6;j<6;j++)if((i+j)%2===0)
  floor(i+.5,j+.5,.996,.996,.171,0x46474b)
 for(const z of [-3.5,2.8]){
  B(0,4.16,z,30.6,.5,.55,metal)
  for(let x=-13;x<15;x+=4)B(x,4.67,z+1,2.28,.08,.24,chalk,31)
 }
 for(let x=-9;x<=13;x+=4){
  face(x,.7,-6.42,3.95,2.4,0x97adba)
  face(x,3.08,-6.4,4,.09,red)
  B(x,0,6.26,.13,4.9,.19)
  face(x,1.12,6.19,3.84,2.76,0xc4e0ed)
 }
 for(let x=-12;x<=-4;x+=2){
  B(x,.19,4.35,1.1,.19,2.38,dark)
  floor(x,4.35,.84,2.2,.39,0x525763)
  for(const s of [-1,1]){
   rod([x+s*.51,.32,4.78],[x+s*.51,1.42,5.3],.081,metal)
   B(x+s*.51,1.19,4.78,.085,.087,1.12,dark)
  }
  B(x,1.37,5.3,1.08,.45,.15,dark)
  face(x,1.48,5.21,.51,.24,0x59bedb,31)
  solid(x,4.35,1.1,2.38,1.76)
 }
 for(const x of [-9,-4,1,6,11]){
  for(const s of [-1,1]){
   B(x+s*1.25,.18,-3.9,.12,2.41,.12,iron)
   B(x+s*1.25,.18,-3.9,.15,.11,2.4,iron)
   for(let j=0;j<3;j++){
    const p=k.sub(x+s*1.48,-3.9,-s*Math.PI/2)
    p.face(0,.34+j*.58,0,.49,.49,[blue,red,0xeabd33][j])
   }
   if(x<1)continue
   B(x+s*.62,.18,3,.12,2.35,.13,metal)
   B(x+s*.62,.18,3,.35,.69,.56,dark)
  }
  B(x,2.53,-3.9,2.6,.1,.1,iron)
  B(x,1.5,-3.9,3.52,.065,.065,metal)
  B(x,.19,-3.1,.21,.39,1.76,metal)
  B(x,.58,-3.1,.49,.16,1.77,dark)
  solid(x,-3.47,3.21,2.65,2.6)
  if(x<1)continue
  B(x,2.5,3,1.52,.21,.56,iron)
  B(x,.29,2.3,.28,.28,1.5,iron)
  B(x,.59,1.89,.6,.16,.74,dark)
  B(x,.67,2.34,.56,1.12,.17,dark)
  solid(x,2.71,1.56,2.55,2.67)
 }
}
function squash(k){
 const {B,solid,face,floor}=k
 floor(-4.2,-1.25,21.6,10.1,.167,0xe4c298)
 for(let x=-14.9;x<7;x+=.32)floor(x,-1.25,.014,10,.171,0xc69c71)
 for(let i=0;i<=3;i++){
  const x=i*7-14.6
  B(x,.16,-1.22,.18,4.65,10.12)
  solid(x,-1.22,.18,10.12,5)
  if(i===3)break
  face(x+3.5,.16,-6.22,6.87,4.56,0xfffefa)
  for(const y of [.65,1.93,4.49])face(x+3.5,y,-6.21,6.86,.062,red)
  floor(x+3.5,-.53,6.9,.055,.18,red)
  floor(x+3.5,1.63,.06,4.32,.18,red)
  for(const s of [-1,1]){
   floor(x+3.5+s*1.86,.28,.05,1.64,.18,red)
   floor(x+3.5+s*2.66,1.1,1.6,.05,.18,red)
   B(x+3.5+s*.87,.18,3.88,.039,2.8,.041,metal)
   solid(x+3.5+s*2.19,3.88,2.62,.1,3)
  }
  B(x+3.5,.18,3.88,6.92,.08,.08,iron)
  face(x+3.5,2.97,3.88,7,.06,metal)
  B(x+3.5,4.42,-2,2.3,.11,.24,chalk,31)
 }
 B(-4.25,.18,6.02,21,.39,.53,0xbd6834)
 solid(-4.25,6.02,21,.53,.57)
}
function pool(lib){
 const k=kit(lib,frame(-110,-210)),{B,solid,floor,face}=k
 floor(0,0,36,62,.15,0xd6d6d4)
 floor(0,0,24.6,50.6,.16,0x326c98)
 floor(0,0,24,50,.18,0x41bddb,-2)
 solid(0,0,24,50,.2)
 for(const s of [-1,1]){
  B(0,0,s*31,36,2.15,.21)
  solid(0,s*31,36,.21,2.15)
  floor(s*14.6,0,1.67,59,.16,0x234477)
  for(let i=-2;i<=2;i+=2){
   B(s*12.85,.18,i*11,.065,.81,.064,metal)
   k.rod([s*12.85,.99,i*11],[s*11.78,.99,i*11],.066,metal)
   B(s*11.78,.19,i*11,.066,.8,.064,metal)
  }
 }
 for(const [x,z,d] of [[-17.8,0,62],[17.8,-16.5,29],[17.8,16.5,29]]){
  B(x,0,z,.24,2.18,d);solid(x,z,.24,d,2.18)
 }
 for(let i=-4;i<=4;i++){
  const x=i*3
  floor(x,0,.085,49.9,.207,0xe3f6ff)
  for(const s of [-1,1])floor(x,22.4*s,.103,5,.212,red)
  if(i===4)continue
  B(x+1.5,.15,-25.8,.55,.48,.66)
  B(x+1.5,.63,-25.8,.71,.08,.74,blue)
  face(x+1.5,.19,-25.44,.22,.29,blue)
 }
 for(let i=0;i<4;i++)B(0,.15,27+i*.95,19,.3+i*.28,.96,0xe1ccbb)
 label(k,3,0,1,-30.83,7,1.02)
 for(const x of [-15,15])for(const z of [-28,28])flood(k,x,z)
}
function flood(k,x,z){
 k.B(x,0,z,.22,17,.22,metal)
 k.B(x-1,16,z,2.68,1.62,.18,iron)
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)
  k.face(x-1.95+i*.63,16.1+j*.76,z+.1,.54,.64,chalk,31)
}
function outdoor(lib){
 const k=kit(lib,frame(-7,-220)),{B,floor,sub,solid}=k
 floor(0,0,16,29,.164,0x466585)
 floor(0,0,14.6,.075,.18,chalk)
 for(const s of [-1,1]){
  floor(7.3*s,0,.077,27.2,.18,chalk)
  floor(0,13.6*s,14.6,.07,.18,chalk)
  floor(0,10.8*s,5.1,5.5,.18,0xb45742)
  lib.band(-7,-220+s*8,0,1.78,.19,.19,0xb45742,0,24)
  lib.band(-7,-220+s*8,1.78,1.86,.2,.2,chalk,0,24)
  lib.band(-7,-220+s*12,6.23,6.3,.2,.2,chalk,0,32,s>0?Math.PI:0,s>0?2*Math.PI:Math.PI)
  B(0,.15,s*14,.19,3.48,.2,iron)
  B(0,3.32,s*13,.15,.14,2,iron)
  B(0,3,s*12.12,1.83,1.1,.12,chalk)
  lib.band(-7,-220+s*11.78,.21,.265,3.19,3.19,red,0,18)
  solid(0,s*14,.19,.2,3.6)
  flood(k,-7,s*14)
 }
 lib.band(-7,-220,0,1.82,.21,.21,0xb45742,0,28)
 const v=sub(.5,20.5,Math.PI/2)
 v.floor(0,0,12,21,.16,0xc76e45)
 net(v,10,2.43,1.02)
 for(const s of [-1,1]){
  v.floor(s*4.5,0,.07,18,.18,chalk)
  for(const z of [3,9])v.floor(0,s*z,9,.075,.18,chalk)
 }
 for(let i=0;i<5;i++)v.face(5.81,.37+i*.4,0,.74,.045,dark)
 for(const x of [5.43,6.19])v.B(x,.16,0,.06,2.37,.06,dark)
 v.B(5.81,2.23,0,.92,.1,.86,blue)
 v.B(5.81,2.28,.4,.9,.68,.07,blue)
 const practice=kit(lib,frame(-94,-155,-Math.PI/2))
 practice.floor(0,0,9,20,.17,0x708757)
 for(const x of [-4,0,4]){
  const side=practice.sub(x,0,Math.PI/2)
  mesh(side,0,0,20,0,4,0x194e39,45,10)
  side.solid(0,0,20,.08,4)
  for(let i=-10;i<=10;i+=5)side.B(i,0,0,.078,4,.078,iron)
 }
 mesh(practice,0,-10,8,0,4,0x174537,26,10)
 for(const s of [-1,1])practice.floor(2*s,0,2.6,19,.18,0xb8a278)
 const t=kit(lib,frame(-42,-272,Math.PI/2))
 t.floor(0,0,32,36,.16,0x84ad8a)
 for(const s of [-1,1]){
  court(t.sub(s*7.6,0,0),true)
  for(const fence of [t.sub(0,s*17.75,0),t.sub(s*15.8,0,Math.PI/2)]){
   for(const a of [-1,1]){
    mesh(fence,a*8.6,0,15.1,.18,3.9,0x185543,40,10)
    fence.solid(a*8.6,0,15.1,.08,4)
    for(let j=1;j<=16;j+=3)fence.B(a*j,0,0,.087,4.1,.08,0x194c3f)
   }
  }
  flood(t,14*s,16)
 }
 // Trackside covered stand, high jump and throwing cage.
 const a=kit(lib,frame(-59,-301,Math.PI))
 for(const offset of [-21,0,21])stands(a.sub(offset,0,0),9,.78,.49,0x699bc2)
 a.B(0,9.7,-3,66,.35,12,0x55748b)
 for(let x=-30;x<=30;x+=6){
  a.B(x,0,-6,.26,9.72,.26)
  a.rod([x,6,-6],[x,9.68,1],.16,iron)
 }
 for(const s of [-1,1]){
  flood(a,42*s,-4)
  const goal=a.sub(48*s,59,Math.PI/2)
  for(const edge of [-1,1])goal.B(3.66*edge,.19,0,.12,2.44,.12)
  goal.B(0,2.63,0,7.44,.12,.12)
 }
 a.floor(57,54,16,31,.18,0xba5242)
 a.B(57,.19,46,6,.77,4,red)
 a.B(57,.96,46,6,.087,4,blue)
 for(const x of [54.7,59.3])a.B(x,.2,43.8,.07,2.4,.07,chalk)
 a.B(57,1.89,43.8,4.6,.056,.06,chalk)
 for(let i=-3;i<=3;i++){
  const angle=i*.62,c=a.sub(57+4*Math.sin(angle),62+4*Math.cos(angle),-angle)
  mesh(c,0,0,2.59,0,6.7,dark,8,14)
  c.B(1.27,0,0,.09,6.8,.09,metal)
  c.solid(0,0,2.58,.1,6.7)
 }
}
export function sports(lib){
 lib.obstacles.push([-52,-215,74,46],[-52,-191,18,16],[-7,-215,19,50],[-42,-272,38,33])
 indoor(kit(lib,hall))
 lib.lod(420)
 pool(lib);outdoor(lib)
 lib.lod()
}
