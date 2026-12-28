import {frame} from './layout.js'
const {sin,cos,PI}=Math
export const chalk=0xf8f6ec
export const iron=0x29373e
export const aluminium=0xb4bec2
export const oak=0xac6837
export const slate=0x535c60
// Reusable local-space drawings. All props, including signs, are depth tested in both renderers.
export function kit(lib,site){
 const {at,point:P,a}=site
 const B=(x,y,z,w,h,d,col=chalk,k=0,r=0,u=0,v=0)=>{
  const [X,Z]=at(x,z);lib.box(X,y,Z,w,h,d,col,k,a+r,u,v)
 }
 const floor=(x,z,w,d,y,col,k=0,u,v)=>lib.plane(...at(x,z),w,d,y,col,k,a,u,v)
 const solid=(x,z,w,d,h)=>lib.collider(...at(x,z),w,d,h,a)
 const C=(x,y,z,r,h,col,n=8,k=0)=>{let [X,Z]=at(x,z);lib.cyl(X,y,Z,r,h,col,n,k)}
 const rod=(p,q,w,col=iron)=>lib.beam(P(...p),P(...q),w,col)
 const Q=(p,q,r,s,col,k=0,l=.83)=>lib.quad(P(...p),P(...q),P(...r),P(...s),col,k,l)
 function face(x,y,z,w,h,col,k=0,region=[0,0,512,512],light=.9){
  let [u,v,U,V]=region
  const p=(i,j)=>[...P(x+(i-.5)*w,y+(1-j)*h,z),((i?U-2:u+2))/512,((j?V-2:v+2))/512]
  const A=p(0,0),b=p(1,0),c=p(1,1),d=p(0,1)
  lib.tri(A,b,c,col,k,light);lib.tri(A,c,d,col,k,light)
 }
 const sub=(x,z,rot)=>kit(lib,frame(...at(x,z),a+rot))
 const plant=(x,y,z,h=.85,pot=0x994d35)=>{
  C(x,y,z,.19,.27,pot,7);C(x,y+.25,z,.21,.061,pot,7)
  lib.tree(...at(x,z),h,12,1.05,y+.29)
 }
 const lamp=(x,z)=>lib.lamp(...at(x,z))
 return {site,B,C,P,Q,rod,sub,face,solid,floor,plant,lamp,at,lib}
}
export function cycle(K,x,z,a,tint,y=.15){
 const {Q,rod,B,face}=K.sub(x,z,a)
 for(let s of [-1,1]){
  const rim=(i,r)=>[s*.52+cos(i*PI/8)*r,y+.338+sin(i*PI/8)*r,0]
  for(let i=0;i<16;i++){
   Q(rim(i,.34),rim(i+1,.34),rim(i+1,.302),rim(i,.302),0x1c2022)
   if(i%2===0)Q(rim(i,.31),rim(i+.1,.31),rim(i+.1,-.31),rim(i,-.31),aluminium)
  }
 }
 const A=[-.52,y+.34,0],b=[-.15,y+.83,0],c=[.03,y+.28,0],d=[.37,y+.8,0],e=[.52,y+.34,0]
 for(let [p,q] of [[A,b],[A,c],[b,c],[b,d],[c,d],[d,e],[d,[.33,y+1.02,0]]])rod(p,q,.036,tint)
 B(-.16,y+.87,0,.26,.07,.13,iron);B(.33,y+1.02,0,.06,.048,.45,iron)
 face(.02,y+.22,.03,.15,.15,slate)
}
export function rack(K,x,z,n,dir=0){
 const k=K.sub(x,z,dir)
 k.B(0,.16,.48,n*.77,.08,.08,slate)
 for(let i=0;i<n;i++){
  const a=(i-(n-1)*.5)*.77
  cycle(k,a,Math.sin(i)*.16,1.37+.14*Math.sin(i*9),[0x2e494b,0xb63225,iron,0x105681,0xf0b537][i%5])
 }
 k.solid(0,0,n*.74,1.65,1.16)
}
