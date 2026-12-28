import {random} from './materials.js'

// Each nursery mesh is shared by every placement. The CPU passes only
// translation, height, width, azimuth and a stable wind/colour seed per plant.
const {abs,cos,sin,floor,ceil,min,max,sqrt,PI}=Math
const turn=PI*2
function model(vertices){
 return {vertices:new Float32Array(vertices),instances:new Float32Array(8*64),count:0}
}
function add(m,x,y,z,h,w,c,s,seed){
 const i=m.count++*8
 let p=m.instances
 if(i===p.length){
  m.instances=new Float32Array(p.length*2)
  m.instances.set(p);p=m.instances
 }
 p[i]=x;p[i+1]=y;p[i+2]=z;p[i+3]=h;p[i+4]=w;p[i+5]=c;p[i+6]=s;p[i+7]=seed
}

function original(f,u,first,end){
 const out=new Float32Array((end-first)*30)
 let j=0
 for(let t=first*20;t<end*20;t+=20){
  const colour=u[t+15]
  for(let i=t;i<t+15;i+=5){
   for(let n=0;n<5;n++)out[j++]=f[i+n]
   out[j++]=(colour&255)/255;out[j++]=(colour>>8&255)/255;out[j++]=(colour>>16&255)/255
   out[j++]=u[t+16];out[j++]=f[t+17]
  }
 }
 return {vertices:out,instances:new Float32Array(8*32),count:0}
}
function vertex(p,u,v,colour,k,l){
 return [p[0],p[1],p[2],u,v,(colour>>16&255)/255,(colour>>8&255)/255,(colour&255)/255,k,l]
}
function quad(out,a,b,c,d,colour,k,l=1,v=1){
 const A=vertex(a,0,0,colour,k,l),B=vertex(b,1,0,colour,k,l)
 const C=vertex(c,1,v,colour,k,l),D=vertex(d,0,v,colour,k,l)
 out.push(...A,...B,...C,...A,...C,...D)
}

// Intermediate LOD is not a tree billboard. Fit intersecting, pitched spray
// pairs to the actual nursery branch tips, keeping their irregular outlines.
function crown(src,kind){
 const r=random(1553*kind),bush=kind>=12,palm=kind===10||kind===11
 // The nursery's two 9-sided lower trunk sections are retained exactly.
 const out=Array.from(src.subarray(0,36*30))
 if(palm){
  // Collapse each five-section arch to two, keeping its split frond texture.
  const base=84*30
  for(let j=0;j<22;j++)for(let side=0;side<2;side++){
   const a=base+(j*20+side*10)*30
   for(let [i,b] of [[0,2],[2,5]]){
    const l=a+i*60,h=a+(b-1)*60
    out.push(...src.subarray(l,l+20),...src.subarray(h+20,h+30),
     ...src.subarray(l,l+10),...src.subarray(h+20,h+30),...src.subarray(h+50,h+60))
   }
  }
  return model(out)
 }
 const slim=kind===8
 if(slim)out.push(...src.subarray(84*30,94*30))
 const shoulder=[src[18*30],src[18*30+1],src[18*30+2]]
 let n=0,left,low,back,right,top,front
 for(let i=84*30;i<src.length;){
  if(src[i+8]<33){i+=30;continue}
  if(!(n%2)){left=low=back=10;right=top=front=-10}
  // One terminal branch has five folded fans of four triangles each.
  const end=i+20*30,k=src[i+8]
  const col=(Math.round(src[i+5]*255)<<16)|(Math.round(src[i+6]*255)<<8)|Math.round(src[i+7]*255)
  for(;i<end;i+=10){
   left=min(left,src[i]);right=max(right,src[i])
   low=min(low,src[i+1]);top=max(top,src[i+1])
   back=min(back,src[i+2]);front=max(front,src[i+2])
  }
  if(++n%2)continue
  const x=(left+right)*.5,y=(low+top)*.5,z=(back+front)*.5
  const rx=(right-left)*.57,ry=(top-low)*.61,rz=(front-back)*.57
  const anchor=slim?max(.24,y-.18):shoulder[1]
  const a0=shoulder[0],b0=shoulder[2],w=bush?.016:.009
  const d=sqrt(x*x+z*z)||1,dx=z*w/d,dz=-x*w/d
  quad(out,[x-dx*.2,y,z-dz*.2],[x+dx*.2,y,z+dz*.2],
   [a0+dx,anchor,b0+dz],[a0-dx,anchor,b0-dz],0xffece0,32,.62)
  const az=r()*turn
  for(let j=0;j<3;j++){
   const c=cos(az+j*2.0944),s=sin(az+j*2.0944),tilt=j===2?.89:.41
   const point=(u,v)=>[x+rx*(u*c-v*s*tilt),y+ry*v*(j===2?.47:1),z+rz*(u*s+v*c*tilt)]
   quad(out,point(-1,1),point(1,1),point(1,-1),point(-1,-1),col,k,.7+.2*r())
  }
 }
 return model(out)
}

