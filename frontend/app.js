const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const site=(()=>{try{return JSON.parse($('#site-data').textContent)}catch(error){console.error(error);return {form:null}}})()

function el(tag,props={},...children){
 const node=document.createElement(tag)
 for(const [key,value] of Object.entries(props)){
  if(key in node)node[key]=value
  else node.setAttribute(key,value)
 }
 node.append(...children.filter(child=>child!=null))
 return node
}

// 신청 양식: 항목은 관리자에서 바꾼 그대로 그린다.
const choose=(()=>{
 const form=$('#form'),notice=$('#notice'),result=$('#result'),data=site.form
 if(!form)return ()=>{}
 if(!data){notice.textContent='지금은 온라인 신청을 받지 않습니다. 전화로 문의해 주세요.';return ()=>{}}
 const name=field=>field.label+(field.required?'':' (선택)')
 const pickers=new Map()
 const picker=field=>{
  const hidden=el('input',{type:'hidden',name:field.key})
  const buttons=field.options.map(option=>el('button',{type:'button','aria-pressed':'false',textContent:option,onclick:()=>set(hidden.value===option&&!field.required?'':option)}))
  const set=value=>{hidden.value=value;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===value)));form.dispatchEvent(new Event('input'))}
  pickers.set(field.key,value=>{if(field.options.includes(value))set(value)})
  return el('div',{className:'pick',role:'group','aria-label':field.label},el('span',{textContent:name(field)}),el('div',{},...buttons),hidden)
 }
 const text=field=>{
  const input=el(field.type==='textarea'?'textarea':'input',{name:field.key,required:field.required})
  if(field.type==='textarea')input.rows=3
  else input.type=field.type
  return el('label',{className:field.type==='textarea'?'write wide':'write'},el('span',{textContent:name(field)}),input)
 }
 $('#fields').replaceChildren(...data.fields.map(field=>field.type==='select'?picker(field):text(field)))
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.addEventListener('input',()=>{key=crypto.randomUUID();result.textContent=''})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  const values=Object.fromEntries(new FormData(form))
  const missing=data.fields.find(field=>field.type==='select'&&field.required&&!values[field.key])
  if(missing){result.textContent=`'${missing.label}'에서 하나를 골라 주세요.`;return}
  const button=$('button[type=submit]',form)
  button.disabled=true
  result.textContent='보내는 중입니다.'
  try{
   const res=await fetch('/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values})})
   if(!res.ok||!(await res.json()).ok)throw Error('submit '+res.status)
   form.reset()
   $$('.pick input',form).forEach(input=>{input.value=''})
   $$('.pick button',form).forEach(b=>b.setAttribute('aria-pressed','false'))
   key=crypto.randomUUID()
   result.textContent=form.dataset.done
  }catch(error){
   console.error(error)
   result.textContent='접수됐는지 확인하지 못했습니다. 내용을 확인하고 다시 보내 주세요.'
  }finally{button.disabled=false}
 })
 return (field,value)=>pickers.get(field)?.(value)
})()

// 메뉴: 좁은 화면에서 전체 메뉴를 펼친다.
{const open=$('.open'),menu=$('#menu'),set=on=>{menu.hidden=!on;open.setAttribute('aria-expanded',String(on));open.textContent=on?'닫기':'메뉴';document.body.classList.toggle('locked',on)}
menu.addEventListener('click',event=>{if(event.target.closest('a'))set(false)})
open.addEventListener('click',()=>set(menu.hidden))
addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){set(false);open.focus()}})
matchMedia('(min-width:1101px)').addEventListener('change',()=>set(false))}

// 설교 영상은 누른 뒤에 불러온다.
$('button.video')?.addEventListener('click',({currentTarget:button})=>button.replaceWith(el('iframe',{className:'video',src:`https://www.youtube-nocookie.com/embed/${button.dataset.video}?autoplay=1`,title:'설교 영상',allow:'autoplay; encrypted-media; fullscreen; picture-in-picture'})))
$('.print')?.addEventListener('click',()=>print())

// 발자국: 화면을 내리는 만큼 한 걸음씩 찍힌다.
{const steps=$$('.steps li'),walk=()=>steps.forEach((li,i)=>{const r=li.getBoundingClientRect(),t=(innerHeight*.92-r.top)/(innerHeight*.45)-(innerWidth>1100?i*.42:0);li.style.setProperty('--walk',[0,22,47,72,100][Math.round(Math.max(0,Math.min(1,t))*4)]+'%')})
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){addEventListener('scroll',walk,{passive:true});walk()}}
