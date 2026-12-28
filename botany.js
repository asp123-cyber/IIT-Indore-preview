// Local-space plant meshes. A seed describes a branching habit, not a placement.
// Pass the shared seeded random generator explicitly.
const {sin,cos,PI,sqrt,hypot}=Math,turn=2*PI
export function nursery(api,tri,quad,count,random,meshes){
 for(let kind=5;kind<=14;kind++)for(let variant=0;variant<3;variant++){
  const first=count(),id=3*(kind-5)+variant,r=random(8021+47*id)
  const bush=kind>=12,slim=kind===8,palm=kind===10||kind===11
  const pigment=([0xdce1bd,0xead694,0x9dc195,0xc9ed99,0xe5eaab,0xdaef97,0xb3ee9b,0xb6dfb6,0xdcfbbc,0xffefad])[kind-5]
  // Rotate each taper's ring into the plane perpendicular to the stem.
  function taper(a,b,rad,end,N=5){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz)
   let az=Math.atan2(dz,dx),s=sin(az),c=cos(az)
   function ring(p,r,j){
    let x=cos(turn*j/N)*r,z=sin(turn*j/N)*r
    return [p[0]-s*x+c*dy/len*z,p[1]-hypot(dx,dz)/len*z,p[2]+c*x+s*dy/len*z]
   }
   for(let j=0;j<N;j++){
    let a0=turn*(j+.5)/N
    quad(ring(b,end,j),ring(b,end,j+1),ring(a,rad,j+1),ring(a,rad,j),palm?0xffebca:0xfff5eb,32,.46+.42*sin(a0+az),2/N,Math.min(4,len/(rad*6)))
   }
  }
  // Branch tips carry overlapping bent sprays, open at the edges and dense at the base.
  function spray([x,y,z],radius){
   let base=r()*turn,light=.63+r()*.37
   for(let j=0;j<5;j++){
    let a=base+j*2.40,l=radius*(.8+r()*.5),w=l*(.59+r()*.24)
    const blade=(t,m,h)=>[x+l*t*cos(a)-w*m*sin(a),y+h*l,z+l*t*sin(a)+w*m*cos(a)]
    let h=.12+r()*.8-j*.22,ink=kind===9||kind===13||kind===14?34:33
    let low=blade(-.24,0,-.22),left=blade(.5,-1,h*.47),right=blade(.5,1,h*.47),tip=blade(1.23,0,h-.23),ridge=blade(.44,0,.26+h*.6)
    let color=ink===34?0xfff6ee:pigment
    const fan=[ [...low,.5,1],[...left,0,.5],[...tip,.5,0],[...right,1,.5] ]
    for(let m=0;m<4;m++)tri(fan[m],fan[(m+1)%4],[...ridge,.5,.5],color,ink,light*(.77+.12*h+.21*r()))
   }
  }
  let base=[0,-.013,0],shoulder=[(r()-.5)*.055,palm?.74:bush?.14:slim?.235:.31,(r()-.5)*.055],thick=palm?.015:bush?.024:.021
  let ankle=[0,.054,0]
  taper(base,ankle,thick*1.8,thick*1.11,9);taper(ankle,shoulder,thick*1.15,thick*.75,9)
  for(let i=0;i<6;i++){
   let a=i*1.047+r()*.36,L=.05+r()*.055
   taper([0,.087,0],[cos(a)*L,-.004,sin(a)*L],thick*.74,.002,4)
  }
  if(palm){
   for(let j=0;j<22;j++){
    let a=j*2.4,L=.21+j*.008+r()*.071,h=.34+r()*.1-j*.027
    function pt(t,m){
     let f=.006+.071*sin(t*3.14)
     return [shoulder[0]+L*t*cos(a)-m*f*sin(a),shoulder[1]+t*h+t*(1-t)*.59-Math.abs(m)*f*.65,shoulder[2]+L*t*sin(a)+m*f*cos(a)]
    }
    for(let s of [-1,1])for(let k=0;k<5;k++){
     let a=k/5,b=(k+1)/5,uv=(t,m)=>[...pt(t,m),Math.abs(m)*.997,t*.995]
     let c=uv(a,0),d=uv(a,s),e=uv(b,s),f=uv(b,0)
     tri(c,d,e,pigment,35,.86+s*.11);tri(c,e,f,pigment,35,.86+s*.11)
    }
   }
  }else{
   // F -> F[+F][-F], with species-dependent reach and apical dominance.
   function fork(p,az,reach,rise,width,order){
    let q=[p[0]+cos(az)*reach,p[1]+rise,p[2]+sin(az)*reach]
    taper(p,q,width,width*.56,order===2?6:4)
    if(!order){spray(q,(bush?.236:slim?.093:kind===6?.161:.14)*(.81+r()*.42));return}
    for(let s of [-1,1])fork(q,az+s*(.49+r()*.94),reach*(.51+r()*.45),rise*(.46+r()*.39),width*.64,order-1)
   }
   let n=bush?9:slim?13:10
   for(let j=0;j<n;j++){
    let t=j/(n-1),az=j*2.399+r()*.55,k=slim?.046:bush?.197:kind===6?.19:.154
    let p=shoulder
    if(slim){
     p=[shoulder[0],.235+t*.53,shoulder[2]]
     if(j===0)taper(shoulder,[p[0],.845,p[2]],.016,.004)
    }
    fork(p,az,k*sqrt(1.02-t)*(.83+r()*.29),slim?.067+r()*.04:(bush?.096:.106)+t*(bush?.22:.151)+r()*.04,thick*.62,bush?1:2)
   }
  }
  meshes[id]=[first,count()]
  api.mesh(id,first,count())
 }
}
// Alpha coverage and small surface perturbations are generated once at load time.
export function plantAtlas(g,save,random){
 let r=random(755)
 for(let k=33;k<=34;k++){
  g.clearRect(0,0,512,512)
  for(let i=0;i<920;i++){
   let a=r()*turn,d=sqrt(r()),x=256+230*d*cos(a),y=256+228*d*sin(a)
   if(Math.abs(x-256)+Math.abs(y-256)>230+r()*43)continue
   let H=101+(r()-.5)*43,S=30+r()*33,L=22+26*r()+(415-y)*.047
   let flower=k===34&&r()<.46&&y<330
   if(flower){H=340+r()*33;S=85;L=53+r()*28}
   g.save();g.translate(x,y);g.rotate(a+(r()-.5)*2.7)
   let l=7+r()*17,w=l*(.32+r()*.29)
   for(let m of [-1,1]){
    g.fillStyle='hsl('+H+' '+S+'% '+(L+m*4)+'%)'
    g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(1,m*w*1.62,l,0);g.fill()
   }
   g.restore()
  }
  save(k)
 }
 g.clearRect(0,0,512,512)
 for(let j=0;j<48;j++){
  let y=j*10.8,b=19+r()*25
  g.fillStyle='hsl('+(77+r()*32)+' 52% '+b+'%)'
  g.beginPath();g.moveTo(0,y-5);g.lineTo(510-r()*104,y+44+r()*30);g.lineTo(0,y+7);g.fill()
 }
 g.fillStyle='#ac9b58';g.fillRect(0,0,10,512);save(35)
 for(let k of [32,36]){
  let data=g.createImageData(512,512),v=data.data
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   let i=(y*512+x)*4,grain=(r()-.5)*18,f=x+3*sin(y*.074+x*.11)+5*sin(y*.021+x*.043)
   let ridge=sin(.29*f)+.44*sin(f*.85)+.3*sin(1.51*f)
   let a=k===32?ridge*15+grain:grain*.44+2*sin(y*.18)*sin(x*.41)
   v[i]=(k===32?121:245)+a;v[i+1]=(k===32?98:244)+a;v[i+2]=(k===32?78:239)+a;v[i+3]=255
  }
  g.putImageData(data,0,0);save(k)
 }
}
