// 바다·길·하늘·사람을 그리는 셰이더. 좌표는 미터이고 해수면이 y=0, 길바닥이 y=-DEEP 이다.
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;
uniform vec3 uCam;uniform vec4 uLook;uniform vec2 uLens;uniform float uTime,uOpen,uWide;uniform sampler2D uNoise;
const float DEEP=6.5;const vec3 SUN=normalize(vec3(.03,.15,-1.));
float sat(float v){return clamp(v,0.,1.);}
vec4 lens(vec3 p){p-=uCam;p.xz=mat2(uLook.x,uLook.y,-uLook.y,uLook.x)*p.xz;p.yz=mat2(uLook.z,uLook.w,-uLook.w,uLook.z)*p.yz;
 return vec4(p.x*uLens.x,p.y*uLens.y,(-p.z*1.0004-.2),-p.z);}
float half_(float z){float far=sat((uOpen*330.-(14.-z)-14.)/70.);far=far*far*(3.-2.*far);
 return min(uOpen,1.6)*far*(uWide+.45*sin(z*.21)+.55*sin(z*.083+1.3)+.2*sin(z*.6+2.));}
float wave(vec2 p){float t=uTime;return .34*sin(p.x*.22+p.y*.13+t*.7)+.24*sin(-p.x*.31+p.y*.27+t*.95)+.13*sin(p.x*.8+p.y*.55-t*1.5)+.09*sin(p.x*.35-p.y*1.15+t*1.9);}
vec2 slope(vec2 p){float t=uTime;vec2 g=.34*cos(p.x*.22+p.y*.13+t*.7)*vec2(.22,.13)+.24*cos(-p.x*.31+p.y*.27+t*.95)*vec2(-.31,.27)+.13*cos(p.x*.8+p.y*.55-t*1.5)*vec2(.8,.55)+.09*cos(p.x*.35-p.y*1.15+t*1.9)*vec2(.35,-1.15);return g;}
float rise(float w){return 1.5*smoothstep(0.,2.2,w);}
`
const SKY=`
vec3 haze(vec3 d){float s=max(dot(normalize(vec3(d.x,max(d.y,0.),d.z)),SUN),0.);return mix(vec3(.62,.83,.86),vec3(1.,.86,.66),pow(s,6.))+vec3(1.,.62,.26)*pow(s,60.)*.22;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(haze(d),vec3(.13,.50,.70),1.-exp(-y*2.1));float s=max(dot(d,SUN),0.);
 return c+vec3(1.,.86,.6)*(smoothstep(.9991,.9995,s)*1.2+pow(s,700.)*.7+pow(s,60.)*.16);}
vec3 veil(vec3 c,vec3 p){vec3 v=p-uCam;float d=length(v);return mix(haze(v/d),c,exp(-max(d-14.,0.)*.0125));}
`
export const SEA_V=HEAD+`
layout(location=0) in vec2 a;out vec3 vP;out vec4 vK;
void main(){
 float side=float(gl_InstanceID)*2.-1.,z=uCam.z+9.-(exp(a.y*3.25)-1.)*11.,w=half_(z),on=smoothstep(0.,1.4,w),up=rise(w),q=min(a.x/.34,1.),out_=max(a.x-.34,0.)/.66,d=(exp(out_*4.1)-1.)*2.4;
 float x0=w-on*(.95*pow(q,7.)+1.1*pow(1.-q,5.)-.5*sin(q*3.1416));
 float bump=textureLod(uNoise,vec2(z*.035,q*.16-uTime*.03),0.).r-.5;x0+=on*bump*1.5*sin(q*3.1416);
 float x=side*(x0+d),lip=textureLod(uNoise,vec2(z*.05,uTime*.02),0.).r-.5;
 float y=wave(vec2(x,z))+(up+lip*1.3*on)*exp(-d*.3);
 y=mix(-DEEP*smoothstep(0.,1.2,w),y,q);
 vP=vec3(x,y,z);vK=vec4(q,d,side,w);gl_Position=lens(vP);}`
export const SEA_F=HEAD+SKY+`
in vec3 vP;in vec4 vK;out vec4 o;
float fish(vec2 p,float dir){vec2 c=vec2(7.,1.9),id=floor(p/c);float h=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5);if(h<.45)return 0.;
 p=(fract(p/c)-.5)*c;float s=h>.72?1.:-1.;p.x+=2.4*sin(uTime*(.18+h*.2)+h*40.);p.x*=sign(cos(uTime*(.18+h*.2)+h*40.))*-1.;p.y+=.3*sin(uTime*.6+h*20.);p/=.5+h*.7;
 p.y+=.05*sin(p.x*5.-uTime*7.);float b=length(p*vec2(1.,2.5))-.52;vec2 t=p-vec2(.66,0.);float f=max(abs(t.y)-.12-t.x*.9,abs(t.x)-.17);return smoothstep(.12,-.03,min(b,f));}
