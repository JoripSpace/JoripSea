// 길을 걷는 사람들: 몸, 옷, 머리, 가방을 고리 모양 단면으로 이어 3D로 빚는다. 단위는 미터, 뒤통수가 +z 이다.
const SEG=12
const pos=[],nor=[],tag=[],index=[]
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}

// ring: {c: 중심, u·v: 단면의 두 축, t: 옷자락 위치}, box: 1이면 타원, 작을수록 네모
function loft(rings,{joint=0,mat=0,kind=0,box=1,seg=SEG}){
 const base=pos.length/3,at=rings.map(r=>Array.from({length:seg},(_,k)=>{const q=k/seg*Math.PI*2,c=Math.cos(q),s=Math.sin(q),f=v=>Math.sign(v)*Math.abs(v)**box;return add(add(r.c,r.u,f(c)),r.v,f(s))}))
 const flat=at.map((ring,i)=>ring.map((_,k)=>{const a=at[Math.max(0,i-1)],b=at[Math.min(at.length-1,i+1)];return unit(cross(sub(ring[(k+1)%seg],ring[(k+seg-1)%seg]),sub(b[k],a[k])))}))
 const mid=rings.length>>1,turn=dot(flat[mid][0],sub(at[mid][0],rings[mid].c))<0?-1:1
 at.forEach((ring,i)=>ring.forEach((p,k)=>{pos.push(...p);nor.push(...flat[i][k].map(v=>v*turn));tag.push(joint,mat,kind,rings[i].t??0)}))
 for(let i=0;i<at.length-1;i++)for(let k=0;k<seg;k++){const a=base+i*seg+k,b=base+i*seg+(k+1)%seg;index.push(a,b,a+seg,b,b+seg,a+seg)}
}
const flatRing=(y,rx,rz,x=0,z=0,t)=>({c:[x,y,z],u:[rx,0,0],v:[0,0,rz],t})
const standRing=(z,rx,ry,x,y)=>({c:[x,y,z],u:[rx,0,0],v:[0,ry,0]})
const COAT=0,PANTS=1,SHOE=2,SKIN=3,HAIR=4,BAG=5,HAT=6

