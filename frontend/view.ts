import type {SiteData} from './data.ts'

export const esc=(value:string)=>String(value||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const lines=(value='')=>value.split('\n').map(line=>line.trim()).filter(Boolean)
const web=(value='')=>/^https?:\/\//.test(value)?value:''
const day=(value='')=>{const m=value.match(/(\d{4})\D(\d{1,2})\D(\d{1,2})/);return m?`${Number(m[2])}월 ${Number(m[3])}일`:value}
const WEEK=['월','화','수','목','금','토','일']

export function view({boards,form}:SiteData){
 const info=boards.info?.[0],f=info?.fields??{},name=info?.title||'교회',phone=f.phone||'',groups=boards.groups??[]
 const slots:Record<string,string>={
  name:esc(name),phone:esc(phone),tel:esc(phone.replace(/[^\d+]/g,'')),address:esc(f.address),business:esc(f.business),pastor:esc(f.pastor),order:esc(f.order),
  notice:esc(form?.description||''),tips:lines(f.notice).map(l=>`<li>${esc(l)}</li>`).join(''),
  worship:(boards.worship??[]).slice(0,5).map(w=>`<li class="sign"><b>${esc(w.fields.time)}</b><h3>${esc(w.fields.day)} ${esc(w.title)}</h3><p>${esc(w.excerpt)}</p><p>${esc(w.fields.place)}</p></li>`).join(''),
  steps:(boards.steps??[]).map(s=>`<li><span>${esc(s.fields.week)}</span><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></li>`).join(''),
  sermons:(boards.sermons??[]).map((s,i)=>{const url=web(s.fields.link);return `<li class="${i?'':'on'}"><button type="button" aria-expanded="${!i}"><span>${esc(day(s.fields.date))}</span>${esc(s.title)}</button><div><blockquote>${esc(s.excerpt)}</blockquote><p>${esc(s.fields.verse)}, ${esc(s.fields.speaker)}${url?` <a href="${esc(url)}" target="_blank" rel="noopener">영상 보기</a>`:''}</p></div></li>`}).join(''),
  groups:WEEK.map(d=>[d,groups.filter(g=>(g.fields.day||'').trim().startsWith(d))] as const).map(([d,list])=>`<li class="${list.length?'':'rest'}"><b>${d}</b>${list.map(g=>`<div><span>${esc(g.fields.time)}</span><h3>${esc(g.title)}</h3><p>${esc(g.excerpt)}</p><span>${esc(g.fields.place)}</span></div>`).join('')}</li>`).join(''),
  stories:(boards.stories??[]).map(s=>`<li><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p><span>${esc(s.fields.who)}</span></li>`).join(''),
  news:(boards.news??[]).map(n=>`<li><b>${esc(day(n.fields.date))}</b><h3>${esc(n.title)}</h3><p>${esc(n.excerpt)}</p></li>`).join(''),
 }
 const schema={'@type':'Church',name,telephone:phone,address:f.address||'',description:info?.excerpt||''}
 return {slots,schema}
}
