import {random} from './materials.js'
// Project seeds in a wrapped volume. The software depth attachment hides motes
// behind trunks, walls and the ground. This overlay does not need a scene redraw.
export function drift(canvas,api){
 const layer=document.createElement('canvas')
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
 canvas.after(layer)
 const g=layer.getContext('2d'),r=random(728),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const particles=Array.from({length:236},(_,i)=>[r()*48,r()*23,r()*48,r()*6.28,i%13===0?2:i%11===0?1:0])
 const {floor,sin,cos,abs,min,max}=Math,wrap=t=>t-48*floor(t/48+.5)
 let last=-500,blank=true
 return (cam,focus,time,light,active)=>{
  const w=canvas.width,h=canvas.height
  if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;blank=true}
  if(!active||cam.y>29||reduced.matches){
   if(!blank)g.clearRect(0,0,w,h)
   blank=true;return
  }
  if(time-last<.034)return
  last=time;blank=false
  let depth=new Float32Array(api.memory.buffer,api.address(-4),w*h)
  const c=cos(cam.yaw),s=sin(cam.yaw),cp=cos(cam.pitch),sp=sin(cam.pitch)
  g.clearRect(0,0,w,h)
  for(let [a,b,d,t,k] of particles){
   let x=wrap(a+.42*time+sin(time*.67+t)-cam.x),z=wrap(d+.11*time+sin(t+time*.37)-cam.z)
   let altitude=k?(b+23-(time*.63)%23)%23:b+.5*sin(time*.73+t)
   let y=altitude-cam.y,range=c*x+s*z,forward=cp*range+sp*y
   if(forward<1.3||forward>24)continue
   let scale=focus/forward,u=w*.5+scale*(c*z-s*x),v=h*.5-scale*(cp*y-sp*range)
   if(u<0||u>=w||v<0||v>=h||depth[floor(v)*w+floor(u)]>1/forward)continue
   let radius=min(7,max(.54,k?.043*scale:.011*scale))
   let brightness=.54+.28*sin(time*1.82+t)
   g.globalAlpha=brightness*min(1,(24-forward)/4,altitude*.8,(forward-1.3)*.6)*(light===2?.61:1)
   g.fillStyle=k===2?'#ffb1ba':k?'#d9bb5c':'#fffbd1'
   g.beginPath();g.ellipse(u,v,radius,k?radius*(.2+.45*abs(sin(t+time*2))):radius,t+time*.87,0,6.284);g.fill()
   if(!k&&brightness>.77){
    g.globalAlpha*=.17;g.beginPath();g.arc(u,v,radius*3.7,0,6.284);g.fill()
   }
  }
  g.globalAlpha=1
 }
}