function body(){
 loft([flatRing(.88,.1,.07),flatRing(.9,.158,.112),flatRing(1.02,.152,.105),flatRing(1.13,.163,.112),flatRing(1.26,.186,.122),flatRing(1.36,.19,.112),flatRing(1.415,.15,.092),flatRing(1.45,.082,.07),flatRing(1.462,.03,.03)],{mat:COAT,box:.88,seg:16})
 loft([flatRing(1.04,.15,.104,0,0,0),flatRing(.98,.165,.118,0,0,.12),flatRing(.9,.176,.13,0,0,.4),flatRing(.8,.184,.14,0,0,.7),flatRing(.7,.192,.148,0,0,1),flatRing(.702,.15,.11,0,0,1)],{mat:COAT,box:.9,seg:16,kind:1})
 for(const s of [-1,1]){
  const joint=s<0?1:2,arm=s<0?3:4
  loft([flatRing(.95,.07,.08,s*.07),flatRing(.86,.092,.1,s*.082),flatRing(.7,.082,.088,s*.086),flatRing(.55,.068,.072,s*.086),flatRing(.48,.063,.067,s*.086),flatRing(.36,.062,.068,s*.086,.008),flatRing(.2,.056,.06,s*.084,.006),flatRing(.075,.056,.062,s*.084),flatRing(.078,.03,.03,s*.084)],{joint,mat:PANTS})
  loft([standRing(.085,.012,.02,s*.086,.045),standRing(.078,.036,.044,s*.086,.05),standRing(.02,.042,.052,s*.087,.055),standRing(-.06,.046,.042,s*.09,.042),standRing(-.125,.046,.03,s*.092,.032),standRing(-.165,.034,.022,s*.09,.026),standRing(-.18,.01,.01,s*.09,.022)],{joint,mat:SHOE,box:.75})
  loft([flatRing(1.418,.01,.018,s*.165),flatRing(1.395,.044,.05,s*.178),flatRing(1.335,.054,.06,s*.2),flatRing(1.2,.05,.055,s*.212),flatRing(1.1,.046,.05,s*.216),flatRing(.98,.043,.046,s*.218),flatRing(.865,.04,.044,s*.22),flatRing(.862,.02,.02,s*.22)],{joint:arm,mat:COAT})
  loft([flatRing(.88,.024,.028,s*.22),flatRing(.84,.025,.036,s*.22,-.004),flatRing(.79,.022,.04,s*.219,-.008),flatRing(.745,.016,.026,s*.217,-.01),flatRing(.735,.004,.006,s*.217,-.01)],{joint:arm,mat:SKIN,seg:8})
 }
}
function head(){
 const j={joint:5}
 loft([flatRing(1.41,.05,.05,0,.008),flatRing(1.5,.046,.05,0,.004),flatRing(1.53,.046,.05)],{...j,mat:SKIN,seg:10})
 loft([flatRing(1.492,.02,.026,0,-.04),flatRing(1.505,.044,.052,0,-.028),flatRing(1.54,.063,.078,0,-.014),flatRing(1.585,.073,.091,0,-.006),flatRing(1.63,.076,.096,0,0),flatRing(1.67,.07,.09),flatRing(1.7,.05,.062),flatRing(1.715,.01,.01)],{...j,mat:SKIN,seg:14})
 loft([standRing(-.085,.012,.022,0,1.585),standRing(-.108,.011,.014,0,1.578),standRing(-.118,.003,.004,0,1.574)],{...j,mat:SKIN,seg:6})
 for(const s of [-1,1])loft([standRing(.022,.004,.012,s*.078,1.59),standRing(.012,.012,.028,s*.081,1.592),standRing(-.006,.007,.02,s*.077,1.594)],{...j,mat:SKIN,seg:6})
 const cap=(low,kind)=>loft([...low,flatRing(1.635,.085,.094,0,.018),flatRing(1.675,.082,.095,0,.006),flatRing(1.712,.062,.072,0,.004),flatRing(1.735,.03,.036,0,.006),flatRing(1.74,.004,.004,0,.006)],{...j,mat:HAIR,kind,seg:14})
 const nape=[flatRing(1.52,.03,.02,0,.05),flatRing(1.535,.05,.036,0,.047),flatRing(1.58,.076,.062,0,.04)]
 cap(nape,10)                                                                                              // 짧은 머리
 cap([flatRing(1.455,.06,.03,0,.05),flatRing(1.46,.09,.05,0,.05),flatRing(1.52,.097,.066,0,.044),flatRing(1.58,.093,.074,0,.036)],11) // 단발
 cap([flatRing(1.235,.03,.012,0,.128),flatRing(1.25,.07,.022,0,.126),flatRing(1.36,.09,.03,0,.118),flatRing(1.46,.093,.044,0,.082),flatRing(1.54,.092,.066,0,.048),flatRing(1.59,.09,.076,0,.034)],12) // 긴 머리
 cap(nape,13)                                                                                              // 묶은 머리
 loft([standRing(.09,.018,.018,0,1.655),standRing(.115,.03,.03,0,1.65),{c:[0,1.6,.148],u:[.032,0,0],v:[0,.012,.028]},{c:[0,1.5,.152],u:[.036,0,0],v:[0,.004,.026]},{c:[0,1.4,.142],u:[.022,0,0],v:[0,0,.016]},{c:[0,1.37,.138],u:[.004,0,0],v:[0,0,.004]}],{...j,mat:HAIR,kind:13,seg:8})
 cap(nape,14)                                                                                              // 올린 머리
 loft([flatRing(1.665,.006,.006,0,.085),flatRing(1.675,.036,.036,0,.085),flatRing(1.71,.048,.046,0,.082),flatRing(1.745,.034,.034,0,.078),flatRing(1.756,.004,.004,0,.078)],{...j,mat:HAIR,kind:14,seg:10})
 cap(nape,15)                                                                                              // 털모자
 loft([flatRing(1.6,.08,.09,0,.014),flatRing(1.602,.092,.106,0,.014),flatRing(1.645,.094,.108,0,.012),flatRing(1.65,.088,.102,0,.012),flatRing(1.7,.08,.092,0,.012),flatRing(1.745,.052,.06,0,.014),flatRing(1.762,.012,.012,0,.016),flatRing(1.77,.028,.028,0,.016),flatRing(1.795,.034,.034,0,.016),flatRing(1.82,.022,.022,0,.016),flatRing(1.828,.003,.003,0,.016)],{...j,mat:HAT,kind:15,seg:14})
}
function things(){
 loft([flatRing(1.395,.09,.078,0,.004),flatRing(1.4,.108,.094,0,.006),flatRing(1.44,.104,.092,0,.008),flatRing(1.485,.088,.08,0,.01),flatRing(1.49,.06,.055,0,.01)],{mat:HAT,kind:30,seg:14}) // 목도리
 loft([flatRing(1.44,.03,.012,.03,.105),flatRing(1.3,.04,.014,.034,.142),flatRing(1.12,.042,.014,.04,.136),flatRing(1.115,.02,.006,.04,.136)],{mat:HAT,kind:30,seg:8})
 loft([standRing(.1,.1,.15,0,1.19),standRing(.106,.135,.19,0,1.19),standRing(.19,.14,.195,0,1.185),standRing(.225,.125,.175,0,1.175),standRing(.235,.08,.11,0,1.16),standRing(.236,.004,.004,0,1.16)],{mat:BAG,kind:21,box:.55,seg:16}) // 배낭
 loft([standRing(.205,.09,.066,0,1.085),standRing(.255,.092,.068,0,1.085),standRing(.264,.07,.05,0,1.085),standRing(.265,.003,.003,0,1.085)],{mat:BAG,kind:21,box:.55,seg:12})
 loft([{c:[.262,.99,.02],u:[.008,0,0],v:[0,0,.03]},{c:[.275,.985,.02],u:[.03,0,0],v:[0,0,.13]},{c:[.285,.8,.02],u:[.045,0,0],v:[0,0,.15]},{c:[.285,.7,.02],u:[.042,0,0],v:[0,0,.145]},{c:[.285,.695,.02],u:[.02,0,0],v:[0,0,.08]}],{mat:BAG,kind:22,box:.6}) // 어깨에 멘 천 가방
 for(const z of [-.05,.09])loft([{c:[.15,1.432,z*.6],u:[.02,.004,0],v:[0,0,.012]},{c:[.205,1.38,z*.8],u:[.012,.008,0],v:[0,0,.012]},{c:[.272,1.15,z],u:[.008,0,0],v:[0,0,.012]},{c:[.28,.98,z],u:[.008,0,0],v:[0,0,.012]}],{mat:BAG,kind:22,seg:6})
 const guitar=(y,rx,z=.17,rz=.055)=>flatRing(y,rx,rz,(y-1.1)*.12,z)                                     // 기타 가방
 loft([guitar(.7,.03),guitar(.715,.12),guitar(.8,.178),guitar(.9,.178),guitar(.99,.14),guitar(1.08,.142),guitar(1.17,.12),guitar(1.24,.062),guitar(1.55,.048),guitar(1.62,.06),guitar(1.76,.056),guitar(1.775,.02)],{mat:BAG,kind:23,box:.8,seg:14})
}
body();head();things()
export const MESH={pos:new Float32Array(pos),nor:new Float32Array(nor),tag:new Float32Array(tag),index:new Uint16Array(index)}