void main(){
 vec3 V=normalize(vP-uCam);float side=vK.z,on=smoothstep(0.,1.4,vK.w);vec3 c;
 vec2 g=slope(vP.xz);
 if(vK.x>.999){
  vec4 n1=texture(uNoise,vP.xz*.05+vec2(.012,.02)*uTime),n2=texture(uNoise,vP.xz*.021-vec2(.01,.007)*uTime),n3=texture(uNoise,vP.xz*.19+vec2(-.03,.04)*uTime);
  float edge=exp(-vK.y*.3)*rise(vK.w)*.3;
  vec2 k=g*1.1+(n1.gb-.5)*.62+(n2.gb-.5)*.5+(n3.gb-.5)*.34;k.x-=edge*side;
  vec3 N=normalize(vec3(-k.x,1.,-k.y));float f=.02+.98*pow(1.-max(dot(-V,N),0.),5.);vec3 R=reflect(V,N);R.y=abs(R.y);
  float lit=sat(.35+vP.y*.45+n1.r*.35);
  vec3 body=mix(vec3(.0,.13,.19),vec3(.0,.40,.44),lit*lit)+vec3(.05,.42,.38)*pow(max(dot(V,SUN),0.),3.)*sat(vP.y*.6+.2);
  body=mix(body,vec3(.10,.62,.62),on*exp(-vK.y*.42)*.65);
  c=mix(body,sky(R)*.86,f*.8)+vec3(1.,.88,.66)*pow(max(dot(R,SUN),0.),220.)*2.2;
  vec2 wq=vP.xz+(n1.gb-.5)*5.+(n2.gb-.5)*4.;float web=texture(uNoise,wq*.085).a*.6+texture(uNoise,wq*.21+.3).a*.4,patch_=smoothstep(.40,.66,n1.r*.55+n2.r*.45),churn=on*exp(-vK.y*.55);
  float foam=smoothstep(.30,.66,web*.5+churn*.75+(n3.r-.5)*.5-.12)*on*exp(-vK.y*.26)*(.35+.65*patch_+churn);foam+=smoothstep(.44,.72,web)*patch_*.20+smoothstep(.62,.8,n1.r*.7+vP.y*.32)*web*.7;
  c=mix(c,vec3(.95,1.,.98),sat(foam)*.92);
 }else{
  float q=vK.x;vec2 s=vec2(vP.z,vP.y);
  vec4 a=texture(uNoise,vec2(s.x*.085,s.y*.022+uTime*.075)),b=texture(uNoise,vec2(s.x*.23+.3,s.y*.05+uTime*.16)),d=texture(uNoise,s*.045+vec2(uTime*.01,0.)),e=texture(uNoise,vec2(s.x*.62+d.r*.3,s.y*.085+uTime*.26));
  vec3 N=normalize(vec3(-side*1.1,.25+(d.b-.5)*1.4,(a.g-.5)*2.6+(b.g-.5)*1.5));
  float f=.03+.97*pow(1.-max(dot(-V,N),0.),4.),h=sat(q+(d.r-.5)*.3);
  c=mix(vec3(.0,.12,.19),vec3(.0,.36,.43),smoothstep(0.,.55,h));c=mix(c,vec3(.10,.70,.69),smoothstep(.45,1.,h));
  c*=.50+.52*a.r+.38*b.r+.30*e.r;
  vec2 lq=s+(d.gb-.5)*7.+(b.gb-.5)*2.;float lace=min(texture(uNoise,lq*.11+vec2(0.,uTime*.02)).a,texture(uNoise,lq*.093-vec2(.01,.015)*uTime+.5).a);c+=vec3(.16,.50,.44)*smoothstep(.36,.75,lace)*(.12+h*.55);
  c=mix(c,vec3(.0,.09,.14),fish(s*vec2(1.,1.),side)*.62*smoothstep(.06,.2,q)*(1.-smoothstep(.72,.86,q)));
  vec3 R=reflect(V,N);c+=vec3(1.,.82,.56)*pow(max(dot(R,SUN),0.),7.)*.55*f+haze(vec3(R.x,.1,R.z))*f*.22;
  float thread=smoothstep(.52,.80,b.r*.45+e.r*.55+(q-.7)*.16)*smoothstep(.10,.9,q)*.62,lip=smoothstep(.80,1.02,q+(b.r-.5)*.5+(e.r-.5)*.42+(a.r-.5)*.2),base=smoothstep(.20,.0,q-(b.r-.5)*.22-(e.r-.5)*.16);
  c=mix(c,vec3(.93,1.,.98),sat(thread+lip*.95+base*.8));
 }
 o=vec4(veil(c,vP),1.);}`
export const SAND_V=HEAD+`
layout(location=0) in vec2 a;out vec3 vP;out float vW;
void main(){float z=uCam.z+9.-(exp(a.y*3.25)-1.)*11.;vP=vec3((a.x*2.-1.)*11.,-DEEP+.12,z);vW=half_(z);gl_Position=lens(vP);}`
export const SAND_F=HEAD+SKY+`
in vec3 vP;in float vW;out vec4 o;
void main(){
 vec3 V=normalize(vP-uCam);vec2 p=vP.xz;vec4 n=texture(uNoise,p*.06),m=texture(uNoise,p*vec2(.10,.34)+n.gb*.12),k=texture(uNoise,p*.5);
 float from=vW-abs(p.x)-.3+(n.r-.5)*1.6,wet=1.-smoothstep(.0,2.6,from);
 vec3 c=mix(vec3(.80,.66,.47),vec3(.97,.86,.67),m.r)*(.86+.28*k.r);
 c*=.82+.36*smoothstep(.35,.65,m.b);
 c=mix(c,c*vec3(.42,.52,.52),wet*.85);
 vec3 N=normalize(vec3((m.g-.5)*.5*(1.-wet),1.,(m.b-.5)*.7*(1.-wet)+(n.b-.5)*.1)),R=reflect(V,N);
 float puddle=sat(wet*1.1+smoothstep(.60,.70,n.r)*.75),f=.04+.96*pow(1.-max(dot(-V,N),0.),5.);
 vec3 mir=abs(R.x)>R.y*1.1?vec3(.05,.42,.46):haze(R);c=mix(c,mir,puddle*sat(f+.16)*.8);
 vec2 cq=p+(n.gb-.5)*3.;float ca=min(texture(uNoise,cq*.12+uTime*vec2(.012,.018)).a,texture(uNoise,cq*.13-uTime*vec2(.016,.01)+.4).a);c+=vec3(.26,.27,.17)*smoothstep(.34,.72,ca)*.75;
 c+=vec3(1.,.66,.30)*pow(max(dot(normalize(vec3(V.x,-V.y,V.z)),SUN),0.),14.)*.35;
 float foam=smoothstep(.62,.15,from+(k.r-.5)*1.6+(m.r-.5)*.8+.25*sin(uTime*.9+p.y*.4));c=mix(c,vec3(.95,1.,.98),foam*.8);
 o=vec4(veil(c,vP),1.);}`
export const SKY_V=HEAD+`out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,1.,1.);}`
export const SKY_F=HEAD+SKY+`
in vec2 v;out vec4 o;
void main(){vec3 d=vec3(v/uLens,-1.);d.yz=mat2(uLook.z,-uLook.w,uLook.w,uLook.z)*d.yz;d.xz=mat2(uLook.x,-uLook.y,uLook.y,uLook.x)*d.xz;d=normalize(d);
 vec3 c=sky(d);if(d.y>.0){vec2 p=d.xz/(d.y+.16);float n=texture(uNoise,p*vec2(.10,.15)+vec2(uTime*.0012,.1)).r*.62+texture(uNoise,p*vec2(.31,.42)+vec2(uTime*.002,0.)).r*.38;
  float cl=smoothstep(.44,.66,n)*smoothstep(.02,.2,d.y);vec3 lit=mix(vec3(.93,.95,.95),vec3(1.,.90,.74),pow(max(dot(d,SUN),0.),4.));c=mix(c,lit,cl*.82);}
 o=vec4(c,1.);}`
// 사람과 그림자: 한 사람에 사각형 두 장
export const FOLK_V=HEAD+`
uniform float uNear;out vec2 v;flat out vec4 vI;out vec3 vP;out float vA;
float h(float n){return fract(sin(n*91.7)*4713.3);}
void main(){float i=float(gl_InstanceID/2);int sh=gl_InstanceID%2;float r=h(i+1.),speed=.75+.35*h(i+9.),span=84.,d=mod(i*span/18.+r*3.+uTime*speed*.55,span);
 float z=uCam.z-uNear-d,w=half_(z),x=(h(i+4.)*2.-1.)*max(w-2.1,0.)*.72+.16*sin(uTime*.3+i),tall=(h(i+2.)>.78?1.12:1.62+.18*h(i+3.));
 vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);v=vec2(c.x*2.-1.,c.y);vI=vec4(i,r,uTime*speed*4.6+i*2.,float(sh));
 float bob=.03*abs(sin(vI.z));vec3 p=vec3(x+v.x*tall*.36,-DEEP+.14+c.y*tall+bob,z);if(sh==1)p=vec3(x+v.x*tall*.36-c.y*.12,-DEEP+.16,z+c.y*tall*2.7);
 vA=smoothstep(0.,7.,d)*smoothstep(span,span-14.,d)*smoothstep(1.6,3.2,w);vP=p;gl_Position=lens(p);}`
export const FOLK_F=HEAD+SKY+`
in vec2 v;flat in vec4 vI;in vec3 vP;in float vA;out vec4 o;
float seg(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*sat(dot(p-a,d)/dot(d,d)))-r;}
void main(){vec2 p=vec2(v.x*.36,v.y);float s=sin(vI.z)*.085;
 float head=length((p-vec2(0.,.905))*vec2(1.12,1.))-.075,body=seg(p,vec2(0.,.74),vec2(0.,.48),.105+.05*(.78-p.y)),
 legs=min(seg(p,vec2(-.05,.42),vec2(-.055,.05+max(s,0.)),.045),seg(p,vec2(.05,.42),vec2(.055,.05+max(-s,0.)),.045)),
 arm=min(seg(p,vec2(-.115,.74),vec2(-.165-s*.2,.45),.034),seg(p,vec2(.115,.74),vec2(.165-s*.2,.45),.034));
 float e=fwidth(p.y)*1.1,all=min(min(head,body),min(legs,arm)),A=smoothstep(e,-e,all)*vA;if(A<.01)discard;
 if(vI.w>.5){o=vec4(.13,.17,.20,A*.42*(1.-v.y*.75));return;}
 float k=fract(vI.y*7.3);vec3 coat=k<.18?vec3(.98,.74,.12):k<.34?vec3(.88,.24,.16):k<.52?vec3(.96,.94,.88):k<.68?vec3(.10,.24,.42):k<.84?vec3(.93,.52,.34):vec3(.16,.50,.46);
 vec3 c=legs<min(body,arm)?vec3(.13,.16,.23):coat;if(head<min(body,.0)||p.y>.83)c=vec3(.14,.10,.09);
 c*=.74+.3*smoothstep(.2,.9,p.y);c+=vec3(1.,.78,.45)*smoothstep(-.035,.0,all)*.55;
 o=vec4(veil(c,vP),A);}`
// 벽 위에서 튀는 물방울
export const DROP_V=HEAD+`
uniform float uPix,uStir;out float vA;out vec3 vP;
float h(float n){return fract(sin(n*12.9898)*43758.5);}
void main(){float i=float(gl_VertexID),life=.9+h(i)*.9,k=uTime/life+h(i+.3),t=fract(k)*life,s=floor(k),side=h(i+.7)>.5?1.:-1.,z=uCam.z+2.-pow(h(i+s*.13+.1),1.7)*78.,w=half_(z),low=step(.72,h(i+.9));
 vec3 p=vec3(side*(w-.9),wave(vec2(side*w,z))+rise(w),z),v=vec3(-side*(.4+h(i+s)*1.8),1.5+h(i+s+.5)*(2.6+uStir*4.),(h(i+s+.2)-.5)*1.4);
 if(low>.5){p=vec3(side*(w-1.4),-DEEP+.2,z);v=vec3(-side*(.5+h(i+s)*1.4),1.4+h(i+s+.5)*2.2,0.);}
 p+=v*t-vec3(0.,4.6,0.)*t*t;vP=p;vA=smoothstep(1.2,2.6,w)*(1.-t/life)*smoothstep(0.,.1,t);gl_Position=lens(p);gl_PointSize=clamp(uPix*(.05+.13*h(i+.4)*h(i+.6))/gl_Position.w,1.,uPix*.05);}`
export const DROP_F=HEAD+SKY+`in float vA;in vec3 vP;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,r)*vA*.8;if(a<.01)discard;o=vec4(veil(vec3(.95,1.,.99),vP),a);}`
