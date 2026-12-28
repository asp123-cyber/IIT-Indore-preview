// Reusable 5-room-set ("flat") cluster hostel builder (G..5 for APJ; ready for CVR, HJB, DAH).
// Leaves VSB (BH07, index 24) untouched. All coordinates are in h.site space unless noted.
import {frame,residenceAt} from './layout.js'
import {kit,iron,oak,aluminium,chalk,slate} from './fittings.js'
import {balcony} from './halls.js'

const pair=[-1,1],pi=Math.PI
const ivory=0xf6f2e8,cream=0xf2ede1,dadoCol=0xdfd9ca,trim=0x54443b
const white=0xfafaf9,steel=0x384955,teal=0x266265,porcelain=0xf9f9f5
const sofaBase=0x283e54,sofaCush=0x537a94,rugCol=0x8c5a44,red=0xa82a2d
const fabrics=[0x3d7583,0x5475a0,0xad593d,0x526e64,0xd19b4c,0x655b79]
const almirahCol=[0x456072,0x8a5b3c,0x49655c,0x60546b,0x9d5338]

// Enable hostels incrementally after approval. Start with APJ (index 27).
export const suiteIds=new Set([27])
export const isSuite=id=>suiteIds.has(id)
export const suiteFloors=h=>h?.index===27?6:5
export const suiteY=n=>n<=0?.64:4.25+(n-1)*3.26
export const suiteRise=n=>n<=0?3.61:3.26
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

function heightAt(f){
 if(f<=0)return .64
 if(f<1)return .64+3.61*f
 return 4.25+3.26*(f-1)
}
function levelAt(y){
 if(y<4.25)return (y-.64)/3.61
 return 1+(y-4.25)/3.26
}

// Local coordinates inside h.site (D = 26):
// Front common room: x [-8.9, 8.9], z [14, 26]
// Front gallery:     x [-20, 20],   z [13.8, 16.6]
// Lift bays (L1-L4): x [±8.95..±13.25], z [16.6..19.0], doors at z=16.6 facing -z
// Front stairs S1/2: x centred ±16.6 (width 4.0), z=16.6 going +z to 22.2
// Spine corridors:   x [±20.0, ±22.4], z [-22.4, 22.4]
// Rear corridor:     x [-20, 20], z [-21.2, -17.4] (open under x [-4.6, 4.6] on ground floor)
// Rear stairs S3/4:  x centred ±7.6 (width 4.0), z=-17.4 going +z to -11.8
// 6 five-room sets per floor: s in [-1, 1], wing z0 in [19, 0, -19], entering at x = s*22.4 outward to s*34.0
export const suiteLifts=[
 [-10.05,16.6,pi],[-12.20,16.6,pi],
 [10.05,16.6,pi],[12.20,16.6,pi]
]
// [cx, doorZ, angle] where local +u goes away from the corridor into the stairwell.
export const suiteStairs=[
 [-16.6,16.6,0],[16.6,16.6,0],
 [-7.6,-17.4,0],[7.6,-17.4,0]
]
const stairStart=.4,stairRun=3.6,stairTurn=4.0,stairBack=5.6,stairHalf=2.0
// Wing unit entries: [slot 1..6, side -1/+1, zCentre, label]
export const suiteUnits=[
 [1,-1,19,'Front-L'],[2,-1,0,'Mid-L'],[3,-1,-19,'Rear-L'],
 [4,1,19,'Front-R'],[5,1,0,'Mid-R'],[6,1,-19,'Rear-R']
]
export const unitDepth=11.6,unitHalfW=6.0

