// Furnishings in room coordinates. The door is centred at z=0 and the view is towards -z.
import {iron,oak,aluminium,chalk} from './fittings.js'
import {rise,roomStride,signUV} from './layout.js'
const sides=[-1,1],pi=Math.PI,ivory=0xf7f3e9,ink=0x273238,trim=0x54443b
const fabrics=[0x3d7583,0x5475a0,0xad593d,0x526e64,0xd19b4c,0x655b79]
const wood=0x915534
export function dado(k,x,z,w){
 k.face(x,.64,z,w,rise,ivory)
 k.face(x,.65,z+.007,w,1.23,0xe1dbce,51)
 k.face(x,1.87,z+.012,w,.033,trim)
 k.face(x,.64,z+.013,w,.105,ink)
}
export function sign(k,i,x,y,z,w=.65,h=.33){
 k.face(x,y,z,w,h,chalk,30,signUV(i))
}
// Local -Z goes from the stair lobby into the 6 x 5.4 m washroom.
export function washroom(k,wcSign){
 const {sub,solid,face,floor,B,lib}=k
 const porcelain=0xfafaf6,teal=0x255e60,steel=0x576973
 // A single high frosted window in the courtyard wall, with a recessed frame.
 solid(0,-5.4,6,.1,4)
 face(0,.64,-5.4,6,1.89,ivory)
 face(0,3.61,-5.4,6,.68,ivory)
 for(const s of sides)face(1.85*s,2.53,-5.4,2.3,1.08,ivory)
 B(0,2.53,-5.42,1.4,1.08,.19,steel)
 for(const s of sides){
  const window=sub(0,0,s>0?0:pi),z=-s*5.42+.105
  window.face(0,2.61,z,1.25,.91,0x839faa)
  for(let j=1;j<6;j++)window.face(0,2.61+j*.15,z+.009,1.26,.023,aluminium)
  window.face(0,2.6,z+.012,.044,.93,porcelain)
 }
 floor(0,-5.47,1.51,.42,2.54,steel)
 // Keep the central doorway clear and place the WC plaque over it.
 for(const s of sides){
  dado(k,1.94*s,0,2.12)
  solid(1.94*s,0,2.12,.09,4)
  B(.88*s,.64,0,.07,2.53,.16,teal)
 }
 face(0,3.14,0,1.76,1.15,ivory)
 face(0,3.12,.03,1.82,.085,teal)
 sign(k,wcSign,0,3.38,.04,.76,.34)
 lib.lod(42)
 floor(0,-2.7,5.98,5.39,.66,0xb3c5c5,46,5,5)
 for(const z of [-1.22,-3.88])floor(0,z,.34,1.82,4.19,0xfffef4,31)
 face(0,.66,-5.375,5.98,1.84,porcelain,51)
 face(0,2.41,-5.36,5.98,.09,teal)
 for(const s of sides){
  const wall=sub(s*2.975,-2.7,s*pi/2)
  for(const x of [-1.35,1.35])wall.face(x,.66,0,2.7,2.76,porcelain,51)
  wall.face(0,2.41,.005,5.4,.09,teal)
  wall.face(0,.66,.007,5.4,.12,steel)
 }
 // Three inset basins with individual taps under one wide illuminated mirror.
 const vanity=sub(-2.96,-1.2,-pi/2)
 vanity.B(0,.79,.28,2.26,.62,.53,teal)
 vanity.B(0,1.41,.34,2.32,.085,.68,steel)
 vanity.solid(0,.34,2.32,.68,1.5)
 vanity.face(0,1.78,.04,2.26,1.28,steel)
 // Tinted mirror glass and broad highlights, shared by the CPU and GPU paths.
 vanity.face(0,1.82,.05,2.18,1.2,0xaec5d1)
 vanity.face(0,2.67,.055,2.18,.35,0xd8e4e7)
 vanity.face(0,2.48,.058,2.18,.052,0x73969d)
 for(const [x,w] of [[-1,.29],[-.62,.055],[.18,.14],[.39,.04]]){
  vanity.Q([x,1.83,.064],[x+w,1.83,.064],[x+w+.59,3.01,.064],[x+.59,3.01,.064],0xe1eef0)
 }
 vanity.face(0,3.09,.07,2.26,.047,porcelain,31)
 for(const x of [-.75,0,.75]){
  vanity.face(x+.35,.81,.55,.015,.57,iron)
  vanity.B(x,1.49,.39,.58,.105,.41,porcelain)
  vanity.floor(x,.39,.48,.34,1.598,0xbccdd1)
  vanity.floor(x,.39,.057,.057,1.607,steel)
  vanity.B(x,1.49,.13,.045,.29,.045,steel)
  vanity.rod([x,1.75,.13],[x,1.75,.32],.043,aluminium)
 }
 // Heights above the finished floor. The lower fixture is nearest the door.
 for(const [z,height] of [[-.66,.48],[-1.73,.66]]){
  const u=sub(2.95,z,pi/2),rim=.66+height
  u.B(0,rim-.25,.085,.46,.81,.16,porcelain)
  u.face(0,rim,.17,.32,.48,0xc8d7db)
  u.B(0,rim-.22,.25,.48,.22,.43,porcelain)
  u.floor(0,.29,.34,.24,rim+.005,0x9aaeb4)
  u.floor(0,.23,.07,.075,rim+.008,steel)
  for(const edge of sides)u.face(edge*.185,rim-.03,.177,.035,.47,porcelain)
  u.face(0,rim+.64,.04,.15,.21,steel)
  u.solid(0,.24,.48,.47,rim+.56)
 }
 B(2.61,.94,-1.19,.68,1.42,.045,teal)
 solid(2.61,-1.19,.68,.05,2.36)
 // Two pairs of stalls along a shared aisle. Doors are folded back inside.
 for(const s of sides){
  for(const z of [-2.4,-3.9]){
   B(1.94*s,.78,z,2.08,2.18,.06,0xd2dfdc)
   solid(1.94*s,z,2.08,.06,3)
  }
  sign(k,s<0?wcSign:wcSign+3,s*1.93,2.32,-2.361,.66,.29)
  face(s*1.94,.81,-2.36,2.08,.15,teal)
  face(s*1.94,2.88,-2.36,2.08,.07,steel)
  for(const z of [-3.15,-4.65]){
   const stall=sub(2.96*s,z,s*pi/2)
   for(const edge of sides){
    stall.face(edge*.667,.78,2.06,.17,2.18,teal)
    stall.solid(edge*.667,2.06,.17,.05,3)
   }
   stall.face(0,2.93,2.06,1.5,.055,steel)
   stall.B(.588,.82,1.51,.045,2.04,1.09,teal)
   stall.solid(.588,1.51,.045,1.09,3)
   stall.B(.54,1.71,1.09,.08,.075,.14,aluminium)
   if(s<0){
    stall.B(0,1.12,.14,.52,.43,.25,porcelain)
    stall.B(0,.66,.42,.34,.33,.43,porcelain)
    stall.C(0,.98,.47,.26,.14,porcelain,10)
    stall.C(0,1.121,.47,.174,.009,0x8199a6,10)
    stall.face(0,1.37,.275,.115,.052,steel)
    stall.solid(0,.37,.5,.72,1.6)
   }else{
    stall.face(0,1.46,.04,.035,1.46,steel)
    stall.face(0,1.55,.06,.26,.105,aluminium)
    stall.rod([0,2.9,.04],[0,2.9,.42],.04,steel)
    stall.B(0,2.85,.42,.26,.063,.26,steel)
    stall.floor(0,.43,.18,.18,.667,steel)
    for(let j=-2;j<=2;j++)stall.floor(j*.031,.43,.012,.15,.669,aluminium)
    for(const edge of sides)stall.face(edge*.095,1.56,.07,.041,.06,edge>0?0x367caf:0xb24d37)
   }
  }
 }
 lib.lod()
}

