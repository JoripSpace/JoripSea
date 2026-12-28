import type {Context,Hono} from 'hono'
import type {AppEnv} from '../src/types.ts'
import {sanitizeRichText} from '../src/modules/posts/rich-text.ts'
import {PAGES,ASSETS} from './generated.ts'
import {filledBoards,loadBoards,loadForm,loadList,loadPost,loadSlugs,type BoardItem,type Cursor,type SiteForm} from './data.ts'
import {LIST,common,drawBoards,drawPost,esc,type Slots} from './view.ts'

type Page={file:string;title:string;description:string;boards:Record<string,number>;list?:{board:string;size:number};form?:boolean}
const MANY=60
const SITE:Record<string,Page>={
 '/':{file:'home',title:'',description:'예배 시간과 지난 주일 말씀, 교회 소식을 확인하고 방문을 신청하세요.',boards:{worship:5,sermons:1,news:4,bulletins:1,stories:6},form:true},
 '/about':{file:'about',title:'교회 소개',description:'담임목사 인사말과 교회의 약속, 걸어온 길, 섬기는 사람들과 공간을 소개합니다.',boards:{greeting:12,history:MANY,people:MANY,places:20}},
 '/worship':{file:'worship',title:'예배와 오시는 길',description:'예배 시간과 장소, 예배 순서, 오시는 길과 주차를 안내합니다.',boards:{worship:20,order:20}},
 '/sermons':{file:'sermons',title:'설교',description:'주일 설교의 본문과 요약, 함께 나눌 질문을 모았습니다.',boards:{},list:{board:'sermons',size:8}},
 '/school':{file:'school',title:'교회학교',description:'아기부터 청년까지 나이별 예배 시간과 장소, 담당 교사를 안내합니다.',boards:{school:20,faq:MANY}},
 '/welcome':{file:'welcome',title:'새가족 안내',description:'네 번의 일요일로 이어지는 새가족 과정과 자주 묻는 질문을 확인하고 방문을 신청하세요.',boards:{steps:12,faq:MANY},form:true},
 '/groups':{file:'groups',title:'소모임과 봉사',description:'요일과 시간, 동네로 찾는 소모임과 함께하는 봉사를 소개합니다.',boards:{groups:MANY,serve:20}},
 '/news':{file:'news',title:'소식',description:'교회의 모임과 행사, 알림과 주보를 확인하세요.',boards:{bulletins:4},list:{board:'news',size:10}},
 '/bulletins':{file:'bulletins',title:'주보',description:'주일 예배 순서와 그 주의 알림을 모은 주보입니다.',boards:{},list:{board:'bulletins',size:12}},
 '/gallery':{file:'gallery',title:'사진첩',description:'예배와 교회학교, 함께한 날들을 사진으로 만나세요.',boards:{},list:{board:'gallery',size:9}},
 '/giving':{file:'giving',title:'헌금 안내',description:'헌금하는 방법과 기부금 영수증, 헌금이 쓰이는 곳을 안내합니다.',boards:{giving:30}},
}
const POST:Record<string,string>={sermons:'sermon',news:'post',gallery:'album',bulletins:'bulletin'}

const safeJson=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c')
const fill=(html:string,slots:Slots)=>html.replace(/<!--([a-zA-Z_]+)-->/g,(_,name:string)=>slots[name]??'')
// 보여 줄 글이 없는 구역과 메뉴는 통째로 뺀다.
const prune=(html:string,has:(name:string)=>boolean)=>html
 .replace(/<(section|li|a) data-if="(\w+)"[\s\S]*?<\/\1>/g,(whole,_tag,name:string)=>has(name)?whole.replace(` data-if="${name}"`,''):'')

type View={file:string;path:string;canonical:string;title:string;description:string;slots:Slots;boards:Record<string,BoardItem[]>;form:SiteForm|null;filled:Set<string>;type?:string;schema?:Record<string,unknown>}
function render(origin:string,view:View):string{
 const info=view.boards.info?.[0],f=info?.fields??{},name=info?.title||'교회',cover=`${origin}/cover.webp?v=${ASSETS['/cover.webp'].version}`
 const title=view.title?`${view.title} | ${name}`:`${name} | 예배 시간과 새가족 안내`,url=origin+view.canonical
 const church={'@context':'https://schema.org','@type':'Church',name,telephone:f.phone||'',address:f.address||'',url:origin+'/',image:cover}
 const schema=view.schema?{'@context':'https://schema.org',...view.schema,url,publisher:church}:church
 const head=[
  `<title>${esc(title)}</title>`,
  `<meta name="description" content="${esc(view.description)}">`,
  `<link rel="canonical" href="${esc(url)}">`,
  `<meta property="og:title" content="${esc(view.title?title:`${name} | 막막한 날에도 길은 열립니다`)}">`,
  `<meta property="og:description" content="${esc(view.description)}">`,
  `<meta property="og:type" content="${view.type||'website'}">`,
  `<meta property="og:site_name" content="${esc(name)}">`,
  '<meta property="og:locale" content="ko_KR">',
  `<meta property="og:url" content="${esc(url)}">`,
  `<meta property="og:image" content="${esc(cover)}">`,
  '<meta name="twitter:card" content="summary_large_image">',
  `<script type="application/ld+json">${safeJson(schema)}</script>`,
 ].join('\n')
 const slots:Slots={...common(info,view.form),...view.slots,head,page:view.file==='home'?'home':'inner',
  scripts:view.file==='home'?PAGES.scene:'',apply:''}
 const main=prune(PAGES[view.file].replace('<!--apply-->',PAGES.apply),name=>view.filled.has(name)||Boolean(slots[name]))
 const layout=prune(PAGES.layout,name=>view.filled.has(name)).replaceAll(`<a href="${view.path}">`,`<a href="${view.path}" aria-current="page">`)
 return fill(layout.replace('<!--main-->',()=>main),slots)
  .replace('</body>',()=>`<script id="site-data" type="application/json">${safeJson({form:view.form})}</script>\n</body>`)
}

