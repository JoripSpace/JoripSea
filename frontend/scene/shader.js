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
// 사람: folk.js 가 빚은 몸을 관절마다 굽혀 걷게 한다. uShade 가 1이면 같은 몸을 바닥에 눕혀 그림자로 쓴다.
export const FOLK_V=HEAD+`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aT;
layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;layout(location=5) in vec4 iC;layout(location=6) in vec4 iCoat;layout(location=7) in vec4 iPants;layout(location=8) in vec3 iHair;layout(location=9) in vec3 iBag;layout(location=10) in vec3 iHat;
uniform float uNear,uSpan,uShade;out vec3 vP,vN,vL;out float vA;flat out vec3 vC;flat out vec3 vM;
void swing(inout vec3 p,inout vec3 n,float y,float a){float c=cos(a),s=sin(a);p.y-=y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=y;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void lift(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);p.xy-=o;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.xy+=o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void turn(inout vec3 p,inout vec3 n,float a){float c=cos(a),s=sin(a);p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c);n.xz=vec2(n.x*c-n.z*s,n.x*s+n.z*c);}
void main(){
 float kind=aT.z,mat=aT.y,j=aT.x;vA=0.;vP=vN=vL=vec3(0.);vC=vec3(0.);vM=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);
 if(kind>9.&&kind<19.&&kind!=iC.x)return;if(kind>19.&&kind<29.&&kind!=iC.y)return;if(kind==30.&&iPants.w<.5)return;
 float tall=iB.x,go=iA.w*uTime,ph=go*4.2/tall+iB.y,s=sin(ph),far=mod(uCam.z-uNear-iA.z+go,uSpan),z=uCam.z-uNear-far,w=half_(z);
 vec3 p=aP,n=aN;vL=p;float A=.42,bulk=iB.z;
 if(j<.5){if(kind<9.){p.xz*=bulk;n.xz/=bulk;}else if(kind==22.)p.x+=(bulk-1.)*.22;else p.z+=(bulk-1.)*.12;
  if(kind==1.){p.y=mix(1.04,iB.w,aT.w)+(aP.y<.7019&&aP.y>.7001?.0:0.);p.z*=1.+abs(s)*aT.w*max(.8-iB.w,0.)*1.9;p.x+=.012*sin(ph*2.+p.y*9.)*aT.w;p.xz*=1.+(.8-iB.w)*.35*aT.w;vL.y=p.y;}}
 if(j>.5&&j<2.5){float d=j<1.5?1.:-1.,a=A*s*d,k=.10+.95*pow(max(cos(ph)*d,0.),1.5);
  swing(p,n,.085,-(a-k)*.6*smoothstep(.12,.06,aP.y));swing(p,n,.49,-k*smoothstep(.57,.41,aP.y));swing(p,n,.93,a*smoothstep(1.,.84,aP.y));}
 if(j>2.5&&j<4.5){float d=j<3.5?1.:-1.,side=-d;p.x+=side*(bulk-1.)*.2;float held=iC.z==side?1.:0.,a=-.52*s*d*(1.-.85*held)*(iC.y==22.&&side>0.?.35:1.);
  swing(p,n,1.11,(.22+.22*max(-s*d,0.))*(1.-held)*smoothstep(1.17,1.04,aP.y));lift(p,n,vec2(side*.2,1.38),side*(held>.5?(iC.w>.5?1.2:.27):.09));swing(p,n,1.38,a*smoothstep(1.42,1.3,aP.y));}
 float look=sin(uTime*.31+iB.y*3.);look=look*look*look*.95;
 if(j>4.5){swing(p,n,1.5,.05-.10*abs(look));p.x*=1.06;p.z*=1.06;turn(p,n,look*smoothstep(1.40,1.52,aP.y));}
 if(iC.w>.5){float u=smoothstep(1.4,1.5,p.y);if(j>4.5){p.y=1.44+(p.y-1.44)*1.34;p.xz*=mix(1.,1.34,u);}}
 if(j<.5||j>2.5)turn(p,n,(j>4.5?.03:-.09)*s*smoothstep(.9,1.35,p.y));
 swing(p,n,.93,.035*step(.5,abs(j-1.5)-.5+step(2.5,j)));
 p.y-=.92*(1.-cos(A*s))*.92;p*=tall;
 float x=iA.x*max(w-1.9,0.)*.74+iA.y+.12*sin(uTime*.23+iB.y),ground=-DEEP+.125;
 vA=smoothstep(0.,1.,far)*smoothstep(uSpan,uSpan-10.,far)*smoothstep(1.4,2.6,w);
 if(uShade>.5){vA*=.5*(1.-.42*p.y);p=vec3(x+p.x-p.y*.09,ground+.012,z+p.z+p.y*2.3);}else p=vec3(x+p.x,ground+p.y,z+p.z);
 vP=p;vN=n;vC=mat<.5?iCoat.rgb:mat<1.5?iPants.rgb:mat<2.5?vec3(.16,.13,.12)+iBag*.25:mat<3.5?vec3(.80,.52,.38):mat<4.5?iHair:mat<5.5?iBag:iHat;vM=vec3(mat,iCoat.w,j);if(vA>.004)gl_Position=lens(p);}`