function partition(k,x,z,w,h,y0,col=ivory,withDado=true){
 k.face(x,y0,z,w,h,col)
 if(withDado){
  k.face(x,y0,z+.007,w,Math.min(1.05,h),dadoCol,51)
  k.face(x,y0+Math.min(1.05,h),z+.011,w,.03,trim)
  k.face(x,y0,z+.012,w,.09,iron)
 }
}
function doubleWall(k,x,z,w,h,y0,thick=.08,withDado=true){
 const f=k.sub(x,z,0)
 partition(f,0,thick/2,w,h,y0,ivory,withDado)
 partition(f.sub(0,-thick/2,pi),0,0,w,h,y0,ivory,withDado)
 f.solid(0,0,w,thick,y0+h)
}
function wallWithDoor(k,x,z,w,doorCenter,doorW,h,y0,doorH=2.25,thick=.08){
 const f=k.sub(x,z,0),lo=-w/2,hi=w/2,dl=doorCenter-doorW/2,dr=doorCenter+doorW/2
 if(dl-lo>.04)doubleWall(f,(lo+dl)/2,0,dl-lo,h,y0,thick)
 if(hi-dr>.04)doubleWall(f,(dr+hi)/2,0,hi-dr,h,y0,thick)
 if(h>doorH){
  const top=f.sub(doorCenter,0,0)
  top.face(0,y0+doorH,thick/2,doorW,h-doorH,ivory)
  top.sub(0,-thick/2,pi).face(0,y0+doorH,0,doorW,h-doorH,ivory)
  top.B(0,y0+doorH-.04,0,doorW+.08,.07,thick+.05,oak)
 }
 for(const s of pair)f.B(doorCenter+s*(doorW/2+.02),y0,0,.05,doorH,thick+.04,oak)
}
function glazedOpening(k,w,h,y0,sill,head,winW,bars=true,glassKind=54){
 // Real opening cut through wall at local z=0, outward normal +z.
 const half=Math.min(winW/2,w/2-.06)
 k.solid(0,0,w,.12,y0+h)
 partition(k,0,0,w,sill-y0,y0,ivory,false)
 k.face(0,head,0,w,y0+h-head,ivory)
 for(const s of pair){
  const sw=w/2-half
  if(sw>.04)k.face(s*(w/2+half)/2,sill,0,sw,head-sill,ivory)
  k.face(s*half,sill,.02,.05,head-sill,aluminium)
 }
 // Outward and inward translucent glazing with mullions
 k.face(0,sill,.015,half*2,head-sill,0xd6eef8,glassKind)
 k.sub(0,-.015,pi).face(0,sill,0,half*2,head-sill,0xd6eef8,glassKind)
 k.floor(0,0,half*2+.08,.24,sill,aluminium)
 k.face(0,sill-.04,.04,half*2+.08,.055,slate)
 k.face(0,head-.05,.03,half*2+.06,.055,aluminium)
 const panes=Math.max(2,Math.round(half*2/1.05))
 for(let i=1;i<panes;i++){
  const u=-half+i*(half*2/panes)
  k.face(u,sill,.032,.04,head-sill,aluminium)
 }
 if(bars){
  const rows=Math.max(3,Math.round((head-sill)/.34))
  for(let j=1;j<rows;j++)k.face(0,sill+j*(head-sill)/rows,.04,half*2,.018,steel)
 }
}
function safetyRail(k,w,y0,h){
 // Courtyard-facing open corridor wall: low dado + handrail + thin grille bars.
 k.solid(0,0,w,.12,y0+h)
 k.face(0,y0,.02,w,.96,ivory)
 k.sub(0,-.02,pi).face(0,y0,0,w,.96,dadoCol,51)
 k.floor(0,0,w,.22,y0+.96,slate)
 k.B(0,y0+1.06,0,w,.05,.06,aluminium)
 k.face(0,y0+h-.26,.02,w,.26,ivory)
 const n=Math.max(3,Math.round(w/.28))
 for(let i=0;i<=n;i++){
  const x=w*(i/n-.5)
  k.face(x,y0+.96,.02,.028,h-1.22,steel)
 }
}
function lightStrip(k,x,z,w,d,y){k.floor(x,z,w,d,y-.03,0xfff7e2,31)}
function ceilingAndSlab(k,x,z,w,d,y0,h,topRoof=false){
 k.floor(x,z,w,d,y0,0xf0ece3,46,w/2,d/2)
 k.floor(x,z,w,d,y0+h-.01,ivory)
 if(topRoof)k.B(x,y0+h,z,w+.12,.38,d+.12,white)
}

