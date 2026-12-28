import {dining} from './cafes.js'
import {walkLevel} from './layout.js'
import {nursery} from './botany.js'
import {random} from './materials.js'
import {architecture} from './architecture.js'
const PI=Math.PI,tau=2*PI,{sin,cos,abs,hypot,min,max}=Math
export const clamp=(a,b,c)=>min(c,max(b,a))
export const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
export function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }return hit
}
export function build(api,geo,dem){
 const r=random(),offset=api.address(-1),F=new Float32Array(api.memory.buffer,offset,api.triangleCapacity()*20),I=new Uint32Array(F.buffer,offset,F.length)
 let plants=0,cursor=0,limit=2600,start=0
 const roofs=[],solids=[],obstacles=[],routes=[],instances=[],meshes=[],lights=[]
 function ground(x,z){
  let u=clamp(x/40+110,0,219.99),v=clamp(z/40+110,0,219.99),i=Math.floor(u)+Math.floor(v)*221
  u%=1;v%=1
  let h=((dem[i]*(1-u)+dem[i+1]*u)*(1-v)+(dem[i+221]*(1-u)+dem[i+222]*u)*v)*.1
  let s=smooth((max(abs(x-245)-490,abs(z-160)-743))/300)
  return h*s
 }
 let room=false,layer=null,offsetY=0
 function tri(a,b,c,col,k,L){
  if(cursor>=F.length)throw Error('Geometry budget exceeded')
  let i=cursor;cursor+=20
  for(let p of [a,b,c]){F[i++]=p[0];F[i++]=p[1]+offsetY;F[i++]=p[2];F[i++]=p[3]||0;F[i++]=p[4]||0}
  I[i++]=col>>16|col&65280|(col&255)<<16;I[i++]=k;F[i++]=room?1.12+abs(L)*.18:L;F[i++]=limit**2;F[i]=start**2
 }
 function quad(a,b,c,d,col=0xffffff,k=0,L=.84,u=1,v=1){
  a=[...a,0,0];b=[...b,u,0];c=[...c,u,v];d=[...d,0,v]
  tri(a,b,c,col,k,L);tri(a,c,d,col,k,L)
 }
 function lod(far=2600,near=0){limit=far;start=near}
 function wall(x,z,X,Z,y,h,col,k=0,u=1,v=1,L){
  let s=hypot(x-X,z-Z)||1
  let lighting=L??(.13+.87*max(0,(.82*(Z-z)+.57*(X-x))/s))
  quad([x,y+h,z],[X,y+h,Z],[X,y,Z],[x,y,z],col,k,lighting,u,v)
 }
 function box(x,y,z,w,h,d,col=0xf7f6f1,k=0,rot=0,u=0,v=0,roof=0xd3d1c7){
  let c=cos(rot),s=sin(rot),points=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+c*a*w/2-s*b*d/2,z+s*a*w/2+c*b*d/2])
  for(let i=0;i<4;i++){
   let a=points[i],b=points[(i+1)%4],l=i%2?d:w
   wall(...a,...b,y,h,col,k,u||l/(k===2?11:19),v||h/(k===2?11:15))
  }
  // The wood and cloth swatches wrap right across desks and made beds.
  const wrap=k===49||k===50
  quad(...points.map(([x,z])=>[x,y+h,z]),k&&!wrap?roof:col,wrap?k:0,.93)
  if(y>1)quad(...points.map(([x,z])=>[x,y,z]),0x99958d,0,.23)
 }
 function cyl(x,y,z,R,h,col,n=12,k=0,startA=0,span=tau){
  for(let i=0;i<n;i++){
   let a=startA+span*i/n,b=a+span/n,X=x+R*cos(a),Z=z+R*sin(a),U=x+R*cos(b),V=z+R*sin(b)
   wall(U,V,X,Z,y,h,col,k,k===2?R*span/(n*11):1,k===2?h/11:1)
   tri([x,y+h,z],[X,y+h,Z],[U,y+h,V],k?0xf0eee8:col,0,.9)
  }
 }
 function beam(a,b,w,col){
  let [x,y,z]=a,[X,Y,Z]=b,l=hypot(X-x,Z-z)||1,dx=(Z-z)*w/(2*l),dz=(x-X)*w/(2*l)
  for(let m of [-1,1]){
   quad([x+dx*m,y,z+dz*m],[X+dx*m,Y,Z+dz*m],[X+dx*m,Y+w,Z+dz*m],[x+dx*m,y+w,z+dz*m],col,0,.7+m*.23)
   let k=m>0?w:0
   quad([x+dx,y+k,z+dz],[X+dx,Y+k,Z+dz],[X-dx,Y+k,Z-dz],[x-dx,y+k,z-dz],col,0,.9)
  }
 }
 function tree(x,z,H,k=5+Math.floor(r()*4),width=1,y=ground(x,z)){
  if(offsetY)y+=offsetY
  let R=H*.5*width,shade=r()>.55?0xf4f2ea:0xffffff,a=r()*PI
  if(x> -71&&x< -39&&z> -192&&z< -166)return
  if(H>2.1&&((x>83&&x<125&&z>-30&&z<-12)||(x>658&&x<686&&z>252&&z<290)||(x>550&&x<579&&z>51&&z<80)||(x>334&&x<370&&z>32&&z<60)))return
  const variant=Math.abs(Math.floor(143*x+47*z))%3
  if(++plants>40000)throw Error('Plant budget exceeded')
  const instance=[3*(k-5)+variant,x,y,z,H,width,cos(a),sin(a),limit]
  instances.push(instance)
  api.plant(cursor/20,...instance)
  for(let j=0;j<2;j++){
   let dx=cos(a+j*PI*.5)*R,dz=sin(a+j*PI*.5)*R
   wall(x-dx,z-dz,x+dx,z+dz,y-offsetY-.05,H,shade,k,.999,.999,.99)
  }
 }
 function lamp(x,z,y=ground(x,z)){
  lights.push([x,y+4.87,z])
  // Open square shaft and one luminous housing keep the campus triangle budget fixed.
  lod(232)
  for(const s of [-1,1]){
   wall(x-.072,z+s*.072,x+.072,z+s*.072,y,4.85,0x384247)
   wall(x+s*.072,z-.072,x+s*.072,z+.072,y,4.85,0x384247)
  }
  box(x,y,z,.27,.63,.27,0x343d3f)
  box(x,y+4.78,z,.58,.16,.58,0xfff7d9,31)
  plane(x,z,.68,.68,y+4.95,0x3f494b);lod()
 }
 function collider(x,z,w,d,h,a=0){
  solids.push({x,z,w:w/2,d:d/2,h:h+offsetY,...(layer===null?{}:{layer}),c:cos(a),s:sin(a)})
 }
 function plane(x,z,w,d,y,col,k=0,a=0,u=w/5,v=d/5){
  let s=sin(a),c=cos(a)
  quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([A,B])=>[x+c*w*A/2-s*d*B/2,y,z+s*w*A/2+c*d*B/2]),col,k,-.9,u,v)
 }
 function strip(x,z,X,Z,w,y,col,k=0,off=0,extension=0,repeat=7){
  let l=hypot(X-x,Z-z)||1,s=(Z-z)/l,c=(X-x)/l
  const p=(t,m)=>{
   let a=x+c*t-s*(off+w*m/2),b=z+s*t+c*(off+w*m/2)
   return [a,ground(a,b)+y,b]
  }
  quad(p(-extension,-1),p(l+extension,-1),p(l+extension,1),p(-extension,1),col,k,-.94,(l+extension*2)/repeat,w/7)
 }
 // Relief is retained outside the levelled building platforms.
 lod(6100)
 for(let x=-2920;x<3480;x+=40)for(let z=-2920;z<3000;z+=40){
  let tile=(a,b)=>[a,ground(a,b),b,a/18,z/18+(b-z)/18]
  let a=tile(x,z),b=tile(x+40,z),c=tile(x+40,z+40),d=tile(x,z+40)
  let tone=clamp(.85+(a[1]-c[1])*.012+.045*sin(x*.02+z*.008)+.026*cos(z*.041+x*.004),.48,1),color=abs(x-250)<530&&abs(z-140)<820?0xaeffcc:0xbdeec7
  tri(a,b,c,color,1,-tone);tri(a,c,d,color,1,-tone)
 }
 lod()
 // The central promenade and the eight alternating stepped and sloping sectors
 const X=114.9,Z=-112.8
 function band(x,z,r0,r1,y0,y1,col,k=0,count=160,a=0,b=tau){
  for(let j=0;j<count;j++){
   let u=a+(b-a)*j/count,v=a+(b-a)*(j+1)/count
   const p=(t,r,y)=>[x+cos(t)*r,y,z+sin(t)*r]
   quad(p(u,r0,y0),p(v,r0,y0),p(v,r1,y1),p(u,r1,y1),col,k,-.89,1,2)
  }
 }
 for(let i=0;i<8;i++){
  let a=i*PI/4+.19,b=a+PI/4
  if(i%2){
   for(let j=0;j<8;j++){
    let y=.39+j*.103,R=43.89+j*.76
    band(X,Z,R,R,y-.11,y,0xb9aca0,0,20,a,b);band(X,Z,R,R+.76,y,y,0xece2cd,0,20,a,b)
   }
  }else band(X,Z,43.89,49.97,.32,1.111,0xe4dccb,0,20,a,b)
 }
 band(X,Z,49.97,50.45,1.111,1.12,0xfff4d9);band(X,Z,50.45,55.7,1.12,.21,0xffaea3,4)
 band(X,Z,55.7,56.05,.22,.12,0xe9deca);band(X,Z,56.05,56.05,.12,0,0xd5c1a5)
 for(let i=0;i<20;i++){
  let a=tau*i/20,x=X+56.7*cos(a),z=Z+56.7*sin(a);lamp(x,z)
  if(i%2===0){
   lod(182);let t=a+PI*.5
   box(x,.44,z,2.7,.14,.62,0x8f5431,0,t)
   box(x+.3*cos(a),.73,z+.3*sin(a),2.7,.38,.09,0x884a2b,0,t)
   for(let j of [-1,1])box(x-sin(a)*j,.07,z+cos(a)*j,.11,.38,.5,0x3a4042,0,t)
   lod()
  }
 }
 // Road ribbons, alternating kerbs, footpaths and service connectors
 for(let [id,type,points] of geo.roads){
  let small=['footway','path','track'].includes(type),w=small?2.5:type==='primary'?11:([987953069,987953067,987953068,987953070,987953078,987953073].includes(id)?7.3:5.4)
  let off=0
  for(let i=1;i<points.length;i++){
   let [x,z]=points[i-1],[u,v]=points[i],d=hypot(u-x,v-z)
   if(d<.1)continue
   let c=(u-x)/d,s=(v-z)/d
   routes.push([x,z,u,v,w*.5,d])
   let n=Math.ceil(d/12)
   for(let j=0;j<n;j++){
    let a=x+(u-x)*j/n,b=z+(v-z)*j/n,A=x+(u-x)*(j+1)/n,B=z+(v-z)*(j+1)/n
    if(!small)strip(a,b,A,B,w+3.6,.05,0xffedda,4,0,.65)
    strip(a,b,A,B,w,.1+(id%11)*.001,small?0xffd4be:0xcbd3db,small?type==='path'?15:4:3,0,.6)
   }
   if(!small){
    lod(290)
    // Tile the original 1.45 m kerb pattern along each road segment.
    for(let m of [-1,1])for(let j=0;j<d;j+=17.4){
     const l=min(j+17.4,d)
     strip(x+c*j,z+s*j,x+c*l,z+s*l,.31,.14,0xffffff,27,m*(w*.5+.16),0,2.9)
    }
    if(w>7&&id!==987953067&&id!==987953068)for(let j=0;j<d-3;j+=8)strip(x+c*j,z+s*j,x+c*(j+3),z+s*(j+3),.11,.141,0xe3dfcf)
    lod()
   }
   off+=d
  }
 }
 const places={storey:(n=null,y=0)=>{layer=n;offsetY=y},tri,quad,box,cyl,beam,plane,wall,strip,lamp,lod,tree,collider,band,ground,obstacles,roofs,interior:v=>room=v}
 architecture(places,geo)
 dining(places)
 function onLot(x,z,pad=0,level=0){
  for(let o of solids){
   if(o.layer!=null&&o.layer!==level)continue
   let a=x-o.x,b=z-o.z
   if(abs(a*o.c+b*o.s)<o.w+pad&&abs(b*o.c-a*o.s)<o.d+pad)return true
  }return false
 }
 function onRoad(x,z,pad){
  for(let [a,b,c,d,w,l] of routes){
   if(x<min(a,c)-w-pad||x>max(a,c)+w+pad||z<min(b,d)-w-pad||z>max(b,d)+w+pad)continue
   let t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/(l*l),0,1)
   if((x-a-(c-a)*t)**2+(z-b-(d-b)*t)**2<(w+pad)**2)return true
  }
  return false
 }
 function blocked(x,z,pad=3){
  if(hypot(x-X,z-Z)<58+pad||onLot(x,z,pad)||onRoad(x,z,pad))return true
  return obstacles.some(([u,v,w,d])=>abs(x-u)<w/2+pad&&abs(z-v)<d/2+pad)
 }
 // Irregular tree belts along circulation and larger groves around the built core.
 const spacing=new Set()
 for(let [x,z,u,v,w,d] of routes){
  if(w<2||d<9)continue
  let c=(u-x)/d,s=(v-z)/d
  for(let m of [-1,1])for(let j=4;j<d-2;j+=9+r()*6){
   let a=x+c*j-s*m*(w+3.6),b=z+s*j+c*m*(w+3.6),key=Math.round(a/7)+','+Math.round(b/7)
   if(spacing.has(key)||blocked(a,b,1.2))continue
   spacing.add(key)
   if(a>15&&a<222&&b<-37&&b>-179)continue
   if(j%36<12)lamp(a,b)
   else if(r()>.13)tree(a,b,4+r()*6,r()<.18?8:r()<.09?9:5+Math.floor(r()*3))
   if(d>28&&r()>.48){
    lod(280)
    for(let q=-5;q<=5;q++)tree(a+q*c,b+q*s,1.1+r()*.64,r()<.18?13:12,1.5)
    lod()
   }
  }
 }
 for(let i=0;i<11200;i++){
  let x=r()*3050-1280,z=r()*2850-1170
  if(x>-180&&x<733&&z>-545&&z<805){
   if(x<212&&x>29&&z<0&&z>-203)continue
   if(r()<.66||blocked(x,z,5))continue
  }else if(onRoad(x,z,2)||obstacles.some(([u,v,w,d])=>abs(x-u)<w/2+6&&abs(z-v)<d/2+6))continue
  if(x>720&&x<1520&&z>-610&&z<651){
   for(let j=0;j<3;j++)tree(x+10*r(),z+10*r(),6+r()*6,5+Math.floor(r()*3))
  }
  if(Math.sin(x*.013+z*.032)+cos(z*.024+x*.011)<-.65&&r()<.9)continue
  lod(1210);tree(x,z,5+9*r(),r()<.07?8:5+Math.floor(r()*3),.84+r()*.57);lod()
 }
 for(let j=0;j<1400;j++){
  let x= -130+890*r(),z=-530+1210*r()
  if(blocked(x,z,1.8)||hypot(x-X,z-Z)<62)continue
  lod(260);tree(x,z,.7+1.9*r(),r()<.25?14:12,1.7);lod()
 }
 // Red hardstanding visible on the west of PM-AJAY, inside the road bend.
 plane(648.2,-418.1,16.7,28.5,.061,0xcb886c,4,.374)
 plane(648.2,-418.1,15.2,27,.068,0xc56c5e,4,.374)
 obstacles.push([648.2,-418.1,25,32])
 // Additional groves use a separate seed to preserve every earlier tree position.
 const grow=random(17039),crowns=[]
 function grove(x,z,size,k){
  if(blocked(x,z,2.9)||crowns.some(([u,v])=>(u-x)**2+(v-z)**2<30))return
  // Leave forecourts, the main lake sightlines, service apron and north lawn open.
  if((x>26&&x<269&&z>-175&&z<5)||(x>303&&x<475&&z>-145&&z<31)||
     (x>400&&x<498&&z>-370&&z<-290)||(x>628&&x<685&&z>-449&&z<-367))return
  crowns.push([x,z])
  lod(1520);tree(x,z,size,k,.88+grow()*.31)
  if(grow()<.65){
   lod(260)
   for(let j=0;j<4;j++){
    let a=grow()*tau,u=x+cos(a)*2.5,v=z+sin(a)*2.5
    if(!blocked(u,v,1.8))tree(u,v,.78+grow()*.97,grow()<.35?13:12,1.31)
   }
  }
  lod()
 }
 for(let i=0;i<4850;i++){
  let x=grow()*904-155,z=grow()*1260-540
  if(sin(x*.071+z*.034)+.64*cos(z*.068)+grow()<.32)continue
  grove(x,z,5.2+grow()*7,grow()<.11?9:5+Math.floor(grow()*4))
 }
 for(let j=0;j<3000;j++){
  let x=727+grow()*590,z=grow()*1350-636
  if(!onRoad(x,z,3))tree(x,z,6+grow()*11,5+Math.floor(grow()*3),1.16)
 }
 for(let [x,z,h,k] of [[40,-165,15,9],[48,-128,12,7],[74,-173,9,9],[142,-174,8,7],[174,-69,11,9],[119,-49,8,6],[164,-155,9.5,7],[182,-133,7,9],[191,-92,9,5],[159,-68,7,6],[216,-153,10,9],[228,-66,13,7],[30,-101,11,6]]){
  if(!blocked(x,z,1.75))tree(x,z,h,k,1.11)
 }
 // Taller flowering crowns frame the water from the western grove.
 for(const [x,z,h,k,w] of [[45,-159,22,9,.84],[38,-140,15.4,5,.92],[51,-126,11,9,1.17]]){
  if(!blocked(x,z,1.6))tree(x,z,h,k,w)
 }
 // The approach fountain sits in the open island between the two gate roads.
 // Position and dimensions are estimated from the view towards the tower.
 const fountain=[47,-33,6.1]
 const [fx,fz,fr]=fountain
 band(fx,fz,fr,fr,.11,.64,0xc3b8a6,0,72)
 band(fx,fz,fr,fr-.43,.64,.64,0xf8efda,0,72)
 band(fx,fz,fr-.43,fr-.43,.64,.18,0x997e68,0,72)
 band(fx,fz,fr,fr+1.82,.11,.09,0xe6d4b5,4,72)
 for(let j=0;j<72;j++){
  const point=a=>[fx+(fr-.41)*cos(a),.49,fz+(fr-.41)*sin(a)]
  tri([fx,.49,fz],point(tau*j/72),point(tau*(j+1)/72),0x579c99,-2,1)
  if(j%6===0){
   let a=tau*j/72
   cyl(fx+4.28*cos(a),.47,fz+4.28*sin(a),.11,.13,0xffedbc,8,31)
  }
 }
 // A new independent planting pass leaves the V2 sequence byte-for-byte stable.
 const petals=random(8672)
 for(let j=0;j<173;j++){
  const a=tau*j/173
  if(abs(sin(a))<.16||abs(cos(a))<.075)continue
  const radius=58.4+1.7*petals(),x=X+radius*cos(a),z=Z+radius*sin(a)
  if(!onRoad(x,z,2)&&!onLot(x,z,1.5)&&a<2.42)
   tree(x,z,.76+petals()*.63,cos(a*18)>.17?13:12,1.62)
 }
 for(const [x,z,h,k,w] of [[96,-172,10,9,1.13],
  [182,-79,11,5,1.16],[129,-46,9,10,1.06],[103,-48,7,9,1.1],[162,-65,8,10,.86]]){
  if(!onRoad(x,z,1.5)&&!onLot(x,z,1.5))tree(x,z,h,k,w)
 }
 // Render lake last, over the submerged lawn. Its own projected geometry is skipped in the reflection pass.
 lod(2800)
 for(let j=0;j<160;j++){
  let p=a=>[X+43.98*cos(a),.30,Z+43.98*sin(a)]
  tri([X,.3,Z],p(j*tau/160),p((j+1)*tau/160),0x376c6f,-1,1)
 }
 lod()
 const count=cursor/20
 nursery(api,tri,quad,()=>cursor/20,random,meshes)
 if(cursor>F.length)throw Error('Geometry budget exceeded')
 const floor=(x,z)=>{
  let d=hypot(x-X,z-Z)
  if(x>190&&x<735&&z<79&&z>-580)return walkLevel(x,z)??ground(x,z)+.115
  return ground(x,z)+(d<44?.3:d<50.45?.39+.73*(d-44)/6.45:d<55.7?1.12-.91*(d-50.45)/5.25:.115)
 }
 const clear=(x,z,level=0)=>hypot(x-X,z-Z)>44.56&&hypot(x-fx,z-fz)>fr+.32&&!onLot(x,z,.42,level)&&!geo.lots.some(([id,name,p])=>name==='pond'&&inside(x,z,p))
 function ceiling(x,z){
  let height=0
  for(let o of roofs){
   const [a,b]=o.frame.inverse(x,z)
   if(abs(a)<o.w/2&&abs(b)<o.d/2)height=max(height,o.h)
  }
  for(let o of solids){
   let a=x-o.x,b=z-o.z
   if(abs(a*o.c+b*o.s)<o.w+1.5&&abs(b*o.c-a*o.s)<o.d+1.5)height=max(height,o.h)
  }return height
 }
 return {count,plants,meshes,instances,lights,fountain,templates:cursor/20-count,ground,floor,clear,ceiling,solids}
}
