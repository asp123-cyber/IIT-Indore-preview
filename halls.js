import {recreation} from './residence.js'
import {frame,rise,link,wingEnd} from './layout.js'
import {kit,rack,iron,oak,aluminium,chalk,slate} from './fittings.js'
const pair=[-1,1],olive=0x91a641,graphite=0x585454

// Wrap the walkable wings in the existing Visvesvaraya colours and roof details.
// Only draw the exterior surfaces so the corridors and lobby remain open.
export function visvesvaraya(lib,K){
 const {B,floor,sub}=K,y=.64+7*rise
 for(const s of pair){
  B(s*26,y,0,14.5,.54,2*wingEnd+.25)
  B(s*26,y+.55,0,13.8,.11,2*wingEnd-.5,0xb2b0a6)
 }
 B(0,y,0,2*link.start+.44,.54,12.6)
 B(0,y+.55,0,2*link.start-.2,.09,11.9,0xb7b3a9)
 for(const s of pair){
  B(s*link.x,y,0,link.length,.54,3.1)
  B(s*link.x,y+.55,0,link.length+.22,.09,2.79,0xb7b3a9)
 }
 // Cover the emergency stair landing behind the central corridor.
 B(0,y,-8,9.4,.54,4.2)
 B(0,y+.55,-8,8.8,.09,3.8,0xb7b3a9)
 for(const x of [-25,-7,7,24]){
  B(x,y+.64,0,9,.36,5,0x3d515e)
  for(let i=0;i<5;i++)B(x+i*1.8-3.6,y+1,0,.06,.035,5,aluminium)
 }
 B(-29,y+.65,0,4,2.9,5,olive)
 B(27,y+.65,0,4,3.3,6)
 // Room and corridor openings supply the façade. Keep the roof returns and corner trim.
 for(const angle of [0,Math.PI]){
  const side=sub(0,0,angle)
  for(const s of pair){
   const end=side.sub(s*26,wingEnd+.04,0)
   end.B(s*6.75,0,.12,.36,y+.52,.21,olive)
   for(let f=0;f<8;f++)end.B(0,.14+rise*f,.14,13,.13,.28,graphite)
   side.B(s*29,y+.69,11,4,2,5)
  }
 }
 floor(0,0,70,59,.132,0xfdf6ea,4)
 // Leave room beside the rear mess and keep the entrance ramp clear.
 for(const dir of pair){
  const court=K.sub(0,0,dir>0?0:Math.PI)
  court.floor(0,20,37.9,28,.145,0xfff5e9,4)
  lib.lod(178)
  for(const s of pair){
   bed(court,s*13.8,16,6,5)
   bed(court,s*11.5,25,10,7)
   court.lamp(s*6.8,17);court.lamp(s*6.8,26)
   lib.lod(178)
   rack(court,s*13.4,30.5,5)
   rack(court,s*17.8,15,5,Math.PI/2)
   for(let i=0;i<2;i++)lib.tree(...court.at(s*18.1,26+i*2.2),4.3+i*.62,6)
  }
  lib.lod()
 }
}
// Low planted islands, painted kerb and cycle parking. Leave the middle path clear.
function bed(K,x,z,w,d){
 const {floor,lib,at}=K
 floor(x,z,w,d,.19,0x9d955c,15)
 for(let s of pair){
  floor(x,z+s*d*.5,w,.25,.205,chalk,27,w/1.1,1)
  floor(x+s*w*.5,z,.25,d,.205,iron)
  for(let i=-d/2;i<d/2-.46;i+=1.1)floor(x+s*w*.5,z+i+.27,.26,.54,.21,chalk)
  for(let i=1;i<w;i+=1.52)lib.tree(...at(x-w/2+i,z+s*(d*.5-.34)),.45,12,2,.19)
 }
 for(let s of pair)lib.tree(...at(x+w*.29*s,z),1.28,8,.72,.19)
}
function court(lib,h){
 const K=kit(lib,h.door),{B,floor,lamp,at}=K
 const reach=h.road-h.front
 lib.obstacles.push([...at(0,reach*.5),30,reach+9])
 floor(0,reach*.5,Math.min(h.w-4,35),reach,.145,0xfff5e9,4)
 lib.lod(178)
 for(let s of pair){
  if(h.index===23){
   bed(K,s*16,7,5,8);rack(K,s*9.6,8,4)
  }else{
   const depth=Math.min(6,reach-2.5)
   bed(K,s*10,reach/2+1,5.1,depth)
   rack(K,s*5.9,reach*.55+.4,3,Math.PI/2)
  }
 }
 lib.lod()
}
function porch(lib,h,K){
 const {B,Q,rod,floor,solid,face,plant}=K
 B(0,0,1.37,6.24,.63,2.9,0x9a978e)
 floor(0,1.4,6.22,2.82,.642,0xdcd8ca)
 B(0,3.72,1.33,6.65,.36,3.55,0xdad7cb)
 B(0,4.04,2.93,6.58,1.16,.25)
 face(0,4.07,3.069,6.47,1.1,chalk,37,[0,h.slot*64,512,h.slot*64+64])
 B(0,3.675,1.6,2.1,.05,.22,0xfff4d4,31)
 for(let s of pair){
  B(s*2.92,.56,2.61,.32,3.22,.36,slate);solid(s*2.92,2.61,.32,.36,3.81)
  plant(s*2.26,.65,2.18,.92)
  for(let i=0;i<4;i++)rod([s*2.97,.75+i*.205,2.7],[s*2.97,.26+i*.205,4.43],.038,aluminium)
  B(s*2.97,.15,4.36,.05,.88,.05,iron)
 }
 for(let j=0;j<4;j++){
  let y=.52-.12*j
  B(0,.13,3.02+j*.4,6,y-.13,.401,0xc9c4bc)
  B(0,y,3.19+j*.4,6,.015,.053,0xe8b842)
 }
}
// Real openings run through the slab. Glass is represented by the frame,
// grilles and curtain folds so that the sight line to the courtyard stays open.
export function commonRoom(lib,h,openSides=false){
 const K=kit(lib,h.door),{B,C,Q,at,solid,face,sub,floor,plant}=K
 const width=17.8
 court(lib,h)
 if(h.court)badminton(lib,h)
 lib.roofs.push({frame:frame(...at(0,-6),h.site.a),w:width,d:12,h:h.index===10?31:22},
                {frame:frame(...at(0,1.5),h.site.a),w:6.65,d:3.3,h:5.25})
 lib.lod(480)
 if(h.index===23)bhabha(K)
 else porch(lib,h,K)
 if(h.index===27)kalam(K)
 if(h.court)for(let i=0;i<4;i++){
  const y=.52-i*.12
  B(0,.09,-12.2-.4*i,3.11,y-.09,.41,0xd7d1c3)
  B(0,y,-12.36-.4*i,3.11,.014,.044,0xe4b53e)
 }
 loungeInterior(lib,h,K,openSides)
}
export function loungeInterior(lib,h,K,openSides=false){
 const {B,C,Q,at,solid,face,sub,floor,plant}=K,width=17.8
 lib.interior(true)
 B(0,.04,-6,width,.598,12,0xe3ddd1)
 B(0,3.91,-6,width,.34,12,0xf4f2ea)
 for(let s of pair){
  const len=openSides?9.4:12,mid=openSides?-4.7:-6
  B(8.83*s,.6,mid,.17,3.37,len);solid(8.83*s,mid,.17,len,4)
  B(8.72*s,.63,mid,.08,1,len-.04,0xd7ccc6)
  for(let z of [-11.92,0]){
   const x=s*5.28
   B(x,.6,z,7.31,.96,.17,0xe5ded4)
   B(x,3.48,z,7.31,.48,.17)
   solid(x,z,7.31,.16,4)
   for(let i=-1;i<=1;i++)B(x+3.42*i,1.52,z,.15,2,.16)
   for(let j=0;j<6;j++)B(x,1.68+j*.294,z,7.1,.021,.032,aluminium)
   B(1.62*s,.63,z,.11,3.18,.23,0xb6ad91)
   B(1.62*s,.63,z-1.26*(z===0?1:-1),.07,2.5,.08,aluminium)
   B(1.62*s,.64,z-.63*(z===0?1:-1),.08,.55,1.25,0xe3dfd1)
   for(let i=0;i<7;i++){
    const u=x+(i-3)*.128,v=z+(z===0?-1:1)*.17
    const fold=j=>v+Math.cos(j*Math.PI)*.064
    Q([u,1.28,fold(i)],[u+.132,1.28,fold(i+1)],[u+.132,3.56,fold(i+1)],[u,3.56,fold(i)],i%2?0x6385aa:0x47688e)
   }
  }
 }
 for(const z of [0,-11.91])B(0,3.14,z,3.22,.8,.18)
 lib.lod(108)
 for(let x=-8;x<=8;x++)floor(x,-6,.012,12,.648,0xbfb8ae)
 for(let z=-11;z<0;z++)floor(0,z,17.6,.013,.649,0xbfb8ae)
 for(const x of [-1.66,1.66])floor(x,-6,.065,11.96,.653,0x5a5654)
 for(let s of pair){
  floor(s*.091,-6,.14,12,.657,0xe5b348)
  for(const z of [-3,-9]){
   B(3.65*s,.65,z,.39,3.28,.44);solid(3.65*s,z,.4,.44,4)
   B(3.65*s,.65,z,.41,.99,.46,0xd1c6c4)
   B(3.65*s,.65,z,.42,.11,.48,iron)
  }
  B(s*3.65,3.64,-6,.46,.26,12)
  for(const z of [-2,-6,-10])B(5.61*s,3.85,z,2.49,.07,.28,0xfff8e8,31)
 }
 for(let z of [-2,-6,-10])B(0,3.85,z,1.86,.07,.24,0xffffff,31)
 for(const x of [-2.24,2.24])plant(x,.65,-1.26,1.03)
 furniture(K,h)
 lib.interior(false);lib.lod()
}
function furniture(K,h){
 const {B,solid,face,floor,plant,sub}=K
 const blue=0x345578,black=0x232931
 if(h.index===24)recreation(K)
 else{
 // Guard's desk, sign-in register, swivel chair and glazed notices.
 B(2.92,.66,-3.91,2.2,.82,.8,0x794532)
 B(2.92,1.48,-3.91,2.31,.086,.94,oak)
 B(2.92,.74,-3.49,2.13,.11,.034,0xdea867)
 solid(2.92,-3.91,2.25,.92,1.62)
 face(2.94,1.05,-3.482,1.13,.25,chalk,40,[256,160,512,216])
 B(2.33,1.57,-3.95,.085,.27,.1,iron)
 B(2.33,1.73,-3.94,.64,.42,.082,black)
 B(3.12,1.57,-3.8,.56,.028,.37,0xefe4cb)
 floor(3.12,-3.8,.017,.36,1.602,0x79654b)
 B(3.1,1.08,-4.84,.56,.1,.55,black);B(3.1,1.09,-5.06,.54,.64,.11,black)
 B(3.1,.65,-4.84,.15,.45,.15,iron)
 }
 const side=sub(8.68,-5.8,Math.PI*.5)
 if(h.index!==24){
  side.face(-2.5,1.74,.085,2.2,1.44,chalk,40,[256,0,512,160])
  side.B(-2.5,1.7,.051,2.31,1.51,.04,oak)
 }
 // Vending cabinet, double-door fridge and chilled water station facing the central aisle.
 side.B(.2,.65,.54,1.27,2.12,.94,0x195689)
 side.face(.2,.67,1.019,1.22,2.06,chalk,40,[0,0,256,512])
 side.B(.2,2.69,1.028,1.13,.032,.04,0xfffdf5,31)
 side.B(-1.01,.65,.51,.89,1.85,.9,0xc4b8a3)
 side.B(-1.02,1.9,.99,.86,.105,.034,black)
 side.B(-1.01,1.86,.976,.89,.045,.046,iron)
 side.solid(-.45,.52,2.58,1,2.8)
 if(h.index!==24){
  for(let x of [1.65,2.58]){
   side.B(x,.65,.53,.84,1.4,.79,aluminium)
   side.B(x,1.35,.94,.68,.61,.042,0x1b4f84)
   side.B(x,1.28,1.01,.76,.07,.21,iron)
   for(let s of pair){
    side.B(x+s*.15,1.57,1,.065,.135,.1,chalk)
    side.B(x+s*.15,1.7,1,.086,.078,.11,s>0?blue:0xca4c41)
    side.C(x+s*.18,2.07,.47,.072,.27,s<0?iron:0x3b7987,6)
    side.C(x+s*.18,2.34,.47,.048,.047,slate,6)
   }
  }
  side.solid(2.1,.52,1.88,1,2.05)
  side.floor(2.1,1.63,2.06,.93,.661,slate)
 }
 plant(7.9,.65,-10.1,1.35)
 function couch(k){
  k.B(0,.69,0,2.52,.27,.89,0x263a51)
  for(let i=-1;i<=1;i++){
   k.B(.74*i,.96,.072,.728,.19,.69,0x547b94)
   k.B(.74*i,1.09,-.313,.728,.52,.24,0x40647e)
  }
  for(let s of pair)k.B(1.204*s,.91,0,.183,.42,.91,blue)
  k.solid(0,0,2.52,.89,1.63)
 }
 couch(sub(-5.85,-1.07,Math.PI));couch(sub(-7.94,-3.19,-Math.PI*.5))
 B(-5.81,1.012,-3.27,1.66,.086,.88,oak)
 for(let s of pair)B(-5.81+s*.61,.65,-3.27,.09,.38,.72,iron)
 solid(-5.81,-3.27,1.66,.88,1.12)
 plant(-7.84,.65,-1,1.15)
 if(h.index!==24){
 // Steel magazine rack and a central reading alcove.
 B(-2.77,.65,-3.29,1.03,1.15,.33,aluminium)
 sub(-2.77,-3.465,Math.PI).face(0,.87,0,.96,.79,chalk,40,[256,0,512,160])
 for(let i=0;i<3;i++){
  face(-2.77,.76+i*.323,-3.109,.92,.28,chalk,40,[260,14,500,71])
  B(-2.77,.72+i*.323,-3.103,.99,.055,.071,iron)
 }
 solid(-2.77,-3.29,1.04,.41,1.79)
 }
 // Table tennis court and treadmill along the back window.
 const table=sub(-5.4,-8.12,.1)
 table.B(0,1.38,0,2.74,.054,1.525,0x176164)
 table.solid(0,0,2.74,1.53,1.61)
 for(let i of pair){
  table.floor(0,i*.745,2.73,.028,1.44,chalk)
  table.floor(i*1.348,0,.024,1.51,1.44,chalk)
  for(let j of pair)table.B(i*.96,.65,j*.57,.055,.74,.063,iron)
 }
 table.floor(0,0,2.74,.014,1.44,chalk)
 table.B(0,1.44,0,.023,.158,1.79,iron);table.B(0,1.59,0,.024,.02,1.8,chalk)
 table.C(.16,1.45,.681,.07,.015,0xd34136)
 table.B(.28,1.45,.681,.155,.02,.044,oak)
 const gym=sub(5.52,-9.27,.24)
 gym.B(0,.69,0,.9,.18,2,black);gym.B(0,.85,0,.69,.047,1.85,slate)
 for(let s of pair){
  gym.rod([.41*s,.73,-.86],[.41*s,1.88,-.58],.067,aluminium)
  gym.B(.41*s,1.64,-.31,.085,.096,.81,black)
 }
 gym.B(0,1.81,-.64,1,.47,.19,black);gym.B(0,1.95,-.53,.44,.21,.035,0x297594)
 gym.solid(0,0,1,2,2.26)
 if(h.index===27){
  // Bronze display plinth in the APJ lobby.
  const k=sub(2.78,-7,0)
  k.B(0,.65,0,.77,1.02,.77,0x584236)
  k.B(0,1.65,0,.88,.07,.88,0xb0c7c7)
  // Stylised bronze shoulders and head inside a glass-edged case.
  k.lib.band(...k.at(0,0),.32,.24,1.72,1.94,0xa07439,0,12)
  k.lib.band(...k.at(0,0),.24,.12,1.94,2.01,0xc59553,0,12)
  k.C(0,1.97,0,.105,.13,0x91672a)
  k.lib.band(...k.at(0,0),.091,.155,2.05,2.18,0xbf9148,0,10)
  k.C(0,2.18,0,.155,.111,0xc5974b)
  k.lib.band(...k.at(0,0),.177,.105,2.28,2.4,0x91642f,0,12)
  k.C(0,2.39,0,.106,.02,0xb0803f)
  k.B(0,2.61,0,.86,.022,.86,0xa1b9b3)
  for(let a of pair)for(let b of pair)k.B(.42*a,1.71,.42*b,.013,.92,.013,0xbdd5d2)
  k.solid(0,0,.88,.88,2.4)
 }
}