// One complete 5-room set ("flat"):
// Local u: [-6, +6] (left to right looking inward from entry door)
// Local v: [0, -11.6] (entry door off corridor at v=0, big window on outer facade at v=-11.6)
function furnitureBedroom(k,y0,id,w,d,mirrorX){
 const {sub,B,floor,solid,lib}=k
 lib.lod(56)
 const shade=fabrics[id%fabrics.length]
 // Single bed tucked along outer/side corner leaving clear doorway & study aisle
 const bx=mirrorX?w/2-.56:-w/2+.56,bz=-d+1.16
 B(bx,y0+.01,bz,.94,.34,2.02,0x8f5634)
 B(bx,y0+.35,bz,.90,.16,1.98,ivory,50)
 B(bx,y0+.51,bz-.68,.64,.09,.36,0xfff9e8,50)
 B(bx,y0+.51,bz+.34,.91,.06,1.26,shade,50)
 solid(bx,bz,.96,2.04,y0+.9)
 // Study desk + tucked stool against the front partition wall (v=0), clear of both doorway and bed
 const desk=sub(mirrorX?.38:-.38,-.34,pi)
 desk.B(0,y0+.72,0,1.12,.06,.56,ivory,49)
 for(const s of pair)desk.B(s*.49,y0,0,.06,.72,.52,iron)
 desk.B(.34,y0+.02,0,.32,.68,.46,0x8d5736)
 desk.B(-.16,y0+.42,.38,.36,.06,.34,shade)
 for(const s of pair)desk.B(-.16+s*.14,y0,.38,.04,.42,.3,iron)
 desk.solid(0,.04,1.12,.76,y0+.9)
 // Compact wall shelf above desk
 desk.B(0,y0+1.52,-.14,.92,.045,.22,oak)
 // Desk lamp / books
 desk.B(.3,y0+.78,-.05,.24,.04,.16,red)
 desk.B(.28,y0+.82,-.05,.2,.04,.14,chalk)
 floor(0,-d*.5,.9,.16,y0+2.94,0xfff6e0,31)
 lib.lod()
}
function kitchenBlock(k,y0){
 const {B,C,solid,floor,lib}=k
 // Small pantry counter on left immediately inside the entrance (u: -2.15..-0.82, v: -0.78..-0.05)
 B(-1.48,y0,-.41,1.32,.84,.72,0xdad4c7)
 B(-1.48,y0+.84,-.41,1.36,.05,.76,0x495358)
 // Steel sink & tap
 floor(-1.82,-.41,.42,.36,y0+.895,aluminium)
 floor(-1.82,-.41,.34,.28,y0+.90,0x647a82)
 B(-1.82,y0+.89,-.2,.04,.22,.04,aluminium)
 // Two-burner induction plate
 floor(-1.18,-.42,.46,.34,y0+.895,0x1d2329)
 for(const s of pair)C(-1.18+s*.11,y0+.90,-.42,.08,.012,0x3c434a,8)
 solid(-1.48,-.41,1.36,.76,y0+1.1)
 // Upper wall cabinet / shelf above counter
 lib.lod(56)
 B(-1.48,y0+1.68,-.22,1.32,.56,.34,0xede7db)
 B(-1.48,y0+1.68,-.40,1.28,.50,.03,0x8c5938)
 B(-1.48,y0+1.68,-.42,.025,.48,.02,iron)
 for(const s of pair)B(-1.48+s*.09,y0+1.84,-.425,.03,.12,.02,aluminium)
 // Compact 47L mini-fridge tucked beside the counter against the left wall (u: -2.15..-1.62, v: -1.36..-0.82)
 B(-1.88,y0,-1.10,.52,.82,.52,0xbfc8cc)
 B(-1.61,y0+.06,-1.10,.03,.72,.48,0xd7e0e3)
 B(-1.60,y0+.58,-.94,.04,.16,.03,iron)
 solid(-1.88,-1.10,.54,.54,y0+.95)
 lib.lod()
}
function almirahRoom(k,y0){
 const {B,solid,lib}=k
 // u: [-6.0, -2.2], v: [-3.6, 0.0] — 5 full-sized steel/wood almirahs for all 5 residents!
 lib.lod(56)
 // 3 along outer-side wall (u = -5.6, facing +u)
 for(let i=0;i<3;i++){
  const v=-.68-i*1.12,col=almirahCol[i]
  const a=k.sub(-5.6,v,-pi/2)
  a.B(0,y0,0,.92,1.98,.58,col)
  a.face(0,y0+.06,.295,.88,1.88,col,0)
  a.face(0,y0+.06,.30,.02,1.88,iron)
  for(const s of pair)a.face(s*.08,y0+1.02,.305,.03,.16,aluminium)
  a.solid(0,0,.94,.62,y0+2.1)
 }
 // 2 along corridor wall (v = -0.38, facing -v)
 for(let i=0;i<2;i++){
  const u=-3.12-i*1.12,col=almirahCol[3+i]
  const a=k.sub(u,-.38,pi)
  a.B(0,y0,0,.92,1.98,.58,col)
  a.face(0,y0+.06,.295,.88,1.88,col,0)
  a.face(0,y0+.06,.30,.02,1.88,iron)
  for(const s of pair)a.face(s*.08,y0+1.02,.305,.03,.16,aluminium)
  a.solid(0,0,.94,.62,y0+2.1)
 }
 // Small wooden changing/bag bench against back partition
 B(-3.9,y0,-3.28,1.5,.44,.42,oak)
 solid(-3.9,-3.28,1.5,.44,y0+.55)
 lib.lod()
 lightStrip(k,-4.1,-1.8,1.1,.18,y0+2.95)
}
function washroomPair(k,y0){
 const {floor,sub,lib}=k
 // u: [+2.2, +6.0], v: [-3.6, 0.0], divided at v=-1.8
 // W1 (WC + basin): v [-1.8, 0.0]   W2 (Shower + basin): v [-3.6, -1.8]
 lib.lod(42)
 floor(4.1,-1.8,3.72,3.52,y0+.015,0xb8cbcb,46,4,4)
 // Partition between W1 and W2
 doubleWall(k,4.1,-1.8,3.72,2.78,y0,.06,false)
 // W1: ceramic WC + cistern at far end (u=5.55, facing -u), basin near u=3.8 on v=-1.56
 {
  const wc=sub(5.55,-.9,pi/2)
  wc.B(0,y0+.46,-.20,.46,.42,.22,porcelain)
  wc.B(0,y0,.05,.32,.36,.44,porcelain)
  wc.C(0,y0+.36,.12,.22,.08,porcelain,8)
  wc.solid(0,.02,.46,.62,y0+.95)
  const sink=sub(3.8,-1.56,0)
  sink.B(0,y0+.72,0,.52,.14,.38,porcelain)
  sink.B(0,y0+.86,-.13,.04,.22,.04,aluminium)
  sink.face(0,y0+1.16,-.18,.52,.62,0x9fb9c5)
  sink.solid(0,0,.54,.40,y0+1.0)
 }
 // W2: shower head + drain at far end (u=5.78, facing -u), basin at u=3.8 on v=-2.04
 {
  const sh=sub(5.78,-2.7,pi/2)
  sh.face(0,y0+.6,0,.04,1.55,aluminium)
  sh.B(0,y0+2.14,.16,.22,.05,.22,aluminium)
  sh.floor(0,.35,.18,.18,y0+.02,steel)
  const sink=sub(3.8,-2.04,pi)
  sink.B(0,y0+.72,0,.52,.14,.38,porcelain)
  sink.B(0,y0+.86,-.13,.04,.22,.04,aluminium)
  sink.face(0,y0+1.16,-.18,.52,.62,0x9fb9c5)
  sink.solid(0,0,.54,.40,y0+1.0)
 }
 lightStrip(k,4.1,-.9,.8,.16,y0+2.93)
 lightStrip(k,4.1,-2.7,.8,.16,y0+2.93)
 lib.lod()
}
function sofaUnit(k,y0,w=1.9){
 const {B,solid}=k
 B(0,y0+.04,0,w,.24,.76,sofaBase)
 B(0,y0+.28,.06,w-.28,.16,.58,sofaCush)
 B(0,y0+.42,-.25,w-.28,.46,.20,0x3d617a)
 for(const s of pair)B(s*(w/2-.08),y0+.28,0,.16,.38,.76,0x2f516c)
 solid(0,0,w,.76,y0+.95)
}
function buildUnit(k,y0,h,n,slot,lastFloor){
 const {sub,B,floor,solid,lib}=k
 // Floor slab and ceiling for the entire 12 x 11.6 m set
 ceilingAndSlab(k,0,-unitDepth/2,12,unitDepth,y0,h,lastFloor)
 // Entry wall at v=0 (spine corridor boundary) — 1.5m open entry door at u=0
 wallWithDoor(k,0,0,12,0,1.5,h,y0,2.30,.1)
 // Subtle brass-trimmed unit plaque above entry door on the corridor side
 k.B(0,y0+2.47,.058,.72,.20,.03,oak)
 k.face(0,y0+2.50,.076,.62,.14,ivory)
 // Left wing u=-2.2 (rot=+pi/2 => local a = v): Almirah door (-2.55), Bed 1 (-5.0), Bed 2 (-9.8)
 const lw=sub(-2.2,0,pi/2)
 wallWithDoor(lw,-1.8,0,3.6,-.75,1.05,h,y0)
 wallWithDoor(lw,-5.6,0,4.0,.6,1.05,h,y0)
 wallWithDoor(lw,-9.6,0,4.0,-.2,1.05,h,y0)
 // Right wing u=+2.2 (rot=-pi/2 => local a = -v): W1 (-0.9), W2 (-2.7), Bed 3 (-5.0), Bed 4 (-9.8)
 const rw=sub(2.2,0,-pi/2)
 wallWithDoor(rw,.9,0,1.8,0,.86,h,y0)
 wallWithDoor(rw,2.7,0,1.8,0,.86,h,y0)
 wallWithDoor(rw,5.6,0,4.0,-.6,1.05,h,y0)
 wallWithDoor(rw,9.6,0,4.0,.2,1.05,h,y0)
 // Cross partitions splitting rooms along v = -3.6 and v = -7.6
 for(const s of pair){
  doubleWall(k,s*4.1,-3.6,3.8,h,y0,.07)
  doubleWall(k,s*4.1,-7.6,3.8,h,y0,.07)
 }
 // Exterior side walls at u = ±6.0 (Bedroom 1 & 3 get exterior windows; Almirah & Washrooms solid)
 for(const s of pair){
  const side=sub(s*6,0,s*pi/2)
  side.solid(-s*5.8,0,11.6,.14,y0+h)
  // For s=+1 (rot=+pi/2), local a = v; for s=-1 (rot=-pi/2), local a = -v
  const v0=s>0?-1.8:1.8
  side.face(v0,y0,0,3.6,h,white)
  side.sub(v0,0,pi).face(0,y0,0,3.6,h,ivory)
  const v1=s>0?-5.6:5.6
  glazedOpening(side.sub(v1,0,0),4.0,h,y0,y0+.90,y0+2.36,1.8)
  const v2=s>0?-9.6:9.6
  side.face(v2,y0,0,4.0,h,white)
  side.sub(v2,0,pi).face(0,y0,0,4.0,h,ivory)
 }
 // Outer facade wall at v = -11.6: HUGE living-room window (3.6m wide!) + 2 bedroom windows
 const front=sub(0,-unitDepth,pi)
 glazedOpening(front,4.4,h,y0,y0+.48,y0+2.58,3.6,true,54)
 for(const s of pair){
  glazedOpening(front.sub(s*4.1,0,0),3.8,h,y0,y0+.90,y0+2.36,1.9,true,54)
 }
 // Projecting open-backed red-trim balcony outside the big common window (matches APJ exterior style)
 if(n>0)balcony(sub(0,-unitDepth-.04,pi),y0,4.0,true)
 // Central common area furnishings: rug, 2 facing sofas (clear of all 4 bedroom doors), slim coffee table (clear side aisles!)
 floor(0,-7.4,3.4,3.0,y0+.016,rugCol,50)
 sofaUnit(sub(-1.78,-7.4,-pi/2),y0,1.9)
 sofaUnit(sub(1.78,-7.4,pi/2),y0,1.9)
 lib.lod(56)
 B(0,y0+.40,-7.4,.52,.065,1.24,oak)
 for(const s of pair)for(const t of pair)B(s*.21,y0,-7.4+t*.52,.05,.40,.05,iron)
 solid(0,-7.4,.52,1.24,y0+.55)
 lib.lod()
 lightStrip(k,0,-2.6,.24,1.3,y0+h-.01)
 lightStrip(k,0,-6.8,.24,1.6,y0+h-.01)
 lightStrip(k,0,-10.0,.24,1.3,y0+h-.01)
 // Small kitchen + Almirah storage room + 2 washrooms
 kitchenBlock(k,y0)
 almirahRoom(k,y0)
 washroomPair(k,y0)
 // 4 single-occupancy bedrooms (2 left, 2 right)
 const idBase=n*24+slot*4
 furnitureBedroom(sub(-4.1,-3.6,0),y0,idBase,3.8,4.0,false)
 furnitureBedroom(sub(-4.1,-7.6,0),y0,idBase+1,3.8,4.0,false)
 furnitureBedroom(sub(4.1,-3.6,0),y0,idBase+2,3.8,4.0,true)
 furnitureBedroom(sub(4.1,-7.6,0),y0,idBase+3,3.8,4.0,true)
}