const C={cream:'f2e8d5',mustard:'e8ac2e',coral:'d9533a',navy:'22405f',teal:'2c7d78',camel:'b98753',rose:'d58f8a',sage:'8a9f78',charcoal:'3c434b',sky:'8fbad0',wine:'7d2f3a',denim:'41618a',ink:'262d3a',khaki:'8c7c5c',stone:'c9bfae',black:'1c1b1e',brown:'3f2a20',ash:'6b5547',grey:'bdbab4'}
const rgb=name=>[0,2,4].map(i=>(parseInt(C[name].slice(i,i+2),16)/255)**1.6)
// 옷감: 0 모직, 1 누빔, 2 줄무늬 니트, 3 체크. 머리: 10 짧은, 11 단발, 12 긴, 13 묶은, 14 올린, 15 털모자. 가방: 21 배낭, 22 천 가방, 23 기타
const W=(coat,cloth,hem,pants,hair,tone,extra={})=>({coat,cloth,hem,pants,hair,tone,tall:1,...extra})
const ROWS=[
 [W('camel',0,.42,'ink',11,'black',{tall:.97,bag:22,bagTone:'cream'}),W('navy',1,.8,'denim',10,'black',{tall:1.05,bag:21,bagTone:'mustard'}),W('cream',2,.84,'khaki',13,'brown',{tall:.95}),W('charcoal',0,.5,'ink',10,'grey',{tall:.98,scarf:'wine'})],
 [W('mustard',1,.78,'denim',14,'black',{tall:.96,bag:22,bagTone:'navy'}),W('teal',3,.82,'khaki',10,'brown',{tall:1.04}),W('rose',0,.46,'charcoal',12,'black',{tall:.95})],
 [W('coral',0,.52,'ink',12,'brown',{tall:.97,hold:1,kid:W('mustard',1,.76,'denim',15,'black',{tall:.6,hat:'coral'})}),W('charcoal',1,.8,'ink',10,'black',{tall:1.06,bag:23,bagTone:'black'}),W('sage',2,.8,'denim',11,'brown',{tall:.94,scarf:'cream'})],
 [W('sky',2,.82,'stone',10,'ash',{tall:1.02,hold:-1,kid:W('coral',0,.68,'charcoal',13,'black',{tall:.66,bag:21,bagTone:'sky'})}),W('cream',0,.4,'camel',11,'grey',{tall:.92,scarf:'teal'}),W('navy',0,.48,'ink',10,'black',{tall:1.05,scarf:'mustard'})],
 [W('wine',3,.82,'denim',15,'brown',{tall:1.03,hat:'cream'}),W('stone',0,.44,'ink',13,'black',{tall:.97,bag:21,bagTone:'wine'}),W('teal',1,.76,'charcoal',12,'ash',{tall:.98}),W('camel',2,.82,'denim',10,'black',{tall:1.07,bag:22,bagTone:'charcoal'})],
]
const SPAN=66
// 한 줄의 사람들은 같은 빠르기로 걸어 서로 부딪히지 않는다.
export function crowd(){
 const out=[]
 const put=(p,x,off,z,speed,seed,kid)=>out.push([x,off,z,speed, p.tall,seed,p.cloth===1?1.14:p.cloth===2?1.04:1.08,p.hem, p.hair,p.bag||0,p.hold||0,kid?1:0, ...rgb(p.coat),p.cloth, ...rgb(p.pants),p.scarf?1:0, ...rgb(p.tone), ...rgb(p.bagTone||'ink'), ...rgb(p.scarf||p.hat||'cream')])
 ROWS.forEach((row,r)=>row.forEach((p,i)=>{
  const x=[-.92,.86,-.42,.5,.12][r],z=(i+[.1,.55,.42,.86,.7][r])*SPAN/row.length,speed=[.98,1.1,.84,.92,1.04][r],seed=r*2.3+i*1.7
  put(p,x,0,z,speed,seed);if(p.kid)put({...p.kid,hold:-p.hold},x,p.hold*(.05+1.17*p.kid.tall),z,speed,seed+.6,true)
 }))
 return {data:new Float32Array(out.flat()),count:out.length,stride:out[0].length*4,span:SPAN}
}
