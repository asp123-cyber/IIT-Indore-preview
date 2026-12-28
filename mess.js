import {kit,chalk,iron,slate,aluminium} from './fittings.js'
import {frame,messSite,deckHeight} from './layout.js'
const {sin,cos,PI}=Math
const steel=0x939da0,light=0xffedc7,cream=0xfffcf1
// Repeated furniture uses thin sheet backs, folded legs and shared collision footprints.
function table(k,x,z,y,ground){
 const {floor,face,B,Q,solid}=k
 B(x,y+.73,z,3.36,.075,.81,0xedbc3b)
 for(const s of [-1,1]){
  for(const t of [-1,1])face(x+1.46*t,y,z+s*.32,.053,.74,slate)
  for(const t of [-1.22,-.41,.41,1.22]){
   const u=x+t,v=z+s*.71,r=v+s*.21
   floor(u,v,.46,.45,y+.43,0xd32732)
   Q([u-.223,y+.42,r],[u+.223,y+.42,r],[u+.198,y+.86,r+.066*s],[u-.198,y+.86,r+.066*s],0xc91b2b)
   for(const a of [-1,1]){
    face(u+a*.18,y,v+.167*s,.031,.435,steel)
    Q([u+a*.19,y,v-.18*s],[u+a*.19,y,v-.14*s],[u+a*.19,y+.43,v-.14*s],[u+a*.19,y+.43,v-.18*s],iron)
   }
  }
 }
 if(ground)solid(x,z,3.38,1.91,1)
}
function hall(k){
 const {B,face,solid,lib,sub,C,floor}=k
 // The lift core stands free of the facade. The passages on either side remain open.
 B(0,0,21,8.4,17.35,5,0x343e45)
 solid(0,21,8.4,5,18)
 B(0,12.95,23.59,6.05,4.22,.18,chalk,2)
 B(0,17.32,21,9,.24,5.65)
 B(0,0,-36,50,13.39,1,chalk,18,0,2.6,.75)
 solid(0,-36,50,1,14)
 for(const s of [-1,1]){
  B(24.8*s,0,-10,1,13.36,52,chalk,18,0,0,.75)
  solid(24.8*s,-10,1,52,14)
  B(24.8*s,0,28,1,13.36,12,chalk,18,0,0,.75)
  solid(24.8*s,28,1,12,14)
  B(24.8*s,3.94,19,1,9.43,6,chalk,18,0,0,.5)
  for(const z of [-29,-7,10])B(25.47*s,0,z,1.2,13.67,2.52)
  B(17*s,0,33.55,16,13.39,.9,chalk,18,0,.92,.75)
  solid(17*s,33.55,16,.9,14)
  B(17*s,4.13,34.1,16.7,.29,.88)
  B(17*s,8.6,34.1,16.7,.29,.88)
  for(const y of [4.12,8.58,12.96])B(17*s,y,34.37,16.6,.062,.18,light,31)
  B(17*s,12.98,34.1,16.7,.52,.88)
  B(8.86*s,0,34,.46,12.85,.48)
  solid(8.86*s,34,.46,.48,13)
  B(8.86*s,0,37,.38,9.24,.38)
  solid(8.86*s,37,.38,.38,10)
  B(12*s,13.47,-8,4,1.1,21,0xe8dbc0)
  B(12*s,14.57,-8,4.25,.12,21.5,steel)
  for(let z=-18;z<=2;z+=2)B(12*s,14.68,z,4.22,.09,.08)
 }
 B(0,13.28,-1.2,51.4,.22,71.3,0xd3d1c9)
 B(0,9.11,34.86,24,.47,9.64)
 B(0,9.58,33,17.7,3.7,1.94,chalk,2)
 face(0,8.43,39.71,13.2,1.18,chalk,24)
 B(0,8.39,39.58,13.46,1.26,.2,slate)
 lib.lod(164)
 lib.interior(true)
 for(let j=0;j<3;j++){
  const y=.17+j*deckHeight
  floor(0,-1,49.6,70,y,0xfaf1dd)
  for(let i=-34;i<=34;i+=1.5)floor(0,i,49,.013,y+.008,0xc8bfae)
  for(let i=-24;i<=24;i+=1.5)floor(i,-1,.013,69,y+.008,0xc8bfae)
  floor(0,-1,49.6,70,y+4.18,cream)
  if(j){
   B(0,y-.22,33.8,17.7,.23,.38)
   B(0,y,33.74,17.5,.58,.19)
   B(0,y+1.07,33.74,17.5,.06,.07,steel)
   for(let x=-8;x<=8;x++)B(x,y+.55,33.74,.04,.55,.04,slate)
  }
  for(const s of [-1,1]){
   const x=s*1.88
   B(x,y,23.58,2.26,2.99,.2,iron)
   for(const t of [-1,1])B(x+t*.49,y,23.7,.97,2.67,.05,t>0?steel:aluminium)
   face(x,y+2.74,23.71,.31,.13,0xffb857,31)
   face(x+1.31,y+1,23.61,.16,.45,aluminium)
   face(x+1.31,y+1.3,23.64,.06,.06,light,31)
   B(15*s,y,30,5,.46,.79,0xbd8c58)
   B(15*s,y+.46,30.37,5,.52,.11,0x886340)
   if(!j)solid(15*s,30,5,.88,1)
   B(15*s,y, -31,16,1.04,1.24,aluminium)
   B(15*s,y+1.03,-31,16,.077,1.54,iron)
   if(!j)solid(15*s,-31,16,1.54,1.12)
  }
  for(let z=-33;z<=33;z+=6){
   B(0,y+4,z,49,.18,.21,0xe4e0d7)
   for(let x=-20;x<=20;x+=10)B(x,y+3.93,z,2.6,.071,.29,0xfffbdf,31)
  }
  for(const z of [-25,-13,-1,11,26])for(const x of [-18,-6,6,18]){
   C(x,y,z,.39,4.15,0x569eae,10)
   C(x,y,z,.41,.2,slate,10)
   if(!j)solid(x,z,.78,.78,4)
   if(z===26)continue
   C(x+4,y+3.48,z,.043,.62,steel,5)
   C(x+4,y+3.41,z,.145,.14,cream,8)
   for(let b=0;b<3;b++){
    const a=b*2*PI/3+z
    floorBlade(sub(x+4,z,a),y+3.44)
   }
  }
  for(const x of [-14,-9,0,9,14])for(let z=-23;z<=16;z+=4)table(k,x,z,y,j===0)
 }
 lib.interior(false);lib.lod()
}
function floorBlade(k,y){k.floor(.52,0,.94,.18,y,0xc5c7c3)}
// A half-turn from the plaza reaches the open mezzanine above the seating.
function arcade(k){
 const {lib,B,solid,face,sub,rod,floor,Q,plant}=k
 B(-33,.08,23.5,16,.45,31,0xd9d4c9)
 floor(-33,23.5,16,31,.54,cream,4)
 for(let i=0;i<4;i++)B(-33,.09,39.25+i*.5,15,.355-i*.095,.509,0xbfbab1)
 B(-32.5,9.87,24,19.5,.54,34,0xe8e7e0)
 B(-32.5,10.36,24,19.8,.17,34.4,slate)
 for(const z of [13,24,37.8]){
  const x=z===13?-38:-40.6
  B(x,.14,z,.36,9.81,.36)
  solid(x,z,.36,.36,10)
  for(const s of [-1,1])rod([x,5.14,z],[x,9.94,z+s*3.15],.25,chalk)
 }
 for(const x of [-38,-33,-28])for(const z of [30,36])B(x,9.47,z,1.35,.09,.22,light,31)
 for(const x of [-38,-33,-28])B(x,9.56,24,.17,.35,33)
 B(-32.8,4.59,18.26,15.5,.34,20.52)
 floor(-32.8,18.26,15.5,20.52,4.94,cream,4)
 for(const [x,z,w,d] of [[-31,28.45,11.65,.08],[-40.44,18.28,.08,20.32],[-32.8,8.12,15.5,.08]]){
  for(const y of [5.12,5.48,5.92])B(x,y,z,w,.06,d,steel)
  for(let i=0;i<=8;i++)B(x+(i/8-.5)*w,4.94,z+(i/8-.5)*d,.061,1,.061,iron)
 }
 const p=(i,r,h)=>[-37.5-r*sin(i*PI/26),h,31+r*cos(i*PI/26)]
 for(let i=0;i<26;i++){
  const y=.54+deckHeight*(i+1)/26
  Q(p(i,1.32,y),p(i,2.93,y),p(i+1,2.93,y),p(i+1,1.32,y),0xb6b5b1)
  Q(p(i,1.32,y-.18),p(i,2.93,y-.18),p(i,2.93,y),p(i,1.32,y),slate)
  for(const r of [1.32,2.93]){
   rod(p(i,r,y+.84),p(i+1,r,y+1.01),.048,iron)
   if(i%2===0)rod(p(i,r,y-.14),p(i,r,y+.88),.04,steel)
  }
 }
 B(-37.5,4.72,28.88,1.65,.22,1.65,chalk)
 lib.lod(142);lib.interior(true)
 for(const x of [-35.25,-28.93])for(const z of [17,21,25])table(k,x,z,.54,true)
 for(const z of [14,19,24])B(-32,4.49,z,3,.08,.24,light,31)
 // HDFC frontage faces left into the entry aisle.
 const bank=sub(-27.86,32,PI/2)
 bank.B(0,.54,-1.21,11.88,3.72,2.42,0xe3e6e3)
 bank.solid(0,-1.21,11.88,2.42,4.3)
 for(const x of [-2,3.94]){
  const w=x<0?7.6:3.91
  bank.face(x,.58,.04,w,2.79,0x90bac6,2,[0,0,256,128])
  bank.face(x,3.27,.12,w,.94,chalk,40,[256,272,512,328])
  bank.B(x,3.19,.31,w,.095,.85,0x063a79)
  bank.B(x,3.15,.68,w,.048,.073,light,31)
 }
 bank.B(-2,.54,.1,2.7,2.57,.16,0x29434d)
 for(const s of [-1,1])bank.B(-2+s*.11,1.46,.24,.04,.59,.07,aluminium)
 bank.face(3.94,2.76,1.03,1.05,.37,chalk,40,[438,216,512,272])
 bank.B(3.94,.54,.47,1.04,2.19,.87,0x204d83)
 bank.B(3.94,1.45,.93,.88,.99,.13,aluminium)
 bank.face(3.94,1.72,1.01,.63,.5,0x60caff,31)
 bank.B(3.94,1.38,1.05,.84,.14,.34,iron)
 bank.B(3.94,1.08,.92,.53,.065,.05,light)
 bank.solid(3.94,.6,1.1,1.1,2.7)
 // Full-width recessed milk counter, with chillers flanking the service hatch.
 B(-32,.54,9.26,12,3.96,2.18,0x2867a2)
 solid(-32,10,12,4,4.54)
 face(-32,1.25,10.38,8.8,2.6,iron)
 B(-32,.54,11.7,9,1.02,.58,0xe5f1fa)
 B(-32,1.55,11.7,9,.09,.7,0x32537d)
 for(const s of [-1,1]){
  face(-32+4.97*s,.71,10.42,1.79,2.72,chalk,40,[0,0,188,420])
  plant(-32+s*5.61,.54,12.52,.88)
 }
 for(let i=0;i<3;i++){
  B(-32,1.83+i*.48,10.66,8,.06,.43,steel)
  for(let j=0;j<18;j++)face(-35.62+j*.425,1.88+i*.48,10.83,.25,.31,[cream,0xffcc66,0xcceaff,0xf5998a][(i+j)%4])
 }
 face(-32,3.14,11.67,6.28,1.31,chalk,39,[0,256,512,384])
 B(-32,3.07,11.3,11.8,.08,.86,light,31)
 lib.interior(false);lib.lod()
}
export function mess(lib){
 const k=kit(lib,messSite)
 k.floor(0,0,57,90,.131,cream,4)
 lib.obstacles.push([574,-155,98,78])
 for(const [x,z,w,d,h] of [[0,-1,51,71,14],[-33,24,18,34,11],[0,21,9,6,18]])
  lib.roofs.push({frame:frame(...k.at(x,z),messSite.a),w,d,h})
 hall(k);arcade(k)
}