function liftShaft(k,y0,h,id){
 const depth=2.3,w=2.12
 k.B(0,y0,-depth/2,w,h,depth,cream)
 k.solid(0,-depth/2,w,depth,y0+h)
 k.face(0,y0,.012,1.68,2.32,iron)
 k.face(0,y0,.022,1.44,2.20,white,52)
 k.face(.89,y0+.98,.026,.13,.34,iron)
 k.face(.89,y0+1.16,.03,.065,.07,0xffbc45,31)
 k.face(0,y0+2.42,.02,.76,.14,iron)
 k.face(0,y0+2.45,.028,.38,.08,0xffca63,31)
}

// Compact dog-leg staircase fitting inside 4.0m wide x 5.6m deep bay.
function stairwell(k,n,floors,y0,rise){
 const {sub,B,Q,floor,rod,solid}=k,half=stairHalf,width=half-.04
 // Side & back enclosure walls
 for(const s of pair){
  const side=sub(s*half,stairBack/2,-s*pi/2)
  side.face(0,y0,0,stairBack,rise,ivory)
  side.sub(0,0,pi).face(0,y0,0,stairBack,rise,ivory)
  solid(s*half,stairBack/2,.08,stairBack,y0+rise)
 }
 const rear=sub(0,stairBack,pi)
 rear.face(0,y0,0,half*2,rise,ivory)
 rear.sub(0,0,pi).face(0,y0,0,half*2,rise,white)
 solid(0,stairBack,half*2,.1,y0+rise)
 if(n===0)floor(0,stairBack/2,half*2,stairBack,y0,0x858077)
 if(n===floors-1){
  // Guard the open ascending flight drop at the top floor while leaving the descending flight open.
  B(-half/2,y0,stairStart,half-.08,1.02,.07,iron)
  B(-half/2,y0+1.02,stairStart,half-.04,.06,.11,aluminium)
  solid(-half/2,stairStart,half,.12,y0+1.2)
  lightStrip(k,0,2.8,1.1,.2,y0+3.05)
  return
 }
 const mid=y0+rise/2,steps=10,tread=stairRun/steps,step=rise/(steps*2)
 // Half-landing slab with underside soffit
 floor(0,(stairTurn+stairBack)/2,half*2,stairBack-stairTurn,mid,0xded8cb,46,2,1)
 floor(0,(stairTurn+stairBack)/2,half*2,stairBack-stairTurn,mid-.14,ivory)
 // Divider wall/rail between the two flights
 B(0,y0,stairStart+stairRun/2,.10,rise*.65,stairRun,cream)
 solid(0,stairStart+stairRun/2,.24,stairRun,y0+rise)
 for(const s of pair){
  const startH=s<0?y0:y0+rise,x=s*(half+.02)/2
  for(let i=0;i<steps;i++){
   const z=stairStart+tread*i,yh=startH+(s<0?(i+1):-i-1)*step
   const topY=s<0?yh:yh+step
   floor(x,z+tread/2,width,tread+.005,yh,0xd7d0c2,46,.3,1)
   sub(x,z,pi).face(0,Math.min(yh,topY),0,width,step,0x767068)
  }
  // Smooth diagonal aluminium handrails on inner and outer sides
  rod([s*.09,startH+.95,stairStart],[s*.09,mid+.95,stairTurn],.048,aluminium)
  rod([s*(half-.09),startH+.95,stairStart],[s*(half-.09),mid+.95,stairTurn],.044,aluminium)
  // Underside slope keeps lower floors clean
  Q([x-width/2,startH-.14,stairStart],[x+width/2,startH-.14,stairStart],[x+width/2,mid-.14,stairTurn],[x-width/2,mid-.14,stairTurn],ivory)
 }
 lightStrip(k,0,stairTurn+.7,1.2,.2,mid+2.6)
}

