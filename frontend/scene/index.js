import * as S from './shader.js'
import {MESH,crowd} from './folk.js'

const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const walk=$('#walk'),stage=$('#stage'),canvas=$('#scene'),title=$('#title'),hint=$('#hint'),signs=[...document.querySelectorAll('.sign')]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}

let W=1,H=1,open=0,pull=0,speed=0,held=null,stir=0,time=20,step=0,stepTo=0,yaw=0,yawTo=0,draw=null,running=false,seen=true,last=0,born=0,touched=false

// 스크롤한 거리: 0은 바다 위, 1부터는 길 위에서 예배를 하나씩 만난다.
const HERO=.75,EACH=.95
const measure=()=>{const r=walk.getBoundingClientRect();stepTo=clamp(-r.top/(r.height-H)*(1.15+EACH*signs.length),0,HERO+EACH*signs.length+.4)}
function place(){
 const down=smooth(0,HERO,step),tall=W<H
 title.style.setProperty('--gap',Math.min(open,1.3).toFixed(3))
 title.style.opacity=1-smooth(.12,.5,step);title.style.visibility=step>.52?'hidden':'visible'
 hint.style.opacity=touched||step>.05?0:1
 signs.forEach((sign,i)=>{
  const u=(step-HERO-EACH*(i+.42))/EACH,show=u>-1.15&&u<.62
  sign.classList.toggle('on',show);if(!show)return
  const k=u<0?1/(1+7*Math.pow(-u,1.7)):1+4.5*u*u*u+.25*u,side=tall?0:(i%2?1:-1),x=W/2+side*W*.245*k,y=tall?H*mix(.5,.27,Math.min(k,1)):H*(.46+.02*k)
  sign.style.opacity=smooth(-1.1,-.55,u)*(1-smooth(.34,.6,u))
  sign.style.transform=`translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(4)})`
 })
 return {down}
}
function tick(dt){
 time+=dt;const auto=!touched&&!calm&&time-born>1.1?.62:null
 if(auto&&pull<auto)pull=auto
 const want=Math.max(pull,smooth(.1,HERO,step)*1.05),stiff=held?46:touched?20:3.2
 speed+=((want-open)*stiff-speed*(held?11:touched?6.500:3.4))*dt;open=Math.max(0,open+speed*dt)
 stir+=(Math.min(Math.abs(speed),1.6)-stir)*Math.min(1,dt*4)
 step+=(stepTo-step)*(1-Math.exp(-dt*9));if(Math.abs(stepTo-step)<.0005)step=stepTo
 yaw+=(yawTo-yaw)*(1-Math.exp(-dt*3))
}
function frame(now){
 const dt=clamp((now-last)/1000,0,.04);last=now;tick(dt);const v=place();draw?.(v)
 if(seen&&!document.hidden&&!calm)requestAnimationFrame(frame);else running=false
}
const wake=()=>{if(calm){tick(0);step=stepTo;open=Math.max(pull,1);const v=place();draw?.(v);return}if(running||!seen||document.hidden)return;running=true;last=performance.now();requestAnimationFrame(frame)}

stage.addEventListener('pointerdown',e=>{if(e.target.closest('a,button')||(e.pointerType==='mouse'&&e.button)||step>.4)return;held={x:e.clientX,from:open,dir:e.clientX<W/2?-1:1};stage.classList.add('grab')})
addEventListener('pointermove',e=>{
 if(held){const moved=e.clientX-held.x;if(Math.abs(moved)>4)touched=true;pull=clamp(held.from+moved*held.dir/(Math.min(W,1100)*.34),0,1.5);wake()}
 else if(e.pointerType==='mouse')yawTo=(e.clientX/W-.5)*-.09
})
const drop=()=>{if(!held)return;held=null;stage.classList.remove('grab')}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
$('#part').addEventListener('click',()=>{touched=true;pull=pull>.7?.08:1.3;wake()})
addEventListener('scroll',()=>{measure();wake()},{passive:true})