// Solid edges around a real opening. The grille has its own walk barrier.
function windowBay(k,w,d,id){
 const {face,Q,solid,floor}=k,z=-d,half=Math.min(1.44,w*.412)
 const finish=Math.floor(id%roomStride/3)%2?0x585454:0x91a641
 const sill=1.49,head=3.68
 solid(0,z,w,.08,4)
 face(0,.64,z,w,.85,ivory)
 face(0,head,z,w,4.29-head,ivory)
 face(0,sill,z,half*2,head-sill,0xd3eef8,54)
 for(const s of sides){
  face(s*(w/2+half)/2,sill,z,w/2-half,head-sill,ivory)
  Q([s*half,sill,z],[s*half,head,z],[s*half,head,z-.32],[s*half,sill,z-.32],finish)
  face(s*half,sill,z-.32,.095,head-sill,finish)
  face(half*s,sill,z+.035,.092,head-sill,aluminium)
 }
 floor(0,z-.16,half*2+.12,.34,head,finish)
 face(0,head-.06,z-.32,half*2+.12,.11,finish)
 floor(0,z-.06,half*2+.16,.49,sill,aluminium)
 face(0,sill-.06,z+.18,half*2+.16,.07,0xb2a89a)
 for(const y of [sill,head-.06,head-.49])face(0,y,z+.035,2*half,.064,aluminium)
 face(0,sill,z+.04,.061,head-sill,aluminium)
 for(let j=1;j<=11;j++)face(0,sill+j*.18,z-.064,2*half,.022,0x59666c)
 k.lib.lod(48)
 // Gathered curtains leave the centre of the pane clear.
 for(const s of sides)for(let j=0;j<5;j++){
  const x=s*(half+.13-j*.083)
  const a=z+.13+j%2*.072,b=z+.13+(j+1)%2*.072
  Q([x,1.59,a],[x,3.81,a],[x-s*.084,3.81,b],[x-s*.084,1.59,b],j%2?0xb5b2a3:0xe3d9c2,50)
 }
 face(0,3.82,z+.16,2*half+.48,.041,trim)
 k.lib.lod()
}
function study(k,full,shade){
 const {B,face,floor,solid}=k
 B(0,1.38,.31,1.19,.065,.61,ivory,49)
 for(const x of [-.54,.54])face(x,.65,.53,.067,.74,ink)
 B(.38,.67,.27,.33,.7,.49,wood)
 for(let i=0;i<3;i++)face(.38,.72+i*.22,.52,.30,.19,ivory,49)
 solid(0,.31,1.19,.62,1.44)
 // Tucked-in study stool.
 B(-.16,1.05,.65,.39,.07,.36,shade)
 for(const x of [-.32,0])for(const z of [.51,.79]){
  face(x,.65,z,.035,.41,iron)
  k.sub(x,z,pi/2).face(0,.65,0,.035,.41,iron)
 }
 if(!full)return
 floor(-.17,.31,.41,.29,1.454,iron)
 face(-.17,1.45,.17,.42,.267,iron)
 face(-.17,1.47,.177,.394,.236,0xffffff,48,[202,0,512,182])
 for(let j=0;j<5;j++)floor(-.17,.228+j*.03,.352,.021,1.456,aluminium)
 for(let j=0;j<3;j++)B(.33,1.45+.041*j,.32,.31,.04,.205,[shade,chalk,red][j],0,.085*j)
 B(-.49,1.45,.19,.085,.235,.085,0x74a8ba)
}
const red=0xa93627
export function bedroom(k,w,d,id){
 const {lib,sub,Q,face,solid,floor,B}=k,x=w/2
 // Keep a handful of middle rooms ready for move-in. Both wings are occupied.
 const occupied=id%roomStride>=20||(id*17+3)%10>1
 const shade=fabrics[(id*7+Math.floor(id/roomStride))%6]
 for(const s of sides){
  const span=x-.65
  dado(k,s*(x+.65)/2,0,span)
  solid(s*(x+.65)/2,0,span,.09,4)
  face(s*.662,.64,.023,.081,2.53,wood)
  const wall=sub(s*x,0,s*pi/2)
  wall.face(-s*d/2,.64,0,d,rise,ivory)
  wall.face(-s*d/2,.64,.008,d,.11,iron)
  solid(s*x,-d/2,.06,d,4)
 }
 face(0,3.13,0,1.31,1.16,ivory)
 face(0,3.1,.024,1.41,.1,wood)
 sign(k,id,0,3.32,.028,.57,.27)
 Q([-.65,.65,0],[-.86,.65,-1.19],[-.86,3.1,-1.19],[-.65,3.1,0],0xdd9a60,49)
 windowBay(k,w,d,id)
 lib.lod(56)
 // Orange double wardrobe against the wall immediately on the right.
 const closet=sub(x,-.61,pi/2)
 closet.B(0,.65,.31,1.15,2.32,.60,0xc45b21)
 closet.face(0,.68,.62,1.15,2.26,0xffffff,48,[0,0,198,405])
 closet.solid(0,.31,1.15,.63,3)
 floor(0,-d*.47,1.13,.175,4.20,0xfff5df,31)
 for(const s of sides){
  const b=s*(x-.48),z=-d+1.16,c=s===1?shade:fabrics[(id+3)%6]
  solid(b,z,.88,2.04,1.23)
  // Draw only exposed faces. The long outside edge sits against the room wall.
  const aisle=sub(b-s*.45,z,-s*pi/2)
  aisle.face(0,.65,0,2.08,.32,0x925735)
  aisle.face(0,.97,0,2.06,.18,ivory,50)
  face(b,.65,z+1.04,.9,.32,0x925735)
  face(b,.97,z+1.03,.9,.18,ivory,50)
  face(b,.65,z-1.048,.906,.75,0xa87555,49)
  floor(b,z,.9,2.06,1.15,ivory,50)
  B(b,1.15,z-.66,.68,.095,.39,0xfff9e8,50)
  if(occupied){
   floor(b,z+.40,.90,1.24,1.20,c,50)
   aisle.face(-s*.40,1.15,.003,1.24,.05,c,50)
   face(b,1.15,z-.22,.90,.05,c,50)
   floor(b,z-.13,.90,.17,1.205,ivory,50)
   face(b,.88,z+1.044,.902,.322,c,50)
  }
  // Workstations sit against opposite walls at the feet of the beds.
  study(sub(s*x,-d+2.84,s*pi/2),occupied&&(s<0||id%3===1),c)
 }
 if(occupied){
  const rail=sub(x,-d+2.85,pi/2)
  rail.face(0,2.99,.10,1.12,.038,iron)
  for(const s of sides){
   const a=s*.255,col=s>0?shade:0x9e4736
   rail.face(a,2.85,.12,.019,.16,aluminium)
   rail.face(a,2.16,.13,.366,.69,col,50)
   for(const t of sides)rail.face(a+t*.20,2.60,.125,.14,.202,col,50)
   rail.face(a,2.79,.14,.103,.062,ivory)
  }
  const book=sub(-x,-d+2.83,-pi/2)
  book.B(0,2.43,.136,1.13,.052,.27,wood)
  for(let j=0;j<7;j++)book.face(-.43+j*.084,2.49,.204,.076,.22+(id+j)%4*.028,fabrics[(id+j)%6])
 }
 lib.lod()
}

