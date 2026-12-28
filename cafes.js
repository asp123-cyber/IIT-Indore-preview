import {cafes,parking,walks,row} from './layout.js'
import {kit,rack,cycle,iron,chalk,oak,aluminium,slate} from './fittings.js'
const pair=[-1,1],red=0xb82931,blue=0x095586,cream=0xffebc7,navy=0x163449
const {PI,sin,cos}=Math
const pigments=[0x096499,0x0c699b,0x257468,0xbb412c,0xe8a934,0x126394,0x983929,0x167abe,0x983529,0x493a30]
function seating(k,x,z,color,parasol=true,y=.16){
 const {C,Q,B,sub,solid}=k
 if(parasol){
  C(x,y,z,.039,2.92,iron,7)
  C(x,y+2.92,z,.084,.09,color,7)
  for(let i=0;i<12;i++){
   const p=(s,r,t)=>[x+cos(s*PI/6)*r,y+t,z+sin(s*PI/6)*r]
   const c=i%3?color:cream
   Q(p(i,.02,2.94),p(i+1,.02,2.94),p(i+1,1.78,2.38),p(i,1.78,2.38),c)
   Q(p(i,1.78,2.38),p(i+1,1.78,2.38),p(i+1,1.78,2.19),p(i,1.78,2.19),c)
  }
 }
 C(x,y,z,.29,.055,iron);C(x,y,z,.08,.73,iron);C(x,y+.73,z,.53,.069,oak,16)
 solid(x,z,.83,.83,.86)
 for(let s of pair){
  const chair=sub(x+s*.96,z+s*.24,s*1.38)
  chair.B(0,y+.41,0,.48,.06,.5,slate);chair.B(0,y+.47,.21,.49,.39,.068,iron)
  for(let t of pair)for(let b of pair)chair.B(t*.195,y,b*.2,.042,.42,.042,iron)
  chair.solid(0,0,.44,.46,.99)
 }
}
// Low irregular painted stones with a broad, flat sitting surface.
function rocks(k,x,z,n,phase){
 for(let j=0;j<n;j++){
  const a=j*2.4+phase,r=.79+.16*j,X=x+cos(a)*r,Z=z+sin(a)*r
  const col=[0x3995bf,0xe7ad2b,0x956b4e,0xb04b38,0x6b927e,0x74604b][(j+phase)%6]
  const p=(i,s,y)=>{let t=i*2*PI/7+a,f=1+.17*sin(5*t)
    return [X+cos(t)*s*f*.56,y,Z+sin(t)*s*f*.4]}
  const h=.53+.079*cos(a*7)
  for(let i=0;i<7;i++){
   k.Q(p(i,.86,.15),p(i+1,.86,.15),p(i+1,1,h-.12),p(i,1,h-.12),col)
   k.Q(p(i,1,h-.12),p(i+1,1,h-.12),p(i+1,.72,h),p(i,.72,h),col)
   k.lib.tri(k.P(X,h+.015,Z),k.P(...p(i,.72,h)),k.P(...p(i+1,.72,h)),col,0,.9)
  }
  k.solid(X,Z,.68,.52,.63)
 }
}
function tyre(k,x,z,col){
 for(let j=0;j<2;j++){
  const y=.16+.226*j
  for(const [r,R,h,H] of [[.37,.418,0,.044],[.418,.418,.044,.175],[.418,.343,.175,.23],[.343,.21,.23,.23],[.21,.21,.23,0]])
   k.lib.band(...k.at(x,z),r,R,y+h,y+H,j?col:iron,0,14)
 }
 k.solid(x,z,.63,.63,.61)
}
function awning(K,x,z,w,y,drop,length,col,striped=false){
 const n=striped?17:23
 for(let i=0;i<n;i++){
  const a=x-w*.5+w*i/n,b=a+w/n,c=i%2?col:striped?cream:col
  K.Q([a,y,z],[b,y,z],[b,y-drop,z+length],[a,y-drop,z+length],c)
  if(striped){
   K.face((a+b)/2,y-drop-.26,z+length,b-a,.27,c)
   K.Q([a,y-drop-.26,z+length],[b,y-drop-.26,z+length],[b-.05,y-drop-.32,z+length],[a+.05,y-drop-.32,z+length],c)
  }else K.rod([a,y,z],[a,y-drop,z+length],.028,col)
 }
}
function pitchedRoof(k){
 const {Q,P,B,lib,rod}=k
 const zinc=0x9d322d
 for(let s of pair){
  Q([-7.83,4.95,5.73*s],[7.83,4.95,5.73*s],[2.1,6.48,0],[-2.1,6.48,0],zinc)
  lib.tri(P(s*7.83,4.95,-5.73),P(s*7.83,4.95,5.73),P(s*2.1,6.48,0),zinc,0,.8)
  B(0,4.72,s*5.67,15.7,.24,.18,0x702a27)
  B(s*7.76,4.72,0,.15,.24,11.35,0x702a27)
  for(let m of pair){
   B(7*s,.51,4.71*m,.19,4.32,.19,iron)
   k.solid(7*s,4.71*m,.21,.21,4.9)
   rod([s*7.83,4.97,m*5.73],[s*2.1,6.5,0],.075,0xb94a3f)
   B(s*5.6,4.53,m*2.9,2.36,.07,.14,cream,31)
  }
 }
 B(0,6.45,0,4.32,.105,.18,zinc)
}
// A recessed serving bay with open hatch, lit shelves and a ribbed container shell.
function kiosk(k,i){
 const {B,C,solid,face,Q,plant,lib}=k
 const pizza=i===5,coffee=i===6,juice=i===8,tea=i===0,amul=i===7
 const color=pigments[i],w=pizza?8.15:coffee?4.85:juice?4.65:6.25
 const timber=coffee||juice,skin=pizza?0x23638a:timber?0xb5733d:chalk
 const y=pizza?.57:.16,h=pizza?3.13:2.79,z=1.72
 const hatch=tea?1.36:coffee?-.51:juice?0:pizza?-1.96:-1.31
 const width=coffee?2.65:juice?3.28:3.02
 solid(0,0,w,3.7,y+h+.76)
 B(0,y,-.33,w,h,2.85,skin)
 B(0,y+h,0,w+.22,.19,3.75,timber?slate:skin)
 B(0,y,0,w+.08,.37,3.47,pizza?red:timber?oak:color)
 B(0,y+.46,0,w+.04,.074,3.47,timber?oak:color)
 for(let s of pair){
  const edge=s*w/2,cut=hatch+s*width/2
  const span=Math.abs(edge-cut),x=(edge+cut)*.5
  B(x,y+.54,1.4,span,h-.54,.61,skin)
  B(x,y+.38,1.39,span,.16,.59,timber?oak:skin)
  B(edge,y,0,.094,h+.19,3.5,timber?0x623a27:color)
  B(cut,y+.4,z,.069,h-.32,.1,iron)
  for(let j=0;j<16;j++)B(edge+s*.06,y+.55,j*.21-1.63,.052,h-.56,.055,skin)
  for(let j=.11;j<span-.09;j+=timber?.11:.22)B(cut+s*j,y+.55,1.727,.064,h-.55,.07,skin)
 }
 const base=y+1
 B(hatch,y,1.51,width,1,.57,timber?oak:color)
 B(hatch,base,1.68,width+.16,.088,.92,iron)
 face(hatch,base,1.109,width,h-1,0x14262d)
 face(hatch,base+.98,1.14,width*.88,.71,chalk,40,[256,216,438,272])
 B(hatch,base+.03,1.35,width*.9,.26,.32,aluminium)
 B(hatch,base+.285,1.35,width*.9,.027,.36,iron)
 for(let j=0;j<8;j++){
  const a=hatch-1+j*.19,Y=base+.32
  C(a,Y,1.36,.068,.21,[0x3b725d,cream,0xb84425,0xd69424][j%4],6)
  C(a,Y+.209,1.36,.057,.035,aluminium,6)
 }
 B(hatch+.9,base+.095,1.43,.42,.63,.27,0x29292a)
 face(hatch+.9,base+.24,1.583,.32,.36,0x6a99a6)
 B(hatch,base+1.66,1.95,width,.045,.086,0xffeccd,31)
 if(tea||i===1){
  B(hatch-.23,base+.094,1.87,1.58,.41,.4,0x57767c,2,0,.28,.09)
  B(hatch-.23,base+.51,1.87,1.63,.043,.44,aluminium)
  for(let j=-2;j<3;j++)C(hatch+j*.159,base+.55,1.9,.056,.113,chalk)
 }
 if(i<5){
  B(0,y+h+.26,1.69,w+.16,.7,.18,i===1?blue:skin)
  face(0,y+h+.27,1.811,w+.11,.67,chalk,38,[0,i*100,512,i*100+100])
  awning(k,hatch,1.76,width+.27,y+h+.17,.28,1.04,i===1||tea?chalk:color,i>1)
 }else{
  let W=pizza?5.14:coffee?3.2:4.15,Y=pizza?3.57:3.02
  if(!pizza)awning(k,0,1.78,w+.45,3.15,.52,1.06,juice?red:coffee?0xafa393:blue,juice||amul)
  else awning(k,hatch,1.74,width+.28,3.32,.52,1.51,0x0965ba)
  const back=coffee||juice?iron:amul?cream:navy
  B(0,Y,1.95,W+.12,.86,.22,back)
  face(0,Y+.025,2.076,W,.82,chalk,39,[0,(i-5)*128,512,(i-4)*128])
  if(coffee||pizza){
   const X=coffee?1.64:1.33
   B(X,y+.01,z+.086,coffee?1.47:1.68,h,.084,coffee?red:navy)
   face(X,y+.58,z+.145,coffee?1.45:1.64,1.53,chalk,40,[coffee?256:384,384,coffee?384:512,512])
   if(pizza){
    B(2.94,y+.2,z+.09,1.26,2.35,.087,red)
    face(2.94,y+.78,z+.15,1.24,1.42,chalk,40,[384,384,512,512])
    B(0,y,1.94,w+.11,.138,.45,red)
   }
  }
 }
 for(let s of pair)plant(s*(w/2+.42),y,1.51,.95,i===8?blue:0x935638)
 if(juice){
  for(let j=0;j<3;j++)plant(-1.66+j*.54,y,2.19,.72,[iron,0x256656,blue][j])
  B(3.71,3.09,.88,2.58,.18,4.8,0xbba986)
  B(4.86,y,3.05,.091,2.96,.091,iron)
  B(3.62,y,-1.51,2.78,1.67,.14,slate)
  for(let j=0;j<6;j++)k.rod([2.33+j*.41,y,-1.42],[2.72+j*.41,1.8,-1.42],.029,chalk)
 }
 C(w/2+.87,y,3,.26,.74,0x15746d);C(w/2+.87,y+.74,3,.282,.125,0x214947)
}
function car(k,tint){
 const {B,Q,C,solid}=k
 const dark=0x18242c
 B(0,.412,0,1.81,.57,4.11,tint);B(0,.33,0,1.73,.2,4.18,slate)
 for(let s of pair){
  // Windscreens, side glass and pillars on a tapered passenger cell.
  const a=s*.89,b=s*.69
  Q([a,.97,-1.63],[a,.97,1.26],[b,1.58,.53],[b,1.58,-1.07],0x607d8c,2)
  Q([a,.97,-1.63],[b,1.58,-1.07],[b,1.58,-.95],[a,.97,-1.48],tint)
  Q([a,.97,1.26],[b,1.58,.53],[b,1.58,.41],[a,.97,1.14],tint)
  Q([a,.97,-.42],[b,1.58,-.35],[b,1.58,-.27],[a,.97,-.34],dark)
  B(s*.965,1.055,.77,.23,.13,.184,tint)
  B(s*.583,.72,2.07,.53,.16,.055,cream)
  B(s*.649,.69,-2.07,.44,.21,.056,red)
  for(let j of pair){
   const w=k.sub(s*.85,j*1.33,-s*PI*.5)
   for(let l=0;l<12;l++){
    const p=(n,z,r=.343)=>[cos(n*PI/6)*r,.501+sin(n*PI/6)*r,z]
    w.Q(p(l,-.11),p(l+1,-.11),p(l+1,.125),p(l,.125),dark)
    w.Q(p(l,.125),p(l+1,.125),p(l+1,.125,.196),p(l,.125,.196),dark)
    k.lib.tri(w.P(0,.501,.126),w.P(...p(l,.126,.196)),w.P(...p(l+1,.126,.196)),aluminium,0,.72)
   }
  }
 }
 Q([-.89,.97,1.26],[.89,.97,1.26],[.69,1.58,.53],[-.69,1.58,.53],aluminium,2)
 Q([-.89,.97,-1.63],[.89,.97,-1.63],[.69,1.58,-1.07],[-.69,1.58,-1.07],aluminium,2)
 B(0,1.58,-.27,1.41,.095,1.67,tint)
 B(0,.54,2.066,.66,.19,.081,dark);B(0,.54,2.11,.41,.091,.025,chalk)
 solid(0,0,1.86,4.14,1.69)
}
function cars(k,n){
 const {B,floor,rod,lib,at}=k
 lib.roofs.push({frame:k.site,w:n*2.86,d:5.8,h:4.8})
 for(let j=0;j<n;j++){
  const x=(j-(n-1)*.5)*2.86
  floor(x-1.4,0,.09,5.45,.177,chalk)
  B(x,3.25,0,2.846,.1,5.98,0x647f95)
  for(let s of pair){
   B(x+s*.69,3.36,0,.034,.028,5.99,aluminium)
   B(x,3.27,s*2.93,2.87,.18,.11,aluminium)
  }
  if(j%3===0||j===n-1){
   B(x,3.15,0,.158,1.7,.15,chalk)
   B(x,.16,-2.44,.16,3.13,.17,chalk)
   B(x,3.07,0,.14,.17,5.94,chalk)
   for(let s of pair)rod([x,4.77,0],[x,3.39,s*2.89],.076,chalk)
   B(x,3.01,0,1.58,.073,.13,cream,31)
  }
  if(j%4!==1)car(k.sub(x,0,j%3?0:PI),[chalk,0x884331,0x335269,0xc1c2be,chalk][j%5])
 }
}
function pizzaCourt(k){
 const {B,solid,lib,lamp,floor,sub}=k
 floor(0,1,27,23,.152,0xf6e4cc,4)
 B(0,0,.55,14.6,.557,10.1,0x9c9689)
 floor(0,.55,14.6,10.1,.57,0xe1a069,4)
 for(let i=-6;i<=6;i+=2)floor(i,.55,.93,10.1,.58,0xd77d5a,4)
 for(let i=0;i<3;i++)B(-2,0,5.81+i*.4,3.5,.465-i*.108,.4,0x6a6862)
 for(let x of [-5.56,2.88])solid(x,5.56,x<0?3.42:8.9,.096,.58)
 for(let s of pair)solid(7.25*s,.56,.09,9.95,.58)
 lib.roofs.push({frame:k.site,w:15.7,d:11.46,h:6.55})
 pitchedRoof(k)
 // A paved approach from the steps to the parking road.
 floor(-2,19.8,3.6,15,.144,0xf1e5d4,4)
 for(let s of pair)floor(-2+s*1.74,19.8,.11,15,.149,0xb57a58)
 seating(k,-5.44,2.18,red,false,.59);seating(k,5.54,2.93,red,false,.59)
 seating(k,-7.66,9.44,red);seating(k,7.28,9.74,red)
 lamp(-10.66,6.82);lamp(10.85,7.93)
 lib.lod(360)
 // Additional side bays, with the longer covered rows on the existing POD parking lot across the road.
 floor(17,1,11.5,20,.159,0xa8abad,4)
 cars(sub(17,.26,-PI/2),6)
 const park=kit(lib,parking)
 park.floor(0,0,16.9,42,.159,0xaeaead,4)
 for(let s of pair)cars(park.sub(5.42*s,0,s*PI/2),13)
 park.lamp(0,-18);park.lamp(0,17)
 lib.obstacles.push([487,-16,19,45],[483,-67,43,28])
}
export function dining(lib){
 // Maintain the same palette and module spacing as the original POD walkway.
 let phase=0
 lib.lod(470)
 for(const {site,w,n} of walks){
  const canopy=kit(lib,site),step=w/n
  for(let i=0;i<n;i++,phase++){
   const x=(i+.5)*step-w/2,col=[0x316dac,0x357f87,0xd4a837,0xe18132,0xbf4345][phase%5]
   const [X,Z]=site.at(x,0),level=3.31
   canopy.floor(x,0,step+.02,2.84,.164,0xddc9ae)
   // Continuous top, underside and folded side panels without hidden box ends.
   canopy.floor(x,0,step,3.02,level+.156,col)
   canopy.floor(x,0,step,3.02,level,col)
   for(const s of pair){
    canopy.face(x,level-.62,1.51*s,step,.776,col)
    canopy.face(x,level-.62,1.42*s,step,.62,col)
    canopy.floor(x,1.465*s,step,.09,level-.62,col)
    canopy.B(x,.135,1.18*s,.14,3.18,.15,aluminium)
   }
   lib.obstacles.push([X,Z,5,6])
   if(phase%3===0)canopy.B(x,level-.08,0,1.21,.078,.155,cream,31)
  }
  for(const s of pair)canopy.sub(s*w/2,0,s*PI/2).face(0,3.31,0,3.02,.156,aluminium)
  lib.roofs.push({frame:site,w,d:3.04,h:3.48})
 }
 // Two rows on the hostel side of the last canopy span, clear of the footway.
 const parkingBay=kit(lib,walks.at(-1).site)
 parkingBay.floor(0,3.1,21.6,2.7,.15,0xc9c2b6,4)
 lib.obstacles.push([...parkingBay.at(0,3.1),23,6])
 lib.lod(178)
 for(const x of [-5.5,5.5])rack(parkingBay,x,3.1,12)
 lib.lod()
 const path=kit(lib,row)
 path.floor(31.2,4.76,78.1,16.92,.142,0xf3dcbf,4)
 for(let s of pair)path.floor(31.2,4.76+s*8,78,.36,.15,0xbb7755)
 for(const {site,i} of cafes){
  const k=kit(lib,site)
  lib.lod(490)
  lib.obstacles.push([...site.at(0,4),20,20])
  if(i===7)continue // Built into the covered mess arcade.
  if(i===9){
   k.B(0,.14,0,5.4,2.82,3.5,0x352b28)
   k.solid(0,0,5.4,3.5,3.7)
   k.B(0,2.92,.3,6.1,.18,4.48,iron)
   k.face(0,1,1.77,4.74,1.65,0xffbd62,31)
   k.face(0,1.16,1.79,4.46,1.38,0x845136)
   for(let j=-2;j<=2;j++)k.B(j,1,1.82,.064,1.66,.078,iron)
   for(const y of [1.23,1.83]){
    k.B(0,y,1.86,4.48,.036,.15,0xffd58b,31)
    for(let i=0;i<12;i++)k.face(-1.84+i*.33,y+.02,1.855,.16,.24,i%3?0xffeab9:0xd86b37)
   }
   k.B(0,.96,1.93,5,.12,.67,oak)
   k.face(0,2.52,2.56,3.73,.79,chalk,40,[256,328,512,384])
   k.B(0,2.48,2.53,3.82,.85,.04,0xffce78,31)
   k.lamp(-3.2,1.8)
   continue
  }
  if(i===6)k.floor(0,19.5,3.58,20,.142,0xf1e5d4,4)
  if(i>5)k.floor(0,3.55,14,12.91,.143,0xf6e8d4,4)
  kiosk(k,i)
  lib.lod(175)
  if(i<5){
   if(i%2===0)seating(k,4.59,7.52,pigments[i])
   rocks(k,-4.55,6.86,5,i)
   rocks(k,3.76,4.09,3,i+1)
   for(let j=0;j<3;j++)tyre(k,-4.88+j*1.09,10.56+.34*Math.sin(j*2),[red,blue,0xe09931][j])
   rack(k,5.28,11.39,4,.12)
   if(i===0||i===3)cycle(k,-4.68,3.1,.17,iron)
   k.lamp(-6.76,10.69)
   lib.tree(...k.at(-6.72,2.5),6.35,6)
  }else if(i===5) pizzaCourt(k)
  else{
   seating(k,-4.69,5.83,pigments[i])
   seating(k,4.58,6.85,pigments[i],false)
   k.lamp(-6.13,2.31)
   lib.lod(155)
   rack(k,-4.69,8.9,3)
  }
 }
 lib.lod()
}