// A projecting centre bay faces BH07. The common room windows stay on the recessed wall.
function kalam(k){
 const {B,face,solid,plant}=k
 B(0,3.75,1.15,8.52,16.91,3.4,0xeeeadd)
 B(0,20.66,1.17,8.96,.38,3.86)
 B(0,3.72,1.55,8.97,.29,3.56)
 B(0,4,2.95,8.52,2.65,.51)
 face(0,4.58,3.218,7.92,1.55,chalk,37,[0,384,512,448])
 for(const s of pair){
  B(3.97*s,.13,1.39,.58,3.66,2.94)
  solid(3.97*s,1.39,.58,2.94,21)
  B(s*4.05,6.64,2.87,.32,14.06,.26,0xdbd5c6)
  B(s*1.6,.63,.18,.14,2.66,.16,0x937b54)
  plant(s*3.42,.16,3.46,1.08)
  for(let j=0;j<4;j++){
   const y=7.22+j*3.26,x=s*1.79
   B(x,y,2.87,1.68,2.02,.13,0xada897)
   B(x,y+.11,2.95,1.48,1.81,.08,0xc3d1d6,2,0,.19,.17)
   B(x,y+.08,3.01,.065,1.86,.055)
   for(let i=1;i<5;i++)B(x,y+.39*i,3.015,1.49,.04,.046)
   B(x,y-.09,3.11,1.91,.13,.56)
  }
 }
 // A matching vestibule, with an illuminated threshold and brass-framed transom.
 B(0,3.17,.12,3.35,.1,.19,0x9d8c6f)
 for(let i=-1;i<=1;i++)B(i*1.03,3.61,1.8,.62,.06,.13,0xfff4dd,31)
}

