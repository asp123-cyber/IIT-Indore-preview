import {halls} from './layout.js'
// Shared 512 px sheets fit the original CPU and WebGL texture budget.
export function graphics(g,save){
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const type=(t,x,y,w,h,c,font='bold',face='Arial, "Liberation Sans", "DejaVu Sans", "Noto Sans Devanagari", "Nirmala UI", "Mangal", sans-serif')=>{
  g.font=font+' '+h+'px '+face;g.textAlign='center';g.textBaseline='middle'
  g.fillStyle=c;g.fillText(t,x,y,w)
 }
 const white='#fffdf2',blue='#064978',red='#c02937',ink='#192b35'
 // One repeated two-tone kerb replaces thousands of individual paving faces.
 fill(0,0,512,512,'#393a39');fill(0,0,256,512,'#fff9eb');save(27)
 fill(0,0,512,512,'#f6f3e9')
 for(const h of halls){
  const y=64*h.slot
  type(h.hi,256,y+19,486,26,'#214833')
  type(h.name,256,y+47,486,27,'#343736')
 }
 save(37)
 const header=(j,title,line,bg,fg,accent)=>{
  const y=j*100
  fill(0,y,512,100,bg);fill(8,y+92,496,3,accent)
  type(title,256,y+36,464,58,fg,'900')
  type(line,256,y+77,468,18,accent)
 }
 header(0,'YEVLE   •   येवले','A M R U T T U L Y A     /     C H A I',white,'#ac2135','#732c27')
 header(1,'A-S CANTEEN','T E A     /     S N A C K S     /     M E A L S',blue,white,'#aaddf3')
 header(2,'FRESH JUICE','F R U I T    •    S H A K E S    •    L A S S I','#166659',white,'#ffd075')
 header(3,'KATHI ROLLS','W R A P S     &     R O L L S','#962c20','#ffebad',white)
 header(4,'SANDWICHES','G R I L L E D     T O     O R D E R','#f6bf53',ink,'#803424')
 save(38)
 fill(0,0,512,512,ink)
 type("Domino’s",303,67,378,83,white,'900')
 g.save();g.translate(66,64);g.rotate(Math.PI/4);fill(-32,-55,64,110,white)
 fill(-28,-51,56,49,red);fill(-28,2,56,49,'#058aba')
 disc(0,-26,7,white);disc(-13,15,7,white);disc(13,38,7,white);g.restore()
 fill(0,128,512,128,'#211e1a');type('NESCAFÉ',256,195,460,88,white,'900')
 fill(0,256,512,128,'#fdf5dc');type('Amul',256,306,395,100,'#d51e31','bold','Georgia,serif')
 type('M I L K     •     I C E   C R E A M',256,365,440,21,blue)
 fill(0,384,512,128,'#253e40');type('JUICILICIOUS Café',256,447,472,55,'#e2cea1','bold','Georgia,serif')
 save(39)
 // Left half is the lit snack cabinet. Each row has its own packaging and price strip.
 fill(0,0,512,512,ink);fill(0,0,256,512,'#2b6591')
 fill(6,6,244,414,'#c1cac5');fill(12,13,177,400,'#17222b')
 const colours=['#ca3126','#ffad17','#178f68','#fed53f','#cd6223','#813467','#2d82ce']
 for(let j=0;j<6;j++){
  for(let i=0;i<7;i++){
   const x=26+i*25,y=59+j*64
   g.save();g.translate(x,y);g.rotate(Math.sin(j*7+i)*.1)
   fill(-10,-31,20,43,colours[(i*2+j*5)%7])
   if(j>3){fill(-7,-39,14,10,'#b3c4d0');fill(-5,-41,10,5,white)}
   fill(-9,-29,3,38,'#ffffff40');disc(0,-12,7,'#ffedbc')
   type(['GO','BITS','POP'][i%3],0,-11,15,7,ink)
   fill(-8,5,16,2,white);g.restore()
  }
  fill(12,73+j*64,177,7,'#c1d4de')
 }
 fill(192,93,56,312,'#83b53c');fill(196,104,48,105,ink);fill(199,108,42,95,'#b9e7ff')
 type('go',218,42,48,34,'#56851e');type('grab',218,68,51,25,blue)
 fill(0,420,256,92,'#8ab534');fill(38,435,180,61,red);fill(42,439,172,53,ink);type('PUSH',128,468,150,31,white)
 fill(256,0,256,160,'#894e37');fill(263,7,242,146,'#1c5354')
 for(let i=0;i<7;i++){
  const x=273+(i%4)*55,y=i<4?18:87
  fill(x,y,48,58,i===1?'#ffe093':i===4?'#b4d7e1':white)
  fill(x+4,y+8,40,4,i%2?red:ink)
  for(let j=0;j<6;j++)fill(x+5,y+18+j*5,24+(j*13)%16,1,'#576373')
  disc(x+24,y+3,2,red)
 }
 type('SECURITY',384,189,234,32,white)
 fill(256,216,256,56,'#262e29');type('MENU   •   ORDER HERE',347,244,170,19,'#ffde89')
 fill(438,216,74,56,'#084485');type('ATM',475,244,66,29,'#ffffff')
 fill(256,272,256,56,'#063a79')
 fill(265,280,40,40,'#ec2435');fill(273,288,24,24,white);fill(279,294,12,12,blue)
 type('HDFC BANK',407,301,185,31,white)
 fill(256,328,256,56,'#382219');type('GCEC  CAFÉ',384,356,231,36,'#ffce73')
 fill(256,384,128,128,'#c61532');disc(320,439,51,'#fff4dc')
 type('KitKat',320,442,98,33,red,'italic bold')
 type('Have a break',320,501,113,12,white)
 fill(384,384,128,128,'#15476a');type('PIZZA',448,404,115,28,white)
 disc(448,460,41,'#c05c32');disc(448,460,34,'#fac771')
 for(let i=0;i<16;i++)disc(448+Math.cos(i*2.4)*7*Math.sqrt(i),460+Math.sin(i*2.4)*7*Math.sqrt(i),4,i%2?'#a02a18':'#3c7837')
 save(40)
 // BH07, four storeys by six bays with barred windows, olive and graphite reveals.
 fill(0,0,512,512,'#f7f2e7')
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const x=i*512/6,y=j*128
  fill(x,y,86,1,'#d9d6ce')
  fill(x+14,y+36,55,63,'#c5beb1');fill(x+17,y+30,52,64,i<3?'#93a442':'#5a5753')
  fill(x+20,y+33,46,58,white);fill(x+22,y+36,42,52,['#253342','#354250','#303d41'][(j*5+i)%3])
  for(let t=0;t<8;t++)fill(x+22,y+39+t*6,42,1,'#8d9393')
  fill(x+42,y+35,2,54,white);fill(x+20,y+45,45,2,white)
 }
 save(41)
}