export const FOLK_F=HEAD+SKY+`
in vec3 vP,vN,vL;in float vA;flat in vec3 vC;flat in vec3 vM;uniform float uShade;out vec4 o;
void main(){
 if(uShade>.5){o=vec4(.10,.15,.19,vA);return;}
 vec3 N=normalize(vN),V=normalize(vP-uCam),c=vC;float mat=vM.x,cloth=vM.y,arm=step(2.5,vM.z)*step(vM.z,4.5),dist=length(vP-uCam),fine=smoothstep(26.,9.,dist);
 if(mat<.5){
  if(cloth>.5&&cloth<1.5){float q=fract(vL.y*11.5);N=normalize(N+vec3(0.,(q-.5)*1.1*fine,0.));c*=1.-.34*fine*smoothstep(.10,.0,min(q,1.-q));}
  else if(cloth>1.5&&cloth<2.5){float q=fract(vL.y*8.5);c=mix(c,c*vec3(.42,.52,.66),smoothstep(.56,.62,q)*smoothstep(1.,.94,q)*step(vL.y,1.36));c*=1.-.10*fine*step(.5,fract(vL.y*85.));}
  else if(cloth>2.5){float a=smoothstep(.40,.5,abs(fract(vL.y*7.)-.5)),b=smoothstep(.40,.5,abs(fract(vL.x*8.+.25)-.5));c=mix(c,c*.42,(a+b)*.5);c=mix(c,vec3(.9,.8,.62),smoothstep(.46,.5,abs(fract(vL.y*7.+.5)-.5))*.35*fine);}
  else if(arm<.5){c*=1.-.35*fine*smoothstep(.007,.002,abs(vL.x))*step(0.,vL.z)*step(vL.y,1.40);c*=1.-.3*fine*smoothstep(.012,.004,abs(vL.y-1.05))*step(0.,vL.z)*step(abs(vL.x),.085);}
  if(arm>.5)c*=1.-.35*smoothstep(.905,.895,vL.y);else c*=1.-.25*smoothstep(1.405,1.43,vL.y);
 }else if(mat<1.5){c*=1.-.3*fine*smoothstep(.010,.002,abs(vL.z))-.25*smoothstep(.105,.095,vL.y);c*=.62+.38*smoothstep(.86,.55,vL.y);}
 else if(mat<2.5)c=mix(c,vec3(.86,.83,.77),smoothstep(.024,.018,vL.y));
 else if(mat>3.5&&mat<4.5){float q=atan(vL.x,vL.z)*26.+vL.y*6.;c*=1.+.22*sin(q)*fine;c+=vec3(.16,.17,.18)*smoothstep(.035,.0,abs(vL.y-1.675+.02*sin(q*.5)))*max(N.y+.2,0.);}
 else if(mat>4.5&&mat<5.5)c*=1.-.35*fine*smoothstep(.008,.002,abs(vL.y-1.27));
 else if(mat>5.5)c*=1.-.22*fine*smoothstep(.3,.5,abs(fract(atan(vL.x,vL.z)*7.)-.5));
 vec3 amb=mix(vec3(.66,.52,.38),vec3(.72,.92,1.02),N.y*.5+.5)+vec3(.0,.20,.20)*N.x*N.x*.8;float sun=max(dot(N,SUN),0.),rim=pow(1.-abs(dot(N,V)),2.6);
 c=c*(amb*1.02+vec3(1.,.80,.52)*sun*1.1)+vec3(1.,.74,.40)*rim*(.30+.45*max(-N.z+.55,0.));
 c*=.74+.26*smoothstep(-DEEP,-DEEP+1.1,vP.y);c=pow(max(c,0.),vec3(.80));
 o=vec4(veil(c,vP),vA);}`
// 벽 위에서 튀는 물방울
export const DROP_V=HEAD+`
uniform float uPix,uStir;out float vA;out vec3 vP;
float h(float n){return fract(sin(n*12.9898)*43758.5);}
void main(){float i=float(gl_VertexID),life=.9+h(i)*.9,k=uTime/life+h(i+.3),t=fract(k)*life,s=floor(k),side=h(i+.7)>.5?1.:-1.,z=uCam.z+2.-pow(h(i+s*.13+.1),1.7)*78.,w=half_(z),low=step(.72,h(i+.9));
 vec3 p=vec3(side*(w-.9),wave(vec2(side*w,z))+rise(w),z),v=vec3(-side*(.4+h(i+s)*1.8),1.5+h(i+s+.5)*(2.6+uStir*4.),(h(i+s+.2)-.5)*1.4);
 if(low>.5){p=vec3(side*(w-1.4),-DEEP+.2,z);v=vec3(-side*(.5+h(i+s)*1.4),1.4+h(i+s+.5)*2.2,0.);}
 p+=v*t-vec3(0.,4.6,0.)*t*t;vP=p;vA=smoothstep(1.2,2.6,w)*(1.-t/life)*smoothstep(0.,.1,t);gl_Position=lens(p);gl_PointSize=clamp(uPix*(.05+.13*h(i+.4)*h(i+.6))/gl_Position.w,1.,uPix*.05);}`
export const DROP_F=HEAD+SKY+`in float vA;in vec3 vP;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,r)*vA*.8;if(a<.01)discard;o=vec4(veil(vec3(.95,1.,.99),vP),a);}`