function distant(kind){
 const out=[]
 quad(out,[-.5,1,0],[.5,1,0],[.5,0,0],[-.5,0,0],0xffffff,kind,.95)
 quad(out,[0,1,-.5],[0,1,.5],[0,0,.5],[0,0,-.5],0xffffff,kind,.95)
 // A pitched crown cap avoids an edge-on cross from high aerial cameras.
 const palm=kind===10||kind===11,y=palm?.8:kind<12?.69:.55
 const w=kind===8?.24:.5
 quad(out,[-w,y+.105,-w],[w,y+.105,-w],[w,y-.1,w],[-w,y-.1,w],0xffffff,kind,.89,palm?.6:.72)
 return model(out)
}

// Blade bases are dark, with sunlit tips. Polygonal leaves and flowers use
// solid colours; they never incur alpha texture fetches close to the eye.
function verge(){
 const r=random(64874),grass=[],yellow=[],pink=[],litter=[]
 function blade(dst,x,z,az,h,w,bend,ink,k){
  const c=cos(az),s=sin(az)
  const p=(u,v,l)=>vertex([x-w*s*u+c*bend*v*v,h*v,z+w*c*u+s*bend*v*v],u*.5+.5,v,ink,k,l)
  const a=p(-1,-.038,.42),b=p(1,-.038,.42),d=p(-.63,.56,.78),e=p(.63,.56,.78),tip=p(0,1,.99)
  dst.push(...a,...b,...d,...d,...b,...e,...d,...e,...tip)
 }
 for(let j=0;j<12;j++){
  const az=j*2.4,t=r()*.9
  blade(grass,t*cos(az),t*sin(az),az+r()-.5,.54+.53*r(),.034+.028*r(),.16+.38*r(),
   [0x80aa4c,0xb0bc55,0x7caa39,0x9eb844][j%4],42)
 }
 for(const dst of [yellow,pink]){
  for(let j=0;j<5;j++)blade(dst,0,0,j*2.4,.34+.26*r(),.057,.45,0x649b44,43)
  for(let j=0;j<3;j++){
   const a=j*2.4,h=.68+.32*r(),x=.36*cos(a),z=.36*sin(a)
   quad(dst,[x-.009,h,z],[x+.009,h,z],[.014,0,0],[-.014,0,0],0x78a039,43)
   quad(dst,[x,h,z-.009],[x,h,z+.009],[0,0,.014],[0,0,-.014],0x78a039,43)
   const center=vertex([x,h+.024,z],.5,.5,0xf9a322,44,1)
   for(let p=0;p<6;p++){
    const ang=p*turn/6,petal=dst===yellow?(j===2?0xffd447:0xfffbe4):0xff879a
    const v=(offset,rise,radius,col)=>vertex([x+cos(ang+offset)*radius,h+rise,z+sin(ang+offset)*radius],.5,.5,col,44,1)
    const left=v(-PI/6,0,.042,0xffb622),right=v(PI/6,0,.042,0xffb622)
    const a=v(-.3,.036,.11,petal),b=v(.3,.036,.11,petal)
    dst.push(...center,...left,...right,...left,...a,...b,...left,...b,...right)
   }
  }
 }
 for(let i=0;i<4;i++){
  const x=r()*5-2.5,z=r()*5-2.5,c=cos(i*2.4),s=sin(i*2.4)
  const p=(a,b,h)=>[x+a*c-b*s,h,z+a*s+b*c]
  quad(litter,p(0,-.26,.07),p(.61,0,.13),p(0,.26,.08),p(-.66,0,.015),[0xa06b2a,0xc88942,0xd5ab4d,0x987942][i],45)
 }
 return [grass,yellow,pink,litter].map(model)
}