function upperLounge(k,y0,h,n,lastFloor){
 const {B,sub,floor,solid,lib}=k
 // Common room stacked directly above ground floor lounge (x: [-8.9, +8.9], z: [14.0, 26.0])
 // Local coords: u in [-8.9, +8.9], v in [-12, 0] (0 is front z=26, -12 is courtyard z=14)
 ceilingAndSlab(k,0,-6,17.8,12,y0,h,lastFloor)
 // Front wall (z=26, local v=0): central bay offset clear of kalam's back face (-0.55), big windows flanking both sides!
 const fz=-.62
 for(const s of pair){
  glazedOpening(sub(s*6.55,fz,0),4.6,h,y0,y0+.85,y0+2.42,3.4,true,54)
 }
 // Close center section behind kalam's projecting facade bay (face inward toward -v to avoid z-fighting)
 partition(k.sub(0,fz,pi),0,0,8.6,h,y0,ivory,true)
 // Courtyard wall (z=14, local v=-12): bright full-width courtyard view with safety grille windows
 const back=sub(0,-12,pi)
 for(const s of pair){
  glazedOpening(back.sub(s*5.3,0,0),7.2,h,y0,y0+.72,y0+2.48,5.8,true,54)
 }
 glazedOpening(back,3.4,h,y0,y0+.72,y0+2.48,2.6,false,54)
 // Side walls (x = ±8.9): OPEN 2.6m wide archway at v = [-12.0..-9.4] into the gallery corridors!
 for(const s of pair){
  const side=sub(s*8.86,0,s*pi/2)
  const wLen=9.4,mid=s>0?-4.7:4.7
  partition(side,mid,.04,wLen,h,y0,ivory,true)
  side.sub(mid,-.04,pi).face(0,y0,0,wLen,h,ivory)
  side.solid(mid,0,wLen,.12,y0+h)
 }
 // Furniture mirroring the ground-floor common room vibe: sofas, discussion table, TV, water cooler, bookshelf
 lib.lod(56)
 sofaUnit(sub(-5.85,-1.55,pi),y0,2.5)
 sofaUnit(sub(-7.95,-3.65,-pi/2),y0,2.2)
 B(-5.8,y0+.38,-3.7,1.55,.07,.86,oak)
 for(const s of pair)B(-5.8+s*.6,y0,-3.7,.08,.38,.66,iron)
 solid(-5.8,-3.7,1.55,.86,y0+.55)
 // Discussion / study table + benches on right side
 B(5.6,y0+.72,-3.8,2.4,.07,1.1,oak)
 for(const s of pair)for(const t of pair)B(5.6+s*1.0,y0,-3.8+t*.42,.08,.72,.08,iron)
 solid(5.6,-3.8,2.4,1.1,y0+.85)
 for(const t of pair)B(5.6,y0+.44,-3.8+t*.86,2.1,.06,.34,0x49667e)
 // Wall-mounted TV on front centre wall (clear of fz=-0.62)
 B(0,y0+1.52,-.71,2.1,1.18,.07,iron)
 k.sub(0,-.755,pi).face(0,y0+1.56,0,1.98,1.08,chalk,48,[202,0,512,182])
 // Table tennis table positioned cleanly along courtyard window side (leaving z=-12..-9.4 walkway clear!)
 const tt=sub(-4.6,-7.6,.08)
 tt.B(0,y0+.73,0,2.6,.055,1.45,0x176164)
 tt.floor(0,0,2.6,.02,y0+.79,chalk)
 tt.B(0,y0+.79,0,.025,.14,1.65,iron)
 for(const i of pair)for(const j of pair)tt.B(i*.95,y0,j*.55,.06,.73,.06,iron)
 tt.solid(0,0,2.6,1.46,y0+1.0)
 // Water cooler + vending cabinet on right side wall
 const side=sub(8.75,-5.8,pi/2)
 side.B(.2,y0,.42,1.1,1.95,.78,0x195689)
 side.face(.2,y0+.06,.82,1.04,1.86,chalk,40,[0,0,256,512])
 side.B(1.6,y0,.4,.8,1.35,.68,aluminium)
 side.face(1.6,y0+.66,.75,.66,.54,0x1b4f84)
 side.solid(.7,.42,2.4,.8,y0+2.0)
 lib.lod()
 for(const x of [-5,0,5])lightStrip(k,x,-4.5,2.2,.24,y0+h-.01)
 for(const x of [-5,5])lightStrip(k,x,-9.6,2.2,.24,y0+h-.01)
}