function badminton(lib,h){
 const K=kit(lib,h.court),{B,floor,solid,sub,lamp,at,face}=K
 const pm=h.index===22,narrow=h.index===10
 lib.obstacles.push([...at(0,0),23,23])
 lib.lod(390)
 // Full doubles and singles markings, with alternating green service boxes.
 floor(0,0,8.6,16.8,.148,0x315964)
 floor(0,0,6.1,13.4,.16,0x237963)
 for(const s of pair){
  for(const x of [2.59,3.05])floor(x*s,0,.056,13.42,.18,chalk)
  for(const z of [1.98,5.94,6.7])floor(0,s*z,6.12,.056,.181,chalk)
  floor(0,s*4.34,.055,4.71,.181,chalk)
  floor(s*1.29,s*3.96,2.54,3.92,.169,0x30856c)
  B(s*3.13,.15,0,.079,1.56,.087,0xf2b33d)
  B(s*3.13,.15,0,.32,.17,.46,iron)
 }
 B(0,1.651,0,6.26,.061,.047,chalk)
 solid(0,0,6.5,.11,1.72)
 lib.lod(106)
 for(let i=0;i<10;i++)face(0, .91+i*.078,0,6.25,.017,iron)
 for(let i=-38;i<=38;i++)face(i*.081,.91,0,.016,.75,iron)
 // Benches look inwards, with picnic tables at the sides and room behind the baseline.
 const x=narrow?4.82:pm?5:6.25
 for(const s of pair){
  lamp(s*(x+.45),s*6.8)
  lib.lod(170)
  for(const end of pair){
   const k=sub(s*x,end*4.27,s*Math.PI/2)
   for(let i=-1;i<=1;i++)k.B(0,.572,i*.174,2.35,.082,.159,oak)
   for(let i of pair){
    k.B(i*.89,.14,0,.118,.45,.53,iron)
    k.B(i*.89,.61,-.24,.07,.59,.074,iron)
   }
   for(let i=0;i<2;i++)k.B(0,.839+i*.195,-.255,2.35,.15,.072,oak)
   k.solid(0,0,2.4,.61,1.2)
  }
  const k=sub(x*s,0,s*Math.PI/2)
  if(!pm){
   // Leave a gap for the centre path to the common room.
   for(const e of pair){
    const t=k.sub(e*1.98,0,0)
    t.B(0,.856,0,1.1,.09,.72,oak)
    t.B(0,.14,0,.13,.72,.13,iron)
    t.B(0,.14,0,.56,.07,.52,iron)
    t.solid(0,0,1.1,.72,.96)
   }
  }else{
   k.B(0,.85,0,1.8,.1,.81,oak)
   for(let i of pair)k.B(i*.6,.14,0,.12,.72,.66,iron)
   k.solid(0,0,1.8,.81,.96)
  }
 }
 lib.lod()
}