function screen(k,x,y,z,w,cctv=false){
 k.B(x,y,z,w,w*.58,.072,ink)
 k.face(x,y+.036,z+.038,w-.076,w*.58-.072,chalk,48,cctv?[202,188,512,396]:[202,0,512,182])
}
function chairs(k,n){
 const {B,solid}=k
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*.69
  B(x,1.045,0,.64,.07,.52,aluminium)
  B(x,1.11,0,.59,.046,.48,0x624838)
  B(x,1.11,-.244,.64,.61,.064,aluminium)
  B(x,1.14,-.2,.59,.54,.058,0x563e30)
  for(const s of sides)B(x+s*.28,.65,0,.05,.4,.42,iron)
 }
 for(const s of sides)B(s*.345*n,1.3,0,.043,.054,.46,aluminium)
 solid(0,0,n*.69,.6,1.74)
}
function security(k){
 screen(k,-.99,2.31,0,1.76,true)
 screen(k,.97,2.31,0,1.76,true)
 const {B,face,solid,floor}=k
 B(0,.65,1.24,2.37,.82,.76,0x855033)
 B(0,1.47,1.24,2.49,.075,.87,ivory,49)
 face(0,.9,1.627,1.32,.33,chalk,40,[256,160,512,216])
 B(-.53,1.54,1.16,.34,.054,.26,ink)
 B(-.53,1.55,1.17,.06,.28,.067,iron)
 screen(k,-.53,1.71,1.17,.68,true)
 floor(.48,1.27,.39,.32,1.552,chalk)
 floor(.54,1.27,.016,.22,1.56,navy)
 solid(0,1.24,2.5,.85,1.62)
 B(0,1.02,.46,.48,.1,.48,red);B(0,1.07,.24,.48,.58,.08,red)
 B(0,.64,.46,.08,.4,.09,iron)
}
const navy=0x193847
export function entrance(k){
 const {B,face,sub,C,floor,solid,rod,lib}=k
 lib.interior(true)
 floor(0,8,9,4,.64,0xbbbcb9,46,5,2)
 B(0,4.24,8.38,9.18,.31,4.86,creamWhite)
 B(0,4.05,10.74,8.07,.86,.24,0x42322e)
 face(0,4.052,10.87,8.04,.85,chalk,53,[0,0,512,64])
 for(const s of sides){
  C(s*3.54,.13,10.33,.295,4.05,0x776961,18)
  solid(s*3.54,10.33,.59,.59,4.2)
  floor(s*1.62,8.92,.28,.27,4.22,0xfffaef,31)
  B(3.53*s,.64,6.06,1.94,3.6,.17,0x91a641)
  face(3.61*s,.64,6.16,1.12,3.6,ivory,53,[260,66,512,322])
  solid(s*3.04,6.05,2.91,.16,4)
  face(s*2.08,.64,6.08,1.02,3.25,ivory,54)
  for(const x of [1.58,2.59])B(x*s,.64,6.05,.116,3.65,.16,wood)
  for(let i=0;i<=4;i++)B(2.07*s,.68+i*.803,6.05,1.03,.084,.13,wood)
  B(s*4.44,.63,8,.14,3.65,4,creamWhite);solid(s*4.44,8,.14,4,4)
  for(let j=0;j<4;j++){
   const y=.91+j*.238
   rod([3.12*s,y,10.4],[3.12*s,y,12],.042,aluminium)
   rod([3.12*s,y,12],[3.12*s,y-.49,14],.042,aluminium)
  }
  for(const z of [10.53,12,13,14])C(s*3.12,.64-Math.max(0,z-12)*.25,z,.041,1.04,aluminium)
 }
 B(0,3.93,6.05,5.21,.38,.19,wood)
 floor(0,3,5.1,6,.65,0x585451,46,3,4)
 floor(0,5,.36,10,.663,0xffffff,47,1,7)
 floor(0,0,.69,.69,.665,0xf7cb65)
 for(const x of [-1.58,1.58])for(const z of [2.15,4.75])floor(x,z,.235,.23,4.19,0xfffbea,31)
 security(sub(-4.43,3.77,-pi/2))
 const bench=sub(4.01,3.71,pi/2)
 chairs(bench,5)
 bench.face(0,2.16,-.426,1.95,1.08,aluminium)
 bench.face(0,2.54,-.411,1.84,.27,chalk,53,[0,0,512,64])
 lib.interior(false)
 B(0,.08,11,6.6,.56,2,0x8a8580)
 floor(0,11,6.6,2,.644,0xbeaca1,46,3,1)
 for(let i=0;i<5;i++){
  const y=.55-i*.096,z=12.2+.4*i
  B(0,.06,z,6.62,y-.06,.404,0x373135)
  floor(0,z,6.62,.405,y+.002,0xb4a999,46,3,1)
  floor(0,z+.181,6.62,.037,y+.006,ivory)
 }
 k.Q([3.31,.65,10],[11,.15,10],[11,.15,12],[3.31,.65,12],0xc2b8ab)
 for(const z of [10,12]){
  for(let j=0;j<4;j++)rod([3.31,.91+j*.23,z],[11,.41+j*.23,z],.041,aluminium)
  for(let i=0;i<=4;i++)C(3.31+1.922*i,.65-i*.125,z,.038,.99,aluminium)
 }
}
const creamWhite=0xf5f1e5
export function recreation(k){
 // Leave the centre of the upstairs lounge free for through traffic.
 const {sub}=k
 screen(sub(-8.65,-5.56,-pi/2),0,2.12,0,2.42)
 screen(sub(8.65,-9.56,pi/2),0,2.22,0,2.24)
 chairs(sub(5.78,-.77,pi),4)
 const snacks=sub(8.64,-4.09,pi/2)
 snacks.B(0,.65,.55,1.28,2.12,.94,0xa43227)
 snacks.face(0,.67,1.03,1.22,2.06,chalk,40,[0,0,256,512])
 snacks.solid(0,.55,1.28,.94,2.8)
 const board=sub(-2.57,-5.29,.14)
 board.B(0,1.32,0,1.12,.085,1.12,wood)
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
  [...board.P(i*.56,1.409,j*.56),.25+.247*i,(194+126*j)/512])
 for(const i of [1,2])board.lib.tri(corners[0],corners[i],corners[i+1],0xffffff,53,.9)
 for(const s of sides)for(const t of sides)board.B(s*.42,.65,t*.42,.052,.68,.052,iron)
 board.solid(0,0,1.12,1.12,1.44)
 for(let i=0;i<11;i++)board.C(Math.cos(i*2.4)*Math.sqrt(i)*.072,1.41,Math.sin(i*2.4)*Math.sqrt(i)*.072,.026,.012,i?i%2?ivory:ink:red,10)
 board.C(.12,1.41,.33,.037,.016,0xd98b25,12)
 const game=sub(3.09,-4.3,-.16)
 const {B,C,floor,solid}=game
 B(0,1.31,0,1.61,.21,.87,navy)
 floor(0,0,1.58,.85,1.524,0x27845d)
 floor(0,0,.016,.85,1.529,ivory)
 for(const s of sides){
  B(.808*s,1.42,0,.051,.32,.91,oak)
  B(0,1.42,.432*s,1.64,.32,.055,oak)
  for(const t of sides)B(.65*s,.65,.31*t,.096,.71,.096,ink)
 }
 for(let j=0;j<8;j++){
  const x=(j-3.5)*.195,s=[1,1,-1,1,-1,1,-1,-1][j]
  B(x,1.64,0,.021,.021,1.26,aluminium)
  B(x,1.627,s*.614,.051,.048,.19,ink)
  const count=[1,2,3,5,5,3,2,1][j]
  for(let m=0;m<count;m++){
   const z=(m-(count-1)/2)*.74/count
   B(x,1.548,z,.067,.146,.067,s===1?red:0x1857b3)
   C(x,1.695,z,.029,.042,ivory,6)
  }
 }
 C(.09,1.526,.084,.029,.042,ivory,8)
 solid(0,0,1.64,1.34,1.8)
}