export function buildSuite(lib,h){
 const K=kit(lib,h.site),{B,sub,floor,solid}=K,D=h.front,floors=suiteFloors(h)
 const roofH=suiteY(floors-1)+suiteRise(floors-1)
 // Courtyard paving matches original APJ exterior
 floor(0,0,47,2*D-8,.125,0xebe6dc,4)
 // Ground-floor entry apron and roof cap
 lib.interior(true)
 for(let n=0;n<floors;n++){
  const y0=suiteY(n),rise=suiteRise(n),last=n===floors-1
  lib.storey(n,0)
  // Front gallery corridors linking common room (x=±8.9) to spine corridors (x=±20.0)
  for(const s of pair){
   const gx=s*14.45
   ceilingAndSlab(K,gx,15.2,11.1,2.8,y0,rise,last)
   // Courtyard-facing safety rail along z=13.8
   safetyRail(sub(gx,13.8,pi),11.1,y0,rise)
   // Pier walls between lifts (|x| 8.95..13.25) and front stairs (|x| 14.6..18.6)
   doubleWall(K,s*13.92,19.4,1.36,rise,y0,.12,false)
   doubleWall(K,s*19.3,19.4,1.40,rise,y0,.12,false)
   // Seal rear side of the lift block (z=19..22.5) with matching exterior facade trim
   K.B(s*11.1,y0,20.75,4.3,rise,3.5,white)
   K.face(s*11.1,y0,22.52,4.3,rise,white,19,[0,0,200,128])
   K.B(s*11.1,y0,22.54,4.3,.16,.14,dadoCol)
   K.B(s*16.6,y0,22.24,4.1,.16,.14,dadoCol)
   solid(s*11.1,20.75,4.3,3.5,y0+rise)
   // Gallery ceiling lights
   for(const lx of [10.8,14.2,17.8])lightStrip(K,s*lx,15.2,1.6,.2,y0+rise-.01)
   // Left/right spine corridors (x: ±20.0..±22.4, z: -22.4..+22.4)
   ceilingAndSlab(K,s*21.2,0,2.4,44.8,y0,rise,last)
   // Inner spine courtyard rails (leave openings at front gallery 13.8..16.6 & rear gallery -21.2..-17.4)
   const inner=sub(s*20.0,0,-s*pi/2)
   for(const [z0,z1] of [[-17.4,13.8],[16.6,22.4]]){
    const len=z1-z0,mid=(z0+z1)/2
    safetyRail(inner.sub(-s*mid,0,0),len,y0,rise)
   }
   safetyRail(inner.sub(s*21.8,0,0),1.2,y0,rise)
   // Solid outer spine walls between the three 5-room unit wings (z in [-13..-6] and [6..13])
   const outer=sub(s*22.4,0,s*pi/2)
   for(const [z0,z1] of [[-13,-6],[6,13]]){
    const len=z1-z0,mid=(z0+z1)/2
    const w=outer.sub(s*mid,0,0)
    w.face(0,y0,0,len,rise,white)
    w.sub(0,0,pi).face(0,y0,0,len,rise,ivory)
    solid(s*22.4,mid,.14,len,y0+rise)
   }
   // Closed ends of spine corridors (z=±22.4) with courtyard window
   for(const e of pair){
    glazedOpening(sub(s*21.2,e*22.4,e>0?0:pi),2.4,rise,y0,y0+.95,y0+2.35,1.5,true,54)
   }
   for(const lz of [-18,-10,-2,6,14,20])lightStrip(K,s*21.2,lz,.2,1.6,y0+rise-.01)
  }
  // Rear connecting bridge corridor: floors 1..5 span straight across x [-20..20]; ground leaves x [-4.6..4.6] open exit!
  if(n>0){
   ceilingAndSlab(K,0,-19.3,40.0,3.8,y0,rise,last)
   // Courtyard side rails on rear bridge (leave stair openings at |x| [5.6..9.6])
   for(const [x0,x1] of [[-20,-9.6],[-5.6,5.6],[9.6,20]]){
    safetyRail(sub((x0+x1)/2,-17.4,0),x1-x0,y0,rise)
   }
   // Outer rear wall of bridge
   for(const x0 of [-15,-5,5,15]){
    glazedOpening(sub(x0,-21.2,pi),10,rise,y0,y0+.95,y0+2.35,3.2,true,54)
   }
   for(const lx of [-15,-10,0,10,15])lightStrip(K,lx,-19.3,1.8,.2,y0+rise-.01)
  }else{
   for(const s of pair){
    ceilingAndSlab(K,s*12.3,-19.3,15.4,3.8,y0,rise,false)
    safetyRail(sub(s*14.8,-17.4,0),10.4,y0,rise)
    safetyRail(sub(s*5.1,-17.4,0),1.0,y0,rise)
    glazedOpening(sub(s*12.3,-21.2,pi),15.4,rise,y0,y0+.95,y0+2.35,3.8,true,54)
   }
   // Overhead soffit beam bridging above ground rear exit
   K.B(0,3.95,-19.3,9.2,.30,3.8,white)
  }
  // Upper-floor common rooms (n=1..5; ground n=0 uses existing loungeInterior via commonRoom())
  if(n>0)upperLounge(sub(0,D,0),y0,rise,n,last)
  // 4 Lift shafts (L1-L2 left, L3-L4 right)
  suiteLifts.forEach(([x,z,a],i)=>liftShaft(sub(x,z,a),y0,rise,i))
  // 4 Dog-leg staircases (S1-S2 front, S3-S4 rear)
  for(const [x,z,a] of suiteStairs)stairwell(sub(x,z,a),n,floors,y0,rise)
  // 6 Complete 5-room sets on this floor!
  for(const [slot,s,z0] of suiteUnits){
   const uFrame=sub(s*22.4,z0,s>0?pi/2:-pi/2)
   buildUnit(uFrame,y0,rise,n,slot,last)
  }
 }
 lib.storey();lib.interior(false);lib.lod()
 // Subtle parapet trim, stairwell caps, and rooftop tank/service blocks matching the original cluster skyline
 for(const [x,z] of suiteStairs){
  B(x,roofH,z+stairBack/2,stairHalf*2+.3,.42,stairBack+.3,white)
 }
 for(const s of pair){
  B(s*21.2,roofH+.38,0,2.8,.42,45.2,white)
  for(const z0 of [19,0,-19]){
   B(s*28.2,roofH+.38,z0,12.1,.45,12.4,white)
   B(s*28,roofH+.65,z0-2.5,3.6,1.65,3.6,0xd0ccc2)
  }
 }
}