// Small projecting wings on two gallery spines, leaving a court and cross passages.
export function balcony(k,y,w=3.5,openBack=false){
 const red=0xa81925
 if(!openBack)k.face(0,y,0,w*.82,2.4,0xa5b1b5,2,[0,0,145,110])
 k.B(0,y-.19,.64,w,.23,1.48,red)
 k.B(0,y+(openBack?2.68:2.53),.36,w+.12,.13,.92)
 k.face(0,y+.97,1.34,w,.075,iron)
 k.face(0,y+.14,1.34,w,.062,red)
 for(let i=0;i<=14;i++)k.face(w*(i/14-.5),y,1.34,.041,1,i%3?iron:red)
 for(const s of pair){
  k.Q([s*w/2,y,0],[s*w/2,y,1.34],[s*w/2,y+.96,1.34],[s*w/2,y+.96,0],red)
 }
}
// The narrower PM-AJAY court and longer south block keep their own footprints.
export function endBays(lib,h,height){
 const k=kit(lib,h.site),narrow=h.index===22
 for(const turn of [0,Math.PI])for(const s of pair){
  const side=k.sub(0,0,turn),x=s*(h.w/2-3.6),z=h.front
  side.B(x,0,z-.6,6.8,height+.7,5.4,chalk,19,0,.42,height/13.24)
  side.solid(x,z-.6,6.8,5.4,height+.7)
  side.B(x,height+.7,z-.6,7.1,.22,5.7)
  const outer=side.sub(x,z+2.12,0)
  for(let y=3.52;y<height-2.8;y+=6.62){
   balcony(outer,y,3.25)
   if(!narrow)balcony(side.sub(s*16,z+1.08,0),y,4.6)
  }
 }
}
export function cluster(lib,h){
 const {B,solid,sub,floor}=kit(lib,h.site),D=h.front,H=h.index===27?20.65:17.04
 const white=0xfafaf9
 floor(0,0,47,2*D-8,.125,0xebe6dc,4)
 B(0,4.24,D-6,17.8,H-4.24,12,white,19,0,1,(H-4.24)/12.8)
 B(0,H,D-6,18,.53,12.3,white)
 function wing(x,z,w,d,height=H,windows=19){
  B(x,0,z,w,height,d,white,windows,0,0,height/13.3)
  B(x,height,z,w+.25,.42,d+.25,white)
  B(x,height+.42,z,w-.51,.07,d-.51,0xb3b3ad)
  solid(x,z,w,d,height+.5)
 }
 // South has no public opening on the street behind its courtyard.
 if(h.index===26){
  B(0,0,7-D,9.2,H-.5,4.8,white,18)
  solid(0,7-D,9.2,4.8,H-.5)
 }else B(0,4.1,7-D,9.2,H-4.6,4.8,white,18)
 for(const s of pair){
  wing(14.45*s,D-8,11.1,9,H-.42,18)
  wing(23*s,0,6,2*D-9,H-.82,18)
  wing(14*s,6-D,15,9,H-.6)
  wing(7.6*s,8-D,6.3,13,H+.38,18)
  for(let j=0;j<2;j++)balcony(sub(14.4*s,D-3.45,0),4.29+j*6.5,3.7)
  for(const [i,z] of [D-7,0,7-D].entries()){
   const x=s*(i===1?29:27),depth=i===1?12:14
   wing(x,z,14,depth,H)
   wing(x+5*s,z+2,5,depth-1,H+.62)
   wing(x-4.2*s,z+2,4.6,depth-.35,H+.25)
   B(x,H+.5,z-3,4,1.89,4)
   lib.lod(295)
   for(const k of [sub(x,z+depth/2+.03,0),sub(x+7.56*s,z+2,-s*Math.PI/2),sub(x,z-depth/2-.03,Math.PI)]){
    for(let j=0;j<2;j++)balcony(k,4.29+j*6.5)
   }
   lib.lod()
  }
  // A glazed return connects the setback to the taller centre.
  wing(9.95*s,D-4.3,2.1,7.9,H+.32,19)
 }
}
function bhabha(k){
 const {B,face,solid,rod,plant,Q}=k
 const white=0xf9faf7
 B(0,3.64,1.06,7,13.95,2.43,white)
 for(const s of pair){
  B(s*5.81,4.18,.4,4.93,13.2,1.23,white,19,s*.22,.3,1)
  B(s*3.22,.61,1.09,.41,3.12,2.36,white)
  solid(s*3.22,1.09,.41,2.36,4)
  plant(s*3.69,.65,2.27,1.03)
  for(const y of [5.14,8.41,11.66,14.91]){
   face(s*2.74,y,2.29,.92,1.65,0xbacacf,2,[0,0,50,86])
  }
 }
 balcony(k.sub(0,2.32,0),10.95,4.05)
 face(0,3.71,2.32,5.74,1.07,chalk,37,[0,128,512,192])
 B(0,0,1.25,11,.64,2.65,0xbdbab3)
 for(let i=0;i<6;i++)B(0,.1,2.79+i*.4,8.1+i*.93,.46-.078*i,.406,0x454e55)
 Q([-13,.15,.2],[-5.5,.64,.2],[-5.5,.64,2.55],[-13,.15,2.55],0xbabbb5)
 for(const z of [.25,2.5]){
  for(let j=0;j<4;j++)rod([-13,.44+j*.21,z],[-5.5,.94+j*.21,z],.044,slate)
  for(let j=0;j<=5;j++)B(-13+j*1.5,.15+j*.098,z,.055,1,.055,slate)
 }
}
