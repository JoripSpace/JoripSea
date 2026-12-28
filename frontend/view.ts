import {ASSETS} from './generated.ts'
import type {BoardItem,Link,SiteForm} from './data.ts'

export type Slots=Record<string,string>
export const esc=(value:unknown)=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const lines=(value='')=>value.split('\n').map(line=>line.trim()).filter(Boolean)
const br=(value='')=>lines(value).map(esc).join('<br>')
const web=(value='')=>/^https?:\/\//.test(value)?value:''
const each=(items:BoardItem[]|undefined,draw:(item:BoardItem,i:number)=>string)=>(items??[]).map(draw).join('')
const part=(value:string|undefined,wrap:(text:string)=>string)=>value?wrap(esc(value)):''
const WEEK=['월','화','수','목','금','토','일']

const dateOf=(value='')=>value.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/)
export const day=(value='')=>{const m=dateOf(value);return m?`${Number(m[2])}월 ${Number(m[3])}일`:value}
const fullDay=(value='')=>{const m=dateOf(value);return m?`${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일`:value}

// 모든 쪽이 함께 쓰는 교회 이름과 연락처
export function common(info:BoardItem|undefined,form:SiteForm|null):Slots{
 const f=info?.fields??{},phone=f.phone||''
 const social=[['유튜브',f.youtube],['인스타그램',f.instagram],['카카오톡 채널',f.kakao]].filter(([,url])=>web(url))
 return {
  name:esc(info?.title||'교회'),phone:esc(phone),tel:esc(phone.replace(/[^\d+]/g,'')),address:esc(f.address),mapq:encodeURIComponent((f.address||'').split(',')[0]),
  order:esc(f.order),business:esc(f.business),pastor:esc(f.pastor),office:esc(f.office),notice:esc(form?.description||''),
  tips:lines(f.notice).map(line=>`<li>${esc(line)}</li>`).join(''),
  social:social.map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`).join(''),
 }
}

const newsRow=(n:BoardItem)=>`<li><a href="/news/${esc(n.slug)}"><b>${esc(day(n.fields.date))}</b><span><strong>${esc(n.title)}</strong>${esc(n.excerpt)}</span></a></li>`
const paperRow=(p:BoardItem)=>`<li><a href="/bulletins/${esc(p.slug)}"><b>${esc(day(p.fields.date))}</b><strong>${esc(p.title)}</strong><span>${esc(p.excerpt)}</span></a></li>`
const qa=(items:BoardItem[]|undefined,group:string)=>each(items?.filter(q=>(q.fields.group||'새가족')===group),q=>`<div><dt>${esc(q.title)}</dt><dd>${br(q.excerpt)}</dd></div>`)
const verse=(s:BoardItem)=>[s.fields.verse,s.fields.speaker].filter(Boolean).map(esc).join(', ')

// 게시판 이름마다 화면에 넣을 자리와 모양
const DRAW:Record<string,(items:BoardItem[],info?:BoardItem)=>Slots>={
 worship:items=>({
  signs:each(items.slice(0,5),w=>`<li class="sign"><b>${esc(w.fields.time)}</b><h3>${esc(w.fields.day)} ${esc(w.title)}</h3><p>${esc(w.excerpt)}</p><p>${esc(w.fields.place)}</p></li>`),
  times:each(items,w=>`<li><b>${esc(w.fields.time)}</b><div><h3>${esc(w.title)}</h3><p>${esc(w.excerpt)}</p></div><p><strong>${esc(w.fields.day)}, ${esc(w.fields.place)}</strong>${esc(w.fields.care)}</p></li>`),
 }),
 order:items=>{
  let from=0
  return {order_:each(items,o=>{const min=Math.max(1,parseInt(o.fields.minutes)||5),at=from;from+=min;return `<li style="--m:${min}"><b>${at?`${at}분`:'시작'}</b><h3>${esc(o.title)}</h3><p>${esc(o.excerpt)}</p></li>`})}
 },
 steps:items=>({steps:each(items,s=>`<li><span>${esc(s.fields.week)}</span><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></li>`)}),
 sermons:([s])=>({sermon:s?`<blockquote>${esc(s.excerpt)}</blockquote><p><strong>${esc(s.title)}</strong> ${verse(s)}</p><p><a class="more" href="/sermons/${esc(s.slug)}">말씀 전체 읽기</a><a class="more" href="/sermons">지난 설교 보기</a></p>`:''}),
 groups:items=>({groups:WEEK.map(d=>[d,items.filter(g=>(g.fields.day||'').trim().startsWith(d))] as const).map(([d,list])=>`<li class="${list.length?'':'rest'}"><b>${d}</b>${each(list,g=>`<div><span>${esc(g.fields.time)}</span><h3>${esc(g.title)}</h3><p>${esc(g.excerpt)}</p><span>${esc(g.fields.place)}</span></div>`)}</li>`).join('')}),
 stories:items=>({stories:each(items,s=>`<li><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p><span>${esc(s.fields.who)}</span></li>`)}),
 news:items=>({latest:each(items,newsRow)}),
 bulletins:items=>({papers:each(items,paperRow),paper:items[0]?`<a href="/bulletins/${esc(items[0].slug)}"><b>${esc(day(items[0].fields.date))}</b><strong>${esc(items[0].title)}</strong><span>${esc(items[0].excerpt)}</span></a><a class="more" href="/bulletins">지난 주보 보기</a>`:'<p>아직 올린 주보가 없습니다.</p>'}),
 greeting:([hello,...rest],info)=>({
  greeting:hello?`<h2>${esc(hello.title)}</h2><div class="body">${hello.body}</div>${part(info?.fields.pastor,name=>`<p class="sign-off">담임목사 <b>${name}</b></p>`)}`:'',
  promises:each(rest,p=>`<li><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></li>`),
 }),
 history:items=>({history:each(items,h=>`<li><b>${esc(h.fields.year)}</b><div><h3>${esc(h.title)}</h3><p>${esc(h.excerpt)}</p></div></li>`)}),
 people:items=>({people:each(items,p=>`<li>${p.image?`<img src="${esc(p.image)}" alt="${esc(p.imageAlt||p.title)}" loading="lazy">`:''}<span>${esc(p.fields.role)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></li>`)}),
 places:items=>({places:each(items,p=>`<li><b>${esc(p.fields.floor)}</b><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></li>`)}),
 faq:items=>({faq:qa(items,'새가족'),care:qa(items,'아이와 부모')}),
 school:items=>({school:each(items,s=>`<li><b>${esc(s.fields.age)}</b><div><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></div><p><strong>${esc(s.fields.time)}</strong>${esc(s.fields.place)}${part(s.fields.teacher,name=>`<br>담당 ${name}`)}</p></li>`)}),
 serve:items=>({serve:each(items,s=>`<li><span>${esc(s.fields.when)}</span><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></li>`)}),
 giving:items=>{
  const share=(g:BoardItem)=>Math.min(100,parseFloat(g.fields.share)||0)
  return {giving:each(items.filter(g=>!share(g)),g=>`<li><h3>${esc(g.title)}</h3><p>${br(g.excerpt)}</p></li>`),shares:each(items.filter(share),g=>`<li style="--share:${share(g)}%"><b>${share(g)}%</b><h3>${esc(g.title)}</h3><p>${esc(g.excerpt)}</p></li>`)}
 },
}
export const drawBoards=(boards:Record<string,BoardItem[]>,info?:BoardItem):Slots=>Object.assign({},...Object.entries(boards).map(([slug,items])=>DRAW[slug]?.(items,info)??{}))

function photo(item:BoardItem){
 const file:Record<string,string>={'gallery-1':'piano','gallery-2':'guitar','gallery-3':'beach'}
 const sample=Object.hasOwn(file,item.slug)?'/'+file[item.slug]+'.webp':''
 const src=item.image||(sample&&item.fields.sample==='사용'?sample+'?v='+ASSETS[sample].version:'')
 return src?'<img src="'+esc(src)+'" alt="'+esc(item.imageAlt||item.title)+'" loading="lazy">':''
}

// 목록과 본문이 있는 게시판
export const LIST:Record<string,(items:BoardItem[])=>Slots>={
 gallery:items=>({photos:each(items,s=>`<li><a href="/gallery/${esc(s.slug)}">${photo(s)}<time>${esc(fullDay(s.fields.date))}</time><h2>${esc(s.title)}</h2></a></li>`)}),
 sermons:items=>({sermonList:each(items,s=>`<li><a href="/sermons/${esc(s.slug)}"><time>${esc(day(s.fields.date))}</time><div><h2>${esc(s.title)}</h2><p>${esc(s.excerpt)}</p></div><span>${verse(s)}</span></a></li>`)}),
 news:items=>({newsList:each(items,newsRow)}),
 bulletins:items=>({paperList:each(items,paperRow)}),
}

const youtube=(url='')=>url.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1]
export function drawPost(board:string,item:BoardItem,older:Link|null,newer:Link|null):Slots{
 const f=item.fields,dates=['이전 글','다음 글'],link=web(f.link),id=youtube(f.link),ask=lines(f.questions)
 const near=(label:string,to:Link|null)=>to?`<a href="/${board}/${esc(to.slug)}"><span>${label}</span><strong>${esc(to.title)}</strong></a>`:''
 return {
  title:esc(item.title),
  meta:[fullDay(f.date),f.time,f.place,f.verse,f.speaker].filter(Boolean).map(esc).join('<i></i>'),
  body:(board==='gallery'?photo(item):'')+item.body,
  video:id?`<button type="button" class="video" data-video="${id}">설교 영상 보기</button>`:link?`<a class="video" href="${esc(link)}" target="_blank" rel="noopener">설교 영상 보기</a>`:'',
  questions:ask.length?`<div class="ask"><h2>함께 나눌 질문</h2><ol>${ask.map(q=>`<li>${esc(q)}</li>`).join('')}</ol></div>`:'',
  around:older||newer?`<nav class="around" aria-label="앞뒤 글">${near(dates[0],older)}${near(dates[1],newer)}</nav>`:'',
 }
}