// 물결과 거품 무늬: 높이, 기울기 둘, 그물 무늬를 한 장에 담는다.
function noise(){
 const N=256,h=new Float32Array(N*N),web=new Float32Array(N*N);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 for(let o=2,amp=.5;o<=64;o*=2,amp*=.52){const g=Array.from({length:o*o},rnd);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*o,fy=y/N*o,ix=fx|0,iy=fy|0,s=t=>t*t*(3-2*t),u=s(fx-ix),v=s(fy-iy),G=(a,b)=>g[(b%o)*o+a%o];h[y*N+x]+=amp*mix(mix(G(ix,iy),G(ix+1,iy),u),mix(G(ix,iy+1),G(ix+1,iy+1),u),v)}}
 const C=14,pts=Array.from({length:C*C},()=>[rnd(),rnd()])
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*C,fy=y/N*C,ix=fx|0,iy=fy|0;let a=9,b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pts[((iy+j+C)%C)*C+(ix+i+C)%C],d=Math.hypot(ix+i+p[0]-fx,iy+j+p[1]-fy);if(d<a){b=a;a=d}else if(d<b)b=d}web[y*N+x]=1-clamp((b-a)*1.7,0,1)}
 let lo=9,hi=-9;h.forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)})
 const out=new Uint8Array(N*N*4),at=(x,y)=>h[((y+N)%N)*N+(x+N)%N]
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;out[i*4]=(h[i]-lo)/(hi-lo)*255;out[i*4+1]=clamp(128+(at(x+1,y)-at(x-1,y))*1500,0,255);out[i*4+2]=clamp(128+(at(x,y+1)-at(x,y-1))*1500,0,255);out[i*4+3]=web[i]*255}
 return [N,out]
}
function start(){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,stencil:true,powerPreference:'low-power'});if(!gl)throw new Error('WebGL2를 쓸 수 없습니다')
 const make=(v,f)=>{const p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s)}gl.linkProgram(p);return p}
 const parts={sea:make(S.SEA_V,S.SEA_F),sand:make(S.SAND_V,S.SAND_F),sky:make(S.SKY_V,S.SKY_F),folk:make(S.FOLK_V,S.FOLK_F),drop:make(S.DROP_V,S.DROP_F)}
 const U={};for(const [name,p] of Object.entries(parts)){
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(name+' '+gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' '))
  U[name]=Object.fromEntries(['uCam','uLook','uLens','uTime','uOpen','uWide','uNear','uPix','uStir','uSpan','uShade'].map(n=>[n,gl.getUniformLocation(p,n)]))
 }
 const grid=(nx,ny)=>{
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const v=[],k=[];for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)v.push(x/nx,y/ny)
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+nx+1;k.push(a,b,a+1,a+1,b,b+1)}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(k),gl.STATIC_DRAW);return {vao,n:k.length}
 }
 const sea=grid(100,190),sand=grid(1,120),none=gl.createVertexArray()
 const [N,pixels]=noise();gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const wide=gl.getExtension('EXT_texture_filter_anisotropic');if(wide)gl.texParameteri(gl.TEXTURE_2D,wide.TEXTURE_MAX_ANISOTROPY_EXT,4)
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 const folk=crowd(),people=gl.createVertexArray();gl.bindVertexArray(people)
 const fill=(data,parts,stride=0,each=0)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);let offset=0;for(const [at,size] of parts){gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,gl.FLOAT,false,stride,offset);gl.vertexAttribDivisor(at,each);offset+=size*4}}
 fill(MESH.pos,[[0,3]]);fill(MESH.nor,[[1,3]]);fill(MESH.tag,[[2,4]]);fill(folk.data,[[3,4],[4,4],[5,4],[6,4],[7,4],[8,3],[9,3],[10,3]],folk.stride,1)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,MESH.index,gl.STATIC_DRAW)
 let scale=1,slow=0,before=0
 draw=({down})=>{
  const now=performance.now();if(now-before>30&&now-before<200)slow++;else slow=Math.max(0,slow-1);before=now;if(slow>16&&scale>.55){scale*=.84;slow=0}
  const k=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2.3e6/(W*H)))*scale,w=Math.round(W*k),h=Math.round(H*k);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const tall=W<H,on=Math.max(0,step-HERO*.5),cam=[0,mix(tall?6.4:5.2,-4.55,down)+(down>.5?.05*Math.sin(on*22):.12*Math.sin(time*.6)),12-on*17],pitch=mix(tall?-.20:-.17,.045,down),f=tall?1.25:1.32
  const look=[Math.cos(yaw),Math.sin(yaw),Math.cos(-pitch),Math.sin(-pitch)],lens=[f/Math.max(W/H,.62)*(tall?.92:1),f*(tall?(W/H)/Math.max(W/H,.62)*.92:1)]
  gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT)
  const use=name=>{const u=U[name];gl.useProgram(parts[name]);gl.uniform3fv(u.uCam,cam);gl.uniform4fv(u.uLook,look);gl.uniform2fv(u.uLens,lens);gl.uniform1f(u.uTime,time);gl.uniform1f(u.uOpen,open);gl.uniform1f(u.uWide,tall?3.5:4.9);return u}
  gl.disable(gl.BLEND)
  use('sea');gl.bindVertexArray(sea.vao);gl.drawElementsInstanced(gl.TRIANGLES,sea.n,gl.UNSIGNED_SHORT,0,2)
  if(open>.02){use('sand');gl.bindVertexArray(sand.vao);gl.drawElements(gl.TRIANGLES,sand.n,gl.UNSIGNED_SHORT,0)}
  use('sky');gl.bindVertexArray(none);gl.drawArrays(gl.TRIANGLES,0,3)
  if(open>.15){
   // 그림자는 겹친 곳이 진해지지 않게 한 번만 칠하고, 사람은 가장자리를 부드럽게 다듬어 그린다.
   let u=use('folk');gl.uniform1f(u.uNear,mix(15,3.3,down));gl.uniform1f(u.uSpan,folk.span);gl.bindVertexArray(people)
   const walkers=shade=>{gl.uniform1f(u.uShade,shade);gl.drawElementsInstanced(gl.TRIANGLES,MESH.index.length,gl.UNSIGNED_SHORT,0,folk.count)}
   gl.enable(gl.BLEND);gl.depthMask(false);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);walkers(1);gl.disable(gl.STENCIL_TEST)
   gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);walkers(0);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
   gl.enable(gl.BLEND);gl.depthMask(false);gl.bindVertexArray(none);u=use('drop');gl.uniform1f(u.uPix,h*f*.5);gl.uniform1f(u.uStir,stir);gl.drawArrays(gl.POINTS,0,700);gl.depthMask(true)}
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;walk.classList.add('still')})
 canvas.classList.add('on')
}
new ResizeObserver(()=>{W=stage.clientWidth;H=stage.clientHeight;measure();wake()}).observe(stage)
walk.style.setProperty('--n',signs.length);walk.classList.add('live')
W=stage.clientWidth;H=stage.clientHeight;born=time;measure();step=stepTo
try{start()}catch(error){console.error(error);walk.classList.add('still')}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()}).observe(walk)
document.addEventListener('visibilitychange',wake)
wake()