const cursor=(value?:string):Cursor|undefined=>{const m=value?.match(/^(\d{1,9})-(\d{1,12})$/);return m?{order:Number(m[1]),id:Number(m[2])}:undefined}
const clean=(items:BoardItem[])=>items.map(item=>({...item,body:sanitizeRichText(item.body)}))
const send=(c:Context<AppEnv>,view:View)=>c.html(render(new URL(c.req.url).origin,view),200,{'Cache-Control':'max-age=0, must-revalidate'})

async function showPage(c:Context<AppEnv>,path:string,page:Page){
 const db=c.env.DB,after=page.list?cursor(c.req.query('after')):undefined
 const base={file:page.file,path,canonical:path,title:page.title,description:page.description}
 try{
  const [boards,form,filled,list]=await Promise.all([
   loadBoards(db,{info:1,...page.boards}),page.form?loadForm(db):null,filledBoards(db),page.list?loadList(db,page.list.board,page.list.size,after):null])
  if(boards.greeting)boards.greeting=clean(boards.greeting)
  const slots=drawBoards(boards,boards.info[0])
  if(page.list&&list)Object.assign(slots,LIST[page.list.board](list.items),{pager:after||list.next?`<nav class="pager" aria-label="목록 넘기기">${after?`<a href="${path}">최근 글로</a>`:''}${list.next?`<a href="${path}?after=${list.next.order}-${list.next.id}">지난 글 더 보기</a>`:''}</nav>`:''})
  return send(c,{...base,canonical:after?`${path}?after=${after.order}-${after.id}`:path,slots,boards,form,filled})
 }catch(error){
  console.error('홈페이지 글을 읽지 못했습니다',error)
  return send(c,{...base,slots:{},boards:{},form:null,filled:new Set()})
 }
}

export function registerFrontend(app:Hono<AppEnv>){
 for(const [path,page] of Object.entries(SITE))app.get(path,c=>showPage(c,path,page))
 for(const [board,file] of Object.entries(POST))app.get(`/${board}/:slug`,async(c,next)=>{
  const db=c.env.DB,[post,boards,filled]=await Promise.all([loadPost(db,board,c.req.param('slug')),loadBoards(db,{info:1}),filledBoards(db)])
  if(!post)return next()
  const [item]=clean([post.item]),path=`/${board}/${item.slug}`,date=item.fields.date?.replace(/\D+/g,'-').replace(/-$/,'')
  return send(c,{file,path:`/${board}`,canonical:path,title:item.title,description:item.excerpt||SITE['/'+board].description,slots:drawPost(board,item,post.older,post.newer),boards,form:null,filled,
   type:'article',schema:{'@type':'Article',headline:item.title,description:item.excerpt,...(/^\d{4}-\d{1,2}-\d{1,2}$/.test(date||'')?{datePublished:date}:{})}})
 })
 app.get('/sitemap.xml',async c=>{
  const origin=new URL(c.req.url).origin,filled=await filledBoards(c.env.DB),boards=Object.keys(POST)
  const pages=Object.keys(SITE).filter(path=>!['sermons','school','groups','news','bulletins','gallery','giving'].includes(path.slice(1))||filled.has(path.slice(1)))
  const posts=(await Promise.all(boards.map(async board=>(await loadSlugs(c.env.DB,board)).map(slug=>`/${board}/${encodeURIComponent(slug)}`)))).flat()
  return c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages,...posts].map(path=>` <url><loc>${esc(origin+path)}</loc></url>`).join('\n')}\n</urlset>\n`,200,{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'})
 })
 app.get('/robots.txt',c=>c.text(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${new URL(c.req.url).origin}/sitemap.xml\n`,200,{'Cache-Control':'public, max-age=3600'}))
 app.get('*',(c,next)=>{
  if(!Object.hasOwn(ASSETS,c.req.path))return next()
  const asset=ASSETS[c.req.path]
  const etag='"'+asset.version+'"'
  c.header('Cache-Control',c.req.query('v')===asset.version?'public, max-age=31536000, immutable':'no-cache')
  c.header('ETag',etag)
  if(c.req.header('If-None-Match')===etag)return c.body(null,304)
  c.header('Content-Type',asset.type)
  return c.body(Uint8Array.from(atob(asset.data),ch=>ch.charCodeAt(0)))
 })
}