// Rasterise an inexpensive planting mask from the *actual* triangle stream,
// not a guessed set of rectangular lawns. This keeps ground cover off kerbs,
// paths, buildings, pools and the stadium, without per-frame polygon queries.
function plantingMask(f,u,world){
 const w=2700,h=2200,ox=950,oz=930,mask=new Uint8Array(w*h)
 for(let i=0;i<world.count*20;i+=20){
  const k=u[i+16]
  if(k===1||(k>=5&&k<15))continue
  const ax=f[i]+ox,az=f[i+2]+oz,bx=f[i+5]+ox,bz=f[i+7]+oz,cx=f[i+10]+ox,cz=f[i+12]+oz
  const x0=max(0,floor(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)))
  const z0=max(0,floor(min(az,bz,cz))),z1=min(h-1,floor(max(az,bz,cz)))
  if(x0>x1||z0>z1)continue
  if(z1-z0<=1||x1-x0<=1){
   for(let z=z0;z<=z1;z++)mask.fill(1,w*z+x0,w*z+x1+1)
   continue
  }
  // Scan each 1 m horizontal slab, conservatively clipping its three edges.
  for(let z=z0;z<=z1;z++){
   let l=w,r=-1
   edge(ax,az,bx,bz);edge(bx,bz,cx,cz);edge(cx,cz,ax,az)
   function edge(x,y,X,Y){
    if(min(y,Y)>z+1||max(y,Y)<z)return
    const t=Y===y?0:(z-y)/(Y-y),t1=Y===y?1:(z+1-y)/(Y-y)
    const a=x+(X-x)*max(0,min(1,t)),b=x+(X-x)*max(0,min(1,t1))
    l=min(l,a,b);r=max(r,a,b)
   }
   if(r>=l)mask.fill(1,w*z+max(x0,floor(l)),w*z+min(x1,floor(r))+1)
  }
 }
 // The second bit marks leaf fall and a sheltered understory under canopies.
 for(const [,x,,z,H,width] of world.instances){
  if(H<3)continue
  const rad=min(9,H*width*.45)
  for(let iz=max(0,floor(z+oz-rad));iz<=min(h-1,z+oz+rad);iz++){
   const d=iz+.5-z-oz,span=sqrt(max(0,rad*rad-d*d))
   for(let ix=max(0,floor(x+ox-span));ix<=min(w-1,x+ox+span);ix++)mask[iz*w+ix]|=2
  }
 }
 return (x,z)=>mask[(floor(z)+oz)*w+floor(x)+ox]
}

function undergrowth(world,at,groundModels){
 const tiles=new Map(),size=6
 // Outside the levelled core the DEM sampler is bilinear, whereas the GPU
 // sees two flat triangles per 40 m cell. Seat small blades on those planes.
 function surface(x,z){
  const X=floor(x/40)*40,Z=floor(z/40)*40,a=(x-X)/40,b=(z-Z)/40
  const y0=world.ground(X,Z),y1=world.ground(X+40,Z+40)
  return y0*(1-max(a,b))+y1*min(a,b)+abs(a-b)*
   (a>b?world.ground(X+40,Z):world.ground(X,Z+40))
 }
 function make(i,j){
  const r=random(Math.imul(i,2654435761)^Math.imul(j,1597334677)^259117)
  const rows=[]
  for(let n=0;n<220;n++){
   const x=(i+r())*size,z=(j+r())*size,bits=at(x,z)
   if(bits&1)continue
   const patch=sin(x*.71+z*.48)*sin(z*.55-x*.33)
   const seed=r(),az=seed*turn,flower=patch>.44&&r()<.055,litter=(bits&2)&&r()<.067
   const type=litter?3:flower?(sin(x*.13-z*.24)>.55?2:1):0
   const H=litter?.075+r()*.06:flower?.24+r()*.18:(.122+.076*r())*(.88+patch*.42)
   rows.push(type,x,surface(x,z)+.003,z,H,.85+.34*r(),cos(az),sin(az),seed,r())
  }
  return new Float32Array(rows)
 }
 return (cam,q,frustum)=>{
  // Clip-map tiles are stable in world space. Quality changes density, never
  // the positions of retained clumps; the cache stays bounded on long walks.
  const range=[13,20,27,37][q],density=[.39,.65,.85,1][q]
  if(cam.y-world.ground(cam.x,cam.z)>range+3)return
  const ix=floor(cam.x/size),iz=floor(cam.z/size),r=ceil(range/size)
  if(tiles.size>480)for(const [key,tile] of tiles){
   if(abs(tile.x-ix)>r+1||abs(tile.z-iz)>r+1)tiles.delete(key)
  }
  for(let z=iz-r;z<=iz+r;z++)for(let x=ix-r;x<=ix+r;x++){
   const X=(x+.5)*size,Z=(z+.5)*size
   if(!frustum(X,world.ground(X,Z),Z,5.5))continue
   const key=x+z*2048
   let tile=tiles.get(key)
   if(!tile){tile={x,z,data:make(x,z)};tiles.set(key,tile)}
   const a=tile.data
   for(let i=0;i<a.length;i+=10){
    const dx=a[i+1]-cam.x,dy=a[i+2]-cam.y,dz=a[i+3]-cam.z
    const t=(dx*dx+dy*dy+dz*dz)/(range*range)
    const coverage=1-.81*t-a[i+9]/density
    if(t>=1||coverage<=0)continue
    // Scale newly visible shoots out of the soil instead of popping full
    // height at the distance where their random density threshold crosses.
    const h=a[i+4]*min(1,(1-t)*3,coverage*8)
    add(groundModels[a[i]],a[i+1],a[i+2],a[i+3],h,a[i+5],a[i+6],a[i+7],a[i+8])
   }
  }
 }
}

