import {sportsAtlas} from './sports.js'
import {graphics,residenceGraphics} from './graphics.js'
import {plantAtlas} from './botany.js'
// Surface atlas, generated botanical cutouts and façades. All textures have mip chains.
export function random(seed=39014){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const TAU=Math.PI*2
function botanical(g,k){
 const r=random(k*706),palm=k===10||k===11,shrub=k>=12;
 const leaf=(x,y,rx,ry,angle,col)=>{
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);g.fill();
 }
 function branch(x,y,u,v,w,c){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
 }
 g.lineCap='round'
 if(palm){
  const h=k===10?140:173
  for(let y=512;y>h;y-=2){
   let t=(y-h)/(512-h),x=255+10*Math.sin(t*3.14)
   branch(x-1,y,x+1,y-1,10+t*7,'hsl(30 21% '+(24+r()*20)+'%)')
   branch(x-4,y,x-4,y-1,3,'#ad9c7a')
  }
  for(let n=0;n<21;n++){
   let a=(n+1)*2.4,w=112+r()*103,l=50+r()*130,tip=r()*150+45;
   let X=t=>256+Math.cos(a)*t*w, Y=t=>h-l*t+tip*t*t+Math.sin(a)*t*73;
   let b=20+n*.54+r()*6
   for(let j=1;j<45;j++){
    let t=j/45,x=X(t),y=Y(t)
    branch(X(t-.023),Y(t-.023),x,y,2.8-t*2,'#7f8335')
    let h=(.7+.35*r())*(44*Math.sin(Math.PI*t)+5)
    for(let s of [-1,1])branch(x,y,x+h*(Math.cos(a)*.39+Math.sin(a)*s*.72),y+h*(1+s*.57+.45*Math.sin(a)),1+r()*1.72,'hsl('+(77+19*r())+' 51% '+(b+r()*13)+'%)')
   }
  }return
 }
 const narrow=k===8,flowers=k===9||k===13||k===14;
 let bunches=[],hue=k===5?90:k===6?73:k===7?104:k===8?89:85;
 const radius=narrow?77:shrub?240:209
 function twig(x,y,px,py,d){
  const u=(x+px)*.5+(r()-.5)*29,v=(y+py)*.5;
  branch(x,y,u,v,d,'#51452e');branch(u,v,px,py,d*.7,'#4c422d')
  branch(x-d*.25,y,u-d*.24,v,d*.26,'#86745b')
 }
 let top=shrub?255:narrow?100:164,root=shrub?472:350;
 twig(256,508,245,root,shrub?11:19)
 for(let i=0;i<(shrub?145:108);i++){
  let a=r()*TAU,rr=Math.sqrt(r()),tx=253+Math.cos(a)*radius*rr,ty=(shrub?276:narrow?211:190)+Math.sin(a)*top*rr*.9
  let u=245+(tx-245)*.51,v=root+(ty-root)*.46
  if(i<22)twig(249,root+46*r(),u,v,4+r()*7)
  twig(u,v,tx,ty,1.4+r()*2.8)
  bunches.push([tx,ty,r()])
 }
 for(let [x,y,rr] of bunches.sort((a,b)=>b[1]-a[1])){
  let size=(narrow?25:41)*(.7+rr*.65),light=16+rr*13+(300-y)*.039
  for(let j=0;j<140;j++){
   let a=r()*TAU,l=Math.sqrt(r())*size,dx=Math.cos(a)*l,dy=Math.sin(a)*l*.81
   let h=hue+r()*17-7,b=light-dy*.35+10*r()-3-dx*.09
   let f=flowers&&r()<(k===9?.20:.35)&&dy<-3
   leaf(x+dx,y+dy,1.4+r()*6,1.2+r()*3.5,r()*TAU,f?'hsl('+(k===14?38:k===13?338:10)+' 82% '+(48+20*r())+'%)':'hsl('+h+' '+(26+r()*30)+'% '+b+'%)')
  }
 }
}
export async function textures(api) {
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
 function save(k){
  let {width:w,height:h}=canvas
  new Uint8ClampedArray(api.memory.buffer,api.address(k),w*h*4).set(g.getImageData(0,0,w,h).data)
  if(k>=0)api.mipmaps(k)
 }
 await Promise.all([[-2,'sky'],[1,'aerial_grass_rock'],[3,'asphalt_02'],[4,'concrete_pavement_02'],[15,'grass_path_2']].map(async ([id,name])=>{
   let pic=new Image();pic.src='media/'+name+'.jpg';await pic.decode()
   canvas.width=pic.width;canvas.height=pic.height;g.drawImage(pic,0,0);save(id)
 }))
 canvas.width=canvas.height=512;let r=random(6);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 // Keep reflections and interior blinds independent of the facade layout seed.
 const detail=random(731)
 function pane(x,y,w,h){
  const light=g.createLinearGradient(x,y,x,y+h)
  light.addColorStop(0,'#09162788');light.addColorStop(.24,'#b0d8ef30')
  light.addColorStop(.72,'#14374e12');light.addColorStop(1,'#07141d75')
  rect(x,y,w,h,light)
  rect(x,y,2,h,'#0c192b80');rect(x+w-1,y,1,h,'#d0ecff56')
  if(detail()<.4){
   const limit=h*(.15+.53*detail())
   for(let d=2;d<limit;d+=4)rect(x+2,y+d,w-4,2,'#dfded82e')
  }
 }
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  let t=r()*8+(r()<.12?16:0),X=x*64,Y=y*64;
  rect(X,Y,64,64,'rgb('+(23+t)+','+(69+t)+','+(98+t)+')')
  pane(X+2,Y+2,62,62)
  rect(X,Y,2,64,'#233f54');rect(X,Y,64,2,'#304457')
  rect(X+2,Y+2,1,61,'#5e8697');rect(X+2,Y+2,61,1,'#52718a')
  if(r()<.23)rect(X+4,Y+3,59,7+r()*34,'rgba(165,191,198,.09)')
 }
 save(2)
 plantAtlas(g,save,random)
 for(let k=5;k<15;k++){g.clearRect(0,0,512,512);botanical(g,k);save(k)}
 // Thin repeated fronts of PODs, residences and medical blocks
 for(let k=16;k<=19;k++){
  rect(0,0,512,512,k===17?'#eae4d8':'#f3f3ed')
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   let x=i*85.33,y=j*128
   rect(x,y,86,1,'#6c60551a')
   rect(x,y+1,86,1,'#ffffff66')
   if(k===16){
    if(r()<.2)continue
    let w=r()<.46?29:62,Y=r()<.4?30:72
    rect(x+11,y+Y-3,w+4,25,'#c3c2bd')
    rect(x+13,y+Y,w,19,r()<.5?'#303b43':'#415661')
    pane(x+13,y+Y,w,19)
    rect(x+15+w*.48,y+Y,2,19,'#d8d9cf')
   }else if(k===17){
    rect(x,y,86,114,'#a3a29e');rect(x,y+7,86,96,'#727a7b')
    rect(x+13,y+13,33,84,'#37464e');rect(x+53,y+28,25,45,r()<.4?'#494039':'#253d4b')
    pane(x+13,y+13,33,69);pane(x+53,y+28,25,45)
    rect(x,y,7,128,'#f4f2ef');rect(x,y+82,85,25,'#e1dfd6')
    for(let l=0;l<7;l++)rect(x+8+l*11,y+67,1.5,18,'#d7d3ce')
    rect(x,y+66,85,3,'#dfded7');rect(x,y+109,85,5,'#a6a4a1')
   }else{
    let w=k===19?27:55
    rect(x+10,y+26,w+4,66,'#afada9')
    rect(x+12,y+30,w,60,r()<.25?'#405664':'#253e4a')
    pane(x+12,y+30,w,60)
    rect(x+9,y+96,w+8,5,'#50493b30');rect(x+9,y+101,w+8,3,'#50493b14')
    rect(x+8,y+90,w+8,2,'#fffefa')
    rect(x+13+w/2,y+30,2,60,'#d5d3ce');rect(x+12,y+45,w,2,'#dedddc')
    rect(x+8,y+92,w+8,4,'#c5c6c3')
   }
  }save(k)
 }
 function sign(id,text,color='#f5f0e9',ink='#253950'){
  rect(0,0,512,512,color);g.save();g.scale(1,8);g.font='bold 42px Arial';g.textAlign='center';g.fillStyle=ink;g.textBaseline='middle';g.fillText(text,256,34,486);g.restore();save(id)
 }
 sign(20,'LEARNING RESOURCE CENTER');sign(21,'ABHINANDAN BHAWAN');sign(22,'IIT INDORE','#213347','#f7f5e7');sign(23,'NALANDA AUDITORIUM')
 sign(24,'CENTRAL DINING HALL');sign(25,'POD 1');sign(26,'LECTURE HALL COMPLEX')
 sign(28,'VINDHYACHAL GUEST HOUSE')
 sign(29,'HEALTH CENTRE');sportsAtlas(g);save(30)
 graphics(g,save)
 residenceGraphics(g,save,random(710))
}