// VSB finishes. The same procedural sheets feed the WebGL and software renderers.
export function residenceGraphics(g,save,r){
 g.save()
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const line=(x,y,u,v,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 const text=(label,x,y,size,w,c='#fff9ed')=>{
  g.font='bold '+size+'px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(label,x,y,w)
 }
 const grad=(x,w,...colors)=>{
  const a=g.createLinearGradient(x,0,x+w,0)
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c))
  return a
 }
 rect(0,0,512,512,'#dedbd4')
 const tile=g.getImageData(0,0,512,512)
 for(let i=0;i<tile.data.length;i+=4){
  const k=r(),x=(i/4%512)*Math.PI/256,y=Math.floor(i/2048)*Math.PI/256
  const grain=k<.042?-31:k>.93?18:(r()-.5)*18
  const v=grain+3*Math.sin(x+2*y+Math.sin(5*x-y))+2*Math.sin(3*x-4*y)
  for(let j=0;j<3;j++)tile.data[i+j]+=v
 }
 g.putImageData(tile,0,0)
 for(let i=0;i<512;i+=256){
  rect(i,0,2,512,'#38353264');rect(0,i,512,2,'#38353264')
 }
 for(const i of [0,256]){
  rect(i+2,0,2,512,'#ffffff8a');rect(0,i+2,512,2,'#ffffff8a')
  rect(i+253,0,3,512,'#63574722');rect(0,i+253,512,3,'#63574722')
 }
 save(46)
 rect(0,0,512,512,'#edbd57')
 for(let i=0;i<512;i+=128){
  rect(i,0,2,512,'#c38835')
  for(let j=0;j<4;j++){
   const y=22+j*128
   rect(i+10,y+4,110,57,'#b97d31')
   rect(i+8,y,110,56,'#ffe898')
   rect(i+8,y+6,106,50,grad(i+8,106,'#ffde83','#ffcf66','#f4b741'))
   rect(i+13,y+52,96,3,'#d69439')
  }
 }
 save(47)
 // Furniture fronts, study equipment, TV and guard's monitor.
 rect(0,0,512,512,'#1b2832')
 for(const x of [4,100]){
  rect(x,4,93,398,grad(x,96,'#cb531a','#ff902e','#e16a20'))
  rect(x,8,92,3,'#ffbe6f')
  for(let i=0;i<5;i++)rect(x+22,32+i*8,48,3,'#9b4319')
  const h=x===4?78:110
  rect(h,170,8,46,'#6b351b');rect(h,169,6,43,'#f5e1c6')
  disk(h+3,229,4,'#392d27')
 }
 rect(202,0,310,182,grad(202,310,'#265985','#75c3b8','#f7c58f'))
 disk(418,58,31,'#ffecba')
 for(let j=0;j<3;j++)for(let x=202;x<512;x++){
  const y=110+24*j+17*Math.sin(x*.032+j*7)+8*Math.sin(x*.078)
  rect(x,y,1,182-y,['#677493','#275777','#112d45'][j])
 }
 rect(202,188,310,208,'#101a23')
 for(let i=0;i<12;i++){
  const x=205+i%4*77,y=191+Math.floor(i/4)*68
  rect(x,y,74,65,['#ced7d2','#d9d1ba','#bbc7c0'][i%3])
  for(let s of [0,1]){
   const a=x+s*73
   line(a,y,a+(1-s*2)*30,y+25,2,'#878e86')
   line(a,y+64,a+(1-s*2)*30,y+36,3,'#58646a')
   rect(a+(1-s*2)*9,y+16,(1-s*2)*8,34,i%2?'#81463b':'#3a4d5c')
  }
  rect(x+28,y+23,18,18,'#495c68');disk(x+6,y+6,2,'#fc4b45')
  text('CAM '+(i+1),x+28,y+59,7,34)
 }
 // Direction plates at each half-landing, seen facing the return wall.
 for(let i=0;i<6;i++){
  const x=i%2*155,y=406+Math.floor(i/2)*35
  rect(x,y,155,35,'#154549')
  rect(x+48,y+6,1,23,'#719493');rect(x+106,y+6,1,23,'#719493')
  text('↓ '+(i||'G'),x+25,y+18,21,37)
  text('VSB',x+77,y+18,16,44,'#ffe0a2')
  text((i+1)+' ↑',x+130,y+18,21,37)
 }
 rect(315,406,194,104,'#eac17c')
 for(let x=324;x<510;x+=13)for(let y=414;y<505;y+=13)disk(x,y,4,'#b57524')
 save(48)
 rect(0,0,512,512,'#e2b180')
 for(let i=0;i<320;i++){
  const x=r()*512,a=2+8*r()
  g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+a,100,x-a,300,x,512)
  g.lineWidth=1+r()*4;g.strokeStyle=r()<.5?'#7235161a':'#fff3d41c';g.stroke()
 }
 save(49)
 rect(0,0,512,512,'#fdfaf6')
 for(let i=0;i<512;i+=4){
  rect(i,0,1,512,'#42342e16');rect(0,i,512,1,'#47393013')
 }
 for(let y of [28,46,454,472])rect(0,y,512,7,'#71645e48')
 save(50)
 rect(0,0,512,512,'#f6f2e9')
 for(let j=0;j<512;j+=128){
  rect(0,j,512,2,'#b3ac9e')
  rect(0,j+2,512,3,'#ffffffdc');rect(0,j+124,512,4,'#6457441a')
  for(const i of [0,256]){
   rect(i,j,2,128,'#b3ac9e');rect(i+2,j+2,3,122,'#ffffffde')
   rect(i+5,j+5,251,119,grad(i,256,'#796b5809','#ffffff5a','#7869500d'))
  }
 }
 save(51)
 rect(0,0,512,512,'#33393d')
 for(const x of [9,258]){
  rect(x,6,245,502,grad(x,245,'#898e90','#e2e2db','#bebdb5','#959d9e'))
  for(let i=0;i<2100;i++)rect(x+r()*212,r()*499+7,32,1,'#ffffff10')
  rect(x,9,3,494,'#f7f2e7')
  rect(x+239,6,6,502,'#343b4166')
  rect(x,6,245,16,'#20283222');rect(x,494,245,14,'#282c3040')
 }
 save(52)
 rect(0,0,512,512,'#433331')
 text('विश्वेश्वरैया छात्रावास    Visvesvaraya Hall of Residence',256,32,25,480)
 rect(0,66,256,256,'#774128');rect(10,76,236,236,'#f2d59a')
 for(const i of [-1,1])for(const j of [-1,1]){
  disk(128+109*i,194+109*j,10,'#242526')
  disk(128+86*i,194+86*j,9,'#b7312c')
  line(128+86*i,194+76*j,128-86*i,194+76*j,1.3,'#784331')
  line(128+76*i,194+86*j,128+76*i,194-86*j,1.3,'#784331')
 }
 disk(128,194,35,'#9b5232');disk(128,194,32,'#f6ddac');disk(128,194,10,'#bd3726')
 rect(260,66,252,256,'#eee8df')
 for(let x=292;x<512;x+=63)for(let y=98;y<322;y+=64){
  disk(x,y,29,'#756c64');disk(x,y,26,'#f4efe9')
  rect(x-4,y-30,8,60,'#f4efe9');rect(x-30,y-4,60,8,'#f4efe9')
 }
 rect(0,326,512,186,'#183d41')
 ;['VSB    /    WEST WING','VSB    /    EAST WING','VISVESVARAYA    •    COMMON ROOM','LIFTS     ↑        STAIRS     →'].forEach((label,i)=>text(label,256,350+46*i,28,471))
 save(53)
 g.restore()
}