export function groves(world,api){
 const n=(world.count+world.templates)*20,offset=api.address(-1)
 const f=new Float32Array(api.memory.buffer,offset,n),u=new Uint32Array(f.buffer,offset,n)
 const near=world.meshes.map(([first,end])=>original(f,u,first,end))
 const middle=[],far=[],ground=verge()
 for(let i=0;i<10;i++){
  middle.push(crown(near[i*3].vertices,i+5))
  far.push(distant(i+5))
 }
 ground.forEach(m=>m.ground=true)
 const models=[...near,...middle,...far,...ground]
 const meadows=undergrowth(world,plantingMask(f,u,world),ground)
 const cells=new Map(),r=random(597),size=48
 for(const row of world.instances){
  const [id,x,y,z,H,width,c,s,range]=row
  const tx=floor(x/size),tz=floor(z/size),key=tx+tz*2048
  let tile=cells.get(key)
  if(!tile){
   tile={x:(tx+.5)*size,z:(tz+.5)*size,y0:Infinity,y1:-Infinity,p:[]}
   cells.set(key,tile)
  }
  tile.y0=min(tile.y0,y);tile.y1=max(tile.y1,y+H*1.25)
  tile.p.push(id,x,y,z,H,width,c,s,range*range,r())
 }
 const tiles=[...cells.values()]
 for(let tile of tiles){
  tile.p=new Float32Array(tile.p)
  tile.y=(tile.y0+tile.y1)*.5
  tile.radius=51+(tile.y1-tile.y0)*.5
 }
 function visible(cam,q,tanX,tanY,pass='main'){
  for(let m of models)m.count=0
  const shadow=pass==='shadow',reflection=pass==='reflection'
  const c=cos(cam.yaw),s=sin(cam.yaw),cp=cos(cam.pitch),sp=sin(cam.pitch)
  const mx=sqrt(1+tanX*tanX),my=sqrt(1+tanY*tanY)
  const radius=(cam.shadowRadius||0)+50
  // An aerial camera can be more than a kilometre from the centre. Expand
  // its budget so the campus does not become a treeless island during flight.
  const altitude=shadow||reflection?0:max(0,cam.y-world.ground(cam.x,cam.z)-70)
  const reach=min(1350,altitude*1.65)
  const farLimit=reflection?[400,540,660,825][q]:[560,730,920,1190][q]+reach
  const zoom=min(1.65,max(1,.53/(tanY||1)))
  const close=shadow?(radius>200?0:46):reflection?0:[45,70,100,139][q]*zoom
  const mid=shadow?(radius>200?18:175):reflection?[82,105,125,147][q]:[120,177,240,320][q]*zoom
  const far2=farLimit*farLimit
  function frustum(x,y,z,r){
   const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z
   if(shadow)return abs(dx)<=radius+r&&abs(dz)<=radius+r
   const along=c*dx+s*dz,depth=cp*along+sp*dy
   return depth>-r&&abs(c*dz-s*dx)<depth*tanX+r*mx&&abs(cp*dy-sp*along)<depth*tanY+r*my
  }
  for(const tile of tiles){
   const dx=tile.x-cam.x,dz=tile.z-cam.z
   if(!shadow&&dx*dx+dz*dz>(farLimit+tile.radius)**2)continue
   if(!frustum(tile.x,tile.y,tile.z,tile.radius))continue
   const a=tile.p
   for(let i=0;i<a.length;i+=10){
    const id=a[i],x=a[i+1],y=a[i+2],z=a[i+3],H=a[i+4],w=a[i+5]
    const dx=x-cam.x,dy=y+H*.5-cam.y,dz=z-cam.z,d2=dx*dx+dz*dz
    if(!shadow&&(d2>far2||(d2>a[i+8]&&(id>=21||!reach||d2>(sqrt(a[i+8])+reach)**2))))continue
    if(!frustum(x,y+H*.5,z,H*(.51+w*.44)))continue
    const d=shadow?d2:d2+dy*dy,seed=a[i+9],kind=floor(id/3)
    const scale=(.90+.20*seed)*(kind>=7?.43:min(1.25,.72+H*.035))
    const m=d<(close*scale)**2?near[id]:d<(mid*scale)**2?middle[kind]:far[kind]
    add(m,x,y,z,H,w,a[i+6],a[i+7],seed)
   }
  }
  if(pass==='main')meadows(cam,q,frustum)
  return models.filter(m=>m.count)
 }
 return {models,visible}
}
