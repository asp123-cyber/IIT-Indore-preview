// GLSL ES 3.00. X east, Y up, Z south. All passes share the same camera basis.
const head=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
precision highp sampler2DShadow;
uniform vec3 eye, rightDir, upDir, forwardDir, sun;
uniform vec2 slope;
uniform float seconds, nearClip;
float projectedDepth(float z){return z*(1.+nearClip/3000.)-2.*nearClip;}
float linearDepth(float z){return nearClip/(1.+nearClip/6000.-z);}
uniform int light, quality;
uniform mat4 localSun, wideSun;
float sat(float x){return clamp(x,0.,1.);}
float pow5(float x){float a=x*x;return a*a*x;}
`
const quad=head+`
out vec2 uv;
void main(){
 uv=vec2(gl_VertexID==1?2.:0., gl_VertexID==2?2.:0.);
 gl_Position=vec4(uv*2.-1.,1.,1.);
}`
const atmosphere=`
uniform sampler2D panorama;
vec3 sky(vec3 ray,bool disk){
 float h=max(0.,ray.y);
 vec2 p=vec2(atan(ray.z,ray.x)*.15915494+.506,1.-asin(min(.99999,h))*.63662);
 // Two wind speeds and cloud scales, anchored to the sphere instead of the screen.
 vec3 photo=textureLod(panorama,p+vec2(seconds*.000065,0.),0.).rgb;
 vec3 upper=textureLod(panorama,vec2(p.x+.326+seconds*.000112,p.y*.68+.27),1.).rgb;
 float warm=light==1?1.:0.,night=light==2?1.:0.;
 float align=max(dot(ray,sun),0.);
 float rim=pow(align,7.),halo=1./(1.+173.*(1.-align));
 float t=smoothstep(0.,.82,pow(h,.64));
 vec3 top=mix(vec3(.035,.39,.82),vec3(.105,.37,.73),warm);
 vec3 horizon=mix(vec3(.91,.964,1.),vec3(1.,.784,.594),warm);
 vec3 low=mix(vec3(.37,.806,1.),vec3(.52,.79,.984),warm);
 if(light==2){top=vec3(.061,.082,.243);low=vec3(.328,.365,.655);horizon=vec3(1.,.514,.423);}
 vec3 air=mix(mix(horizon,low,smoothstep(.0,.40,t)),top,smoothstep(.15,1.,t));
 float density=smoothstep(-.22,1.12,(photo.r-photo.b+.31)*2.32+(photo.r-.55)*1.39);
 float thick=smoothstep(-.12,1.04,(upper.r-upper.b+.26)*2.65+(upper.r-.68)*1.35);
 float layer=thick*smoothstep(.045,.30,h)*(1.-smoothstep(.4,.92,h));
 float lit=smoothstep(.5,1.04,photo.r*.71+photo.g*.29);
 vec3 base=mix(vec3(.525,.68,.89),vec3(.57,.56,.711),warm);
 vec3 edge=mix(vec3(1.05,1.06,1.06),vec3(1.109,.961,.852),warm);
 base=mix(base,vec3(.232,.202,.432),night);
 edge=mix(edge,vec3(.925,.505,.508),night);
 vec3 clouds=mix(base,edge,lit)+vec3(.12,.078,.028)*rim;
 air=mix(air,mix(base,edge,upper.r),layer*.27);
 air=mix(air,clouds,density*smoothstep(-.035,.105,h)*.96);
 air+=rim*mix(vec3(.145,.1,.05),vec3(.264,.083,.014),warm)*(1.-density*.58);
 air+=halo*vec3(.49,.263,.073)*(1.-.8*night);
 if(disk)air+=vec3(1.,.87,.59)*(1.-smoothstep(.000109,.000195,1.-align))*(1.-.75*night);
 return air;
}`
const shadow=`
uniform sampler2DShadow nearMap, farMap;
uniform vec2 texel;
float pcf(sampler2DShadow map,vec3 uv,float span){
 float v=texture(map,uv);
 if(quality>0){
  v=.2*(v+texture(map,uv+vec3(.45,1.,0)*span)+texture(map,uv-vec3(.45,1.,0)*span)
      +texture(map,uv+vec3(1.,-.45,0)*span)+texture(map,uv-vec3(1.,-.45,0)*span));
 }
 return v;
}
float border(vec3 uv){vec3 d=abs(uv*2.-1.);return smoothstep(.82,.99,max(d.x,max(d.y,d.z)));}
float visibility(vec3 p,vec3 normal){
 vec4 point=vec4(p+normal*.035+sun*.038,1.);
 vec3 a=(localSun*point).xyz*.5+.5;
 vec3 b=(wideSun*point).xyz*.5+.5;
 float fade=border(a),end=border(b);
 float fine=1.,wide=1.;
 if(fade<1.)fine=pcf(nearMap,a,texel.x*1.48);
 if(fade>0.&&end<1.)wide=pcf(farMap,b-vec3(0,0,.00009),texel.y*1.05);
 return mix(fine,mix(wide,1.,end),fade);
}`
function vertex(plants,depth){
 return head+`
 layout(location=0)in vec3 position;
 layout(location=1)in vec2 st;
 layout(location=2)in vec3 pigment;
 layout(location=3)in vec2 material;
 layout(location=4)in vec4 root;
 layout(location=5)in vec4 shape;
 uniform mat4 shadowVP;
 out vec2 uv;
 out vec3 pos, color, habit;
 out float tone;
 flat out int kind;
 void main(){
   kind=int(material.x);
   tone=abs(material.y);
   uv=st;color=pigment;
   vec3 p=position;
   habit=vec3(0.);
   ${plants?`
     float t=seconds;
     float phase=dot(root.xz,vec2(.145,.112))+shape.w*5.3+t*1.32;
     float gust=sin(phase)*.011+sin(phase*2.24)*.0045;
     if(kind>=42)gust=kind==45?0.:gust*8.;
     else if(kind>=33)gust+=.005*sin(t*3.21+phase+p.x*15.+p.z*13.+p.y*4.);
     p.xz=mat2(shape.y,shape.z,-shape.z,shape.y)*p.xz*shape.x+p.y*p.y*gust*vec2(1.,.43);
     habit=vec3(p.y,shape.w,p.x*.54+p.z*.82);
     p=p*root.w+root.xyz;`:''}
   pos=p;
   ${depth?'gl_Position=shadowVP*vec4(p,1.);':`
     vec3 v=p-eye;
     float z=dot(v,forwardDir);
     gl_Position=vec4(dot(v,rightDir)/slope.x,dot(v,upDir)/slope.y,projectedDepth(z),z);
   `}
 }`
}
const input=head+`
in vec2 uv;
in vec3 pos, color, habit;
in float tone;
flat in int kind;
uniform sampler2DArray atlas;
bool cutout(int k){return (k>=5&&k<=14)||(k>=33&&k<=35);}
`
const depthFS=input+`
void main(){
 if(cutout(kind)&&texture(atlas,vec3(uv,float(kind))).a<.39)discard;
}`
const surface=input+atmosphere+shadow+`
uniform sampler2DArray relief;
uniform sampler2D pools,reflected;
uniform vec2 viewport;
uniform float mirrorY;
uniform bool mirror;
out vec4 pixel;
vec3 materialNormal(vec3 n,vec2 xy,vec2 st){
 vec3 a=dFdx(pos),b=dFdy(pos);
 vec2 s=dFdx(st),t=dFdy(st);
 vec3 u=cross(b,n),v=cross(n,a);
 vec3 T=u*s.x+v*t.x,B=u*s.y+v*t.y;
 float f=inversesqrt(max(max(dot(T,T),dot(B,B)),1.e-15));
 return normalize(n-(T*xy.x+B*xy.y)*f);
}
// Trowbridge-Reitz distribution, Schlick Fresnel and Smith masking.
float highlight(vec3 N,vec3 V,float rough,float f0){
 vec3 H=normalize(sun+V);
 float nv=max(dot(N,V),.025),nl=sat(dot(N,sun)),nh=sat(dot(N,H));
 float a=rough*rough,b=a*a,d=nh*nh*(b-1.)+1.;
 float k=(rough+1.)*(rough+1.)*.125;
 float g=nl/(nl*(1.-k)+k)/(nv*(1.-k)+k);
 float F=f0+(1.-f0)*pow5(1.-sat(dot(V,H)));
 return min(2.4,b*F*g/(12.56637*d*d+.00001));
}
void main(){
 int k=kind;
 vec3 V=eye-pos;
 float distanceToEye=length(V);V/=distanceToEye;
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 if(dot(n,V)<0.)n=-n;
 if(k==54){
  float edge=pow5(1.-sat(dot(V,n)));
  vec3 gleam=sky(reflect(-V,n),true);
  float sheen=1.-smoothstep(.01,.085,abs(uv.x+.38*uv.y-.68));
  pixel=vec4(.695*mix(vec3(.70,.85,.92),gleam,.64),.08+.32*edge+.07*sheen);
  return;
 }
 bool leaf=cutout(k),blade=k>=42&&k<=45,wood=k==32,grass=k==1,glass=k==2;
 bool stone=k==0&&color.r>.56;
 vec2 st=stone?vec2(pos.x*.23+pos.z*.21,pos.y*.33+pos.z*.064):uv;
 bool signboard=(k>=20&&k<=30&&k!=27)||(k>=37&&k<=40)||k==48||k==53;
 vec4 paint=texture(atlas,vec3(st,float(stone?36:clamp(k,0,53))),signboard?-3.2:leaf?-.46:-.31);
 if(mirror&&pos.y<mirrorY+.025)discard;
 if(leaf&&paint.a<.395)discard;
 vec3 albedo=color;
 if(k!=31&&!blade&&(k!=0||stone))albedo*=paint.rgb;
 bool inset=k>=16&&k<=19&&paint.g<.395;
 bool metal=k==52||(k==0&&all(lessThan(abs(color-vec3(180.,190.,194.)/255.),vec3(.001))));
 float rough=glass?.14:inset?.23:metal?.32:k==46?.41:k==51?.48:.69;
 if(leaf){
  albedo/=max(.78,paint.a);
  float orange=step(.035,albedo.r-albedo.g);
  // Species-level hue and crown shading persist through the three mesh levels.
  float tint=habit.y-.5;
  albedo*=mix(vec3(.905+tint*.41,.91,.97-tint*.46),vec3(1.13,.81,.99),orange);
  albedo+=mix(vec3(.013,.018,.074),vec3(.05,.018,.032),orange);
  n=normalize(vec3(.28+habit.z,.83+habit.x,-.29+habit.z)+n*.24);
  rough=.76;
 }
 if(blade){n=normalize(vec3(.11,.97,.15)+n*.21);albedo*=.63+.44*tone;}
 if(grass){
  vec3 macro=texture(atlas,vec3(uv*.107+vec2(.23,.41),1.)).rgb;
  float patchiness=smoothstep(.22,.54,macro.g+.055*sin(pos.x*.104+pos.z*.073));
  albedo=albedo*vec3(.89,1.17,.82)+vec3(.007,.024,.067);
  albedo*=mix(vec3(.76,.87,1.),vec3(1.37,1.12,.88),patchiness);
  albedo=mix(albedo,vec3(.304,.472,.249),smoothstep(90.,1050.,distanceToEye)*.57);
 }
 if(!metal&&(stone||grass||wood||k==3||k==4||k==15||glass)&&distanceToEye<185.&&!mirror){
  int layer=stone?5:wood?4:grass?0:glass?1:k==3?2:3;
  vec3 m=texture(relief,vec3(st,float(layer))).rgb;
  float fade=1.-smoothstep(92.,185.,distanceToEye);
  n=materialNormal(n,(m.rg-.5)*fade,st);
  rough=mix(rough,m.b,fade);
 }
 float night=light==2?1.:0.,gold=light==1?1.:0.;
 float nl=max(dot(n,sun),0.);
 float lit=visibility(pos,n);
 float loft=n.y*.5+.5;
 vec3 skyLight=mix(vec3(.22,.34,.52),vec3(.285,.355,.567),gold);
 vec3 bounce=mix(vec3(.254,.208,.155),vec3(.303,.24,.241),gold);
 vec3 ambient=mix(bounce,skyLight,loft);
 vec3 sunlight=mix(vec3(1.01,.96,.831),vec3(1.37,.944,.536),gold);
 float occlusion=1.;
 if(leaf){
  float crown=smoothstep(.18,.94,habit.x+.13*habit.z);
  float scatter=pow(sat(-dot(sun,V)),4.);
  nl=(.36+.55*nl)*(.56+.55*crown);
  ambient+=vec3(.012,.042,.033);
  sunlight+=vec3(.53,.39,.14)*scatter;
  occlusion=(.33+.74*crown)*(.61+.55*tone);
 }else if(!grass&&!blade){
  occlusion=.81+.19*smoothstep(.05,2.7,pos.y);
  if(k==0)occlusion*=.77+.23*smoothstep(.1,.64,n.y+.56);
 }
 vec3 radiance=albedo*albedo*(ambient*occlusion+sunlight*(nl*lit)*occlusion);
 if(!leaf&&!blade&&!grass&&k!=31&&!mirror)
    radiance+=sunlight*highlight(n,V,rough,glass?.075:.032)*lit;
 if(inset&&!mirror&&distanceToEye<150.){
  vec3 reflectedSky=sky(reflect(-V,n),false);
  float fresnel=.055+.24*pow5(1.-sat(dot(n,V)));
  radiance+=reflectedSky*reflectedSky*fresnel*(1.-smoothstep(85.,150.,distanceToEye))*smoothstep(.12,.31,paint.g);
 }
 if(glass){
  vec3 refl=reflect(-V,n);
  float edge=pow5(1.-sat(dot(V,n)));
  vec3 env=sky(refl,true);
  env=mix(vec3(.082,.219,.245)+vec3(.08,.12,.112)*smoothstep(-.23,.03,refl.y),env,smoothstep(-.02,.177,refl.y+.065));
  float frame=smoothstep(.182,.266,paint.g);
  float strength=(.113+.49*edge+.115*smoothstep(1.,19.,pos.y))*frame;
  radiance=mix(radiance*vec3(.53,1.27,1.62),env*env*vec3(.31,.72,.99),strength);
 }
 if(signboard)radiance=albedo*albedo*(.81+.14*lit);
 if(light==2){
  radiance*=vec3(.178,.225,.398);
  bool pane=glass||(k==41&&paint.g<.395)||(k>=16&&k<=19&&paint.g<.395);
  if(pane){
   vec2 grid=uv*(glass?vec2(8.):vec2(6.,4.));
   vec2 section=floor(grid);
   float rand=fract(sin(dot(section,vec2(14.123,61.41)))*4521.357);
   vec2 span=abs(fract(grid)-.5);
   float edge=glass?1.-smoothstep(.42,.5,max(span.x,span.y)):1.;
   float shade=mix(.46,1.,smoothstep(.06,.77,fract(grid.y)));
   if(rand>.622)radiance+=mix(vec3(1.19,.567,.164),vec3(.69,.88,.91),step(.918,rand))*
      (.44+.47*rand)*smoothstep(.105,.31,paint.g)*edge*shade;
  }
  if(pos.y<5.&&k!=31){
   vec2 uvPool=(pos.xz+vec2(940.5,836.5))/2048.;
   float pool=texture(pools,uvPool).r*(1.-smoothstep(1.,5.,pos.y));
   radiance+=vec3(.89,.51,.17)*(albedo*albedo+.027)*pool;
  }
  if(k==38||k==39)radiance+=albedo*albedo*1.12;
  if(k==37)radiance+=albedo*albedo*.29;
  if(k==31)radiance=vec3(2.4,1.63,.75);
 }
 // Diffuse light from the ceiling panels. A reserved tone range marks indoor surfaces.
 if(!leaf&&!blade&&tone>1.10&&k!=31){
  float fill=(.47+.14*loft)*(.8+.2*smoothstep(.66,1.28,pos.y));
  radiance+=albedo*albedo*vec3(1.,.92,.83)*fill*(night>.5?.98:.76);
 }
 // Soft ceiling and sky reflections on stainless lift doors and handrails.
 if(metal&&!mirror){
  vec3 R=reflect(-V,n);
  float band=smoothstep(-.12,.32,R.y)+.42*pow5(sat(1.-abs(R.y-.36)));
  float edge=pow5(1.-sat(dot(n,V)));
  radiance+=vec3(.73,.86,1.)*(.065+.17*edge)*band*(tone>1.10?1.:1.-.72*night);
 }
 float density=mix(.00133,.00185,gold)/(1.+max(0.,abs(eye.y)-43.)*.0097);
 float fog=1.-exp(-distanceToEye*density);
 fog=mix(fog,1.,smoothstep(1830.,3160.,distanceToEye));
 vec3 air=mix(vec3(.629,.822,.99),vec3(.805,.681,.708),gold);
 if(light==2)air=vec3(.482,.407,.634);
 air+=vec3(.21,.118,.008)*pow(sat(dot(-V,sun)),6.);
 vec3 result=mix(sqrt(max(radiance,vec3(0.))),air,fog);
 if(k==46&&!mirror&&mirrorY>.5&&abs(pos.y-mirrorY)<.025){
  vec2 hit=gl_FragCoord.xy/viewport;
  hit.y=1.-hit.y;
  vec3 image=texture(reflected,hit).rgb/.695;
  float polish=(color.r<.75?.48:.125)*smoothstep(.54,.83,paint.g);
  result=mix(result,image,polish*(1.-.68*sat(V.y)));
 }
 pixel=vec4(result*.695,1.);
}`
const skyFS=head+atmosphere+`
in vec2 uv;
out vec4 pixel;
void main(){
 vec2 a=(2.*uv-1.)*slope;
 pixel=vec4(.695*sky(normalize(forwardDir+rightDir*a.x+upDir*a.y),true),1.);
}`

const waterFS=input+atmosphere+shadow+`
uniform sampler2D reflected,bed,waves;
uniform vec2 viewport;
uniform bool hasMirror;
out vec4 pixel;
vec2 swell(vec2 p){
 float t=seconds;
 vec2 a=texture(waves,p*vec2(.021,.041)+t*vec2(.008,-.015)).rg;
 vec2 b=texture(waves,mat2(.035,.008,-.008,.085)*p+t*vec2(-.012,.033)+.07*a).gb;
 vec2 c=texture(waves,p*vec2(.072,.188)+t*vec2(.032,-.051)+.15*b).br;
 return (a-.5)*.63+(b-.5)*.76+(c-.5)*.65;
}
void main(){
 vec2 p=pos.xz,screen=gl_FragCoord.xy/viewport;
 vec3 V=normalize(eye-pos);
 float d=length(eye-pos);
 vec2 ripple=swell(p);
 float scale=mix(1.,.28,smoothstep(44.,235.,d));
 vec3 N=normalize(vec3(ripple.x*.224*scale,1.,ripple.y*.329*scale));
 vec2 turn=vec2(dot(N,rightDir),dot(N,vec3(forwardDir.x,0.,forwardDir.z)));
 float cosine=sat(dot(N,V));
 float fresnel=.28+.64*pow(1.-cosine,2.39);
 float shore=kind==-1?smoothstep(37.,44.,length(p-vec2(114.9,-112.8))):.26;
 vec3 ray=reflect(-V,N);
 vec3 image;
 if(hasMirror&&kind==-1){
  vec2 hit=vec2(screen.x,1.-screen.y)+vec2(.17,.384)*turn;
  image=texture(reflected,clamp(hit,.003,.997)).rgb/.695;
 }else image=sky(ray,true);
 vec2 bend=clamp(screen-turn*.17,.001,.999);
 vec3 floorColor=texture(bed,bend).rgb/.695;
 vec3 sand=texture(atlas,vec3(p*.16+turn*.86,4.)).rgb;
 float caustic=abs(ripple.x+ripple.y*.75+.07*sin(p.x*4.-seconds));
 float caustics=(1.-smoothstep(.0,.036,caustic))*(.175+.825*shore);
 vec3 aqua=mix(vec3(.051,.351,.43),vec3(.074,.662,.661),cosine);
 aqua=mix(aqua,floorColor*vec3(.21,.61,.68)+sand*vec3(.07,.16,.2),.16);
 aqua=mix(aqua,sand*vec3(.86,.91,.73),shore*.73);
 float vis=visibility(pos,vec3(0.,1.,0.));
 aqua=(aqua+caustics*vec3(.29,.335,.218))*(.64+.36*vis);
 if(light==2)aqua*=vec3(.37,.46,.62);
 vec3 col=mix(aqua,image*vec3(.964,1.,1.),fresnel);
 float shine=sat(dot(ray,sun));
 float path=pow(shine,102.)*.31+pow(shine,1470.)*1.22;
 float glitter=smoothstep(.22,.35,ripple.x+ripple.y*.55);
 path+=glitter*(.19+.84*pow(sat(dot(normalize(ray.xz),normalize(sun.xz))),66.));
 col+=vec3(1.,.849,.536)*vis*path;
 pixel=vec4(col*.695,1.);
}`
// Gather bright samples and integrate occlusion along the view-space ray to the sun.
const glowFS=head+shadow+`
in vec2 uv;
uniform sampler2D scene,zBuf;
uniform vec2 solar,delta;
uniform float shafts;
out vec4 pixel;
void main(){
 vec3 bloom=vec3(0.);
 float scatter=0.;
 for(int i=0;i<12;i++){
  float t=float(i);
  vec2 p=uv+vec2(cos(2.4*t),sin(2.4*t))*delta*(2.+t*1.29);
  vec3 L=texture(scene,p).rgb;
  bloom+=L*smoothstep(.559,.84,dot(L,vec3(.27,.63,.1)));
 }
 if(shafts>0.){
  vec2 dir=solar-uv;
  float jitter=fract(dot(gl_FragCoord.xy,vec2(.75488,.56984)));
  for(int i=0;i<24;i++){
   float s=(float(i)+jitter)*.031;
   vec2 p=uv+dir*s;
   scatter+=step(.99998,texture(zBuf,p).r)*(1.-s);
  }
  scatter*=shafts*.046/(1.+7.*dot(dir,dir));
  if(quality>=2){
   // Integrate direct light through 3D shadow volumes up to the visible surface.
   vec2 xy=(uv*2.-1.)*slope;
   vec3 ray=forwardDir+xy.x*rightDir+xy.y*upDir;
   float range=min(122.,linearDepth(texture(zBuf,uv).r));
   float source=0.;
   for(int i=0;i<16;i++){
    float d=(float(i)+jitter)*range*.0625;
    vec3 test=(localSun*vec4(eye+ray*d,1.)).xyz*.5+.5;
    source+=mix(texture(nearMap,test),.67,border(test))*exp(-d*.012);
   }
   scatter+=source*range*.00049*shafts;
  }
 }
 pixel=vec4(bloom/12.,scatter);
}`
const postFS=head+`
in vec2 uv;
uniform sampler2D scene,zBuf,glow;
uniform vec2 delta;
out vec4 pixel;
float luma(vec3 c){return dot(c,vec3(.25,.62,.13));}
float depth(vec2 p){return linearDepth(texture(zBuf,p).r);}
vec3 antialias(vec3 center){
 float a=luma(texture(scene,uv-delta).rgb);
 float b=luma(texture(scene,uv+vec2(delta.x,-delta.y)).rgb);
 float c=luma(texture(scene,uv+vec2(-delta.x,delta.y)).rgb);
 float d=luma(texture(scene,uv+delta).rgb);
 float lo=min(min(a,b),min(c,d)),hi=max(max(a,b),max(c,d));
 if(hi-lo<.044)return center;
 vec2 dir=vec2(c+d-a-b,a+c-b-d);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.033),-5.,5.)*delta;
 vec3 pair=.5*(texture(scene,uv+dir*.167).rgb+texture(scene,uv-dir*.167).rgb);
 vec3 full=.5*pair+.25*(texture(scene,uv+dir*.5).rgb+texture(scene,uv-dir*.5).rgb);
 float z=luma(full);
 return mix(center,(z<lo||z>hi)?pair:full,.73);
}
float occlusion(){
 float z=depth(uv);
 if(z>190.||quality==0)return 1.;
 // At walking distances a broad kernel leaves halos on thin grilles and furniture.
 float radius=clamp(.45/(z*delta.y),2.5,mix(5.,15.,smoothstep(4.,18.,z)));
 float sum=0.;
 for(int i=0;i<4;i++){
  float a=float(i)*2.4;
  vec2 off=vec2(cos(a),sin(a))*delta*radius*(.4+.18*float(i));
  float a1=z-depth(uv+off),a2=z-depth(uv-off);
  vec2 rise=vec2(a1,a2);
  float bias=z*.0016+.018;
  vec2 tap=smoothstep(vec2(bias),vec2(.14+bias),rise)*(1.-smoothstep(vec2(.57),vec2(2.1),rise));
  sum+=(tap.x+tap.y)*smoothstep(.01,.092,a1+a2);
 }
 return 1.-sum*mix(.035,.067,smoothstep(4.,18.,z));
}
void main(){
 vec3 c=antialias(texture(scene,uv).rgb)*occlusion()/.695;
 vec4 lightField=texture(glow,uv);
 c+=lightField.rgb*(light==2?.32:.115)+lightField.a*vec3(.167,.1,.032);
 // Filmic shoulder and cool toe, applied after combining both render passes.
 c=max(vec3(0.),(c-.36)*1.073+.36);
 c=mix(vec3(luma(c)),c,1.07);
 c+=vec3(.009,.028,.052)*(1.-smoothstep(.07,.47,luma(c)));
 vec3 over=max(vec3(0.),c-.79);
 c=min(c,vec3(.79))+.228*(1.-exp(-over*4.55));
 vec2 v=uv-.5;
 c*=1.-.51*pow(dot(v,v),2.);
 pixel=vec4(c,1.);
}`
const motesVS=head+`
out vec3 tint;
out float fade;
out float angle;
float rand(float n){return fract(sin(n)*4137.181);}
void main(){
 float id=float(gl_VertexID)+1.;
 float a=rand(id*3.14),t=seconds;
 bool petal=gl_VertexID%7==0;
 vec3 p=vec3(rand(id*1.33)*38.+.47*t+sin(t*.57+id),mod(22.*rand(id*5.124)-(petal?.64:0.)*t,22.)+.4*sin(t+a*11.),a*38.+.12*t+sin(id+t*.52));
 p.xz=mod(p.xz-eye.xz+19.,38.)-19.;p.y-=eye.y;
 float z=dot(p,forwardDir);
 gl_Position=vec4(dot(p,rightDir)/slope.x,dot(p,upDir)/slope.y,projectedDepth(z),z);
 gl_PointSize=clamp((petal?48.:16.)/max(1.,z),1.42,13.);
 fade=smoothstep(1.5,3.,z)*(1.-smoothstep(10.,19.,length(p)))*(.55+.4*sin(id+t*1.3));
 tint=petal?(a>.5?vec3(1.,.48,.51):vec3(.99,.57,.14)):vec3(1.,.968,.685);
 angle=petal?id+t*.72:0.;
}`
const motesFS=head+`
in vec3 tint;in float fade;in float angle;out vec4 pixel;
void main(){
 vec2 p=gl_PointCoord-.5;
 if(angle!=0.)p.y=dot(p,vec2(sin(angle),cos(angle)))*1.77;
 pixel=vec4(tint*.738,fade*(1.-smoothstep(.19,.5,length(p))));
}`
function particleSource(fountain){
 return head+`
 layout(location=0) in vec3 position;
 uniform vec3 fountain;
 out vec3 tint;
 out float alpha;
 void main(){
  vec3 p=position;
  ${fountain?`
    float id=float(gl_VertexID),seed=fract(id*.61803399);
    float t=fract(seed+seconds*.79);
    float a=mod(id,12.)*.523599;
    bool center=mod(id,16.)<3.;
    float radius=center?.56*t:4.28*(1.-t*.79);
    vec2 spray=vec2(sin(id*61.13),cos(id*17.23))*(.021+.21*t);
    p.xz=fountain.xy+vec2(cos(a),sin(a))*radius+spray;
    p.y=.52+4.*t*(1.-t)*(center?5.6+.68*sin(id):2.68+.25*cos(id));
    tint=light==2?mix(vec3(.31,.67,1.),vec3(.99,.39,.7),.5+.5*sin(a*3.)):vec3(.68,.88,.98);
    alpha=light==2?.46:.285;
  `:`
    p+=normalize(eye-p)*.39;
    tint=vec3(1.,.665,.27);alpha=.89;
  `}
  vec3 v=p-eye;float d=dot(forwardDir,v);
  gl_Position=vec4(dot(v,rightDir)/slope.x,dot(v,upDir)/slope.y,projectedDepth(d),d);
  gl_PointSize=clamp(${fountain?'62.':'1120.'}/max(1.,d),${fountain?'1.4,5.':'6.,95.'});
  alpha*=1.-smoothstep(145.,232.,d);
 }`
}
const spark=head+`
in vec3 tint;
in float alpha;
out vec4 pixel;
void main(){
 float d=length(gl_PointCoord-.5);
 pixel=vec4(tint,alpha*(.12/(.075+6.*d*d))*(1.-smoothstep(.12,.5,d)));
}`
export const shaders={
 lanterns:[particleSource(false),spark],jets:[particleSource(true),spark],
 terrain:[vertex(false,false),surface],trees:[vertex(true,false),surface],
 solids:[vertex(false,true),depthFS],canopy:[vertex(true,true),depthFS],
 sky:[quad,skyFS],water:[vertex(false,false),waterFS],
 glow:[quad,glowFS],post:[quad,postFS],motes:[motesVS,motesFS]
}