// Navigation helpers (called by scene.js & check.mjs)
export function suiteFloor(x,z,n){
 if(Math.abs(x)<=8.9&&z>=14&&z<=26)return true
 if(Math.abs(x)>=8.9&&Math.abs(x)<=20&&z>=13.8&&z<=16.6)return true
 if(Math.abs(x)>=20&&Math.abs(x)<=22.4&&Math.abs(z)<=22.4)return true
 if(Math.abs(z)>=17.4&&Math.abs(z)<=21.2&&(n>0?Math.abs(x)<=20:Math.abs(x)>=4.6&&Math.abs(x)<=20))return true
 for(const [,s,z0] of suiteUnits){
  if(s>0?x>=22.4&&x<=34.0:x<=-22.4&&x>=-34.0){
   if(Math.abs(z-z0)<=unitHalfW)return true
  }
 }
 return false
}
export function suiteStairHeight(x,z,old,h=residenceAt(27)){
 const top=suiteY(suiteFloors(h)-1)
 for(const [a,b] of suiteStairs){
  const u=z-b,v=x-a
  if(u<stairStart||u>stairBack+.35||Math.abs(v)>stairHalf+.25)continue
  if(Math.abs(v)>stairHalf-.28||u>stairBack-.30||(Math.abs(v)<.22&&u<stairTurn+.16))return null
  if(v<0&&old>=top-.01)return null
  const t=clamp((u-stairStart)/(2*stairRun),0,.5)
  const f=v<0?t:-t
  const lv=Math.round(levelAt(old)-f)+f
  const height=heightAt(lv)
  if(lv<0||lv>suiteFloors(h)-1||Math.abs(height-old)>.35)return null
  return height
 }
}
export function suitePose(n,where){
 const maxN=5
 n=clamp(n,0,maxN)
 if(where==='entry')return [0,37,0,26]
 if(where==='common')return [-1.1,15.7,1,22.5]
 if(where==='left')return [-21.2,15,-21.2,-15]
 if(where==='right')return [21.2,15,21.2,-15]
 if(where==='rear')return [-14,-19.3,14,-19.3]
 if(where.startsWith('L')){
  const i=Number(where.slice(1))-1
  if(suiteLifts[i]){
   const [x,z]=suiteLifts[i]
   return [x,z-1.6,x,z]
  }
 }
 if(where.startsWith('S')){
  const i=Number(where.slice(1))-1
  if(suiteStairs[i]){
   const [x,z]=suiteStairs[i],lane=n===maxN?.95:-.95
   return [x+lane,z-.9,x+lane,z+4.2]
  }
 }
 if(where.startsWith('U')){
  const slot=Number(where.slice(1))
  const unit=suiteUnits.find(r=>r[0]===slot)
  if(unit){
   const [,s,z0]=unit
   // Stand on spine corridor just outside the open doorway looking straight past kitchen/sofas to the big front window.
   return [s*21.1,z0,s*33.5,z0]
  }
 }
 return [0,15.2,0,22.5]
}
