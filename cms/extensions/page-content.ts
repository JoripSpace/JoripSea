import type {Hono} from 'hono'
import {parseEnabledModuleIds} from '../../src/admin/modules.ts'
import {formAvailability} from '../../src/modules/forms/service.ts'
import {boardPostOrder,publicPostClause} from '../../src/modules/posts/boards.ts'
import {sanitizeRichText} from '../../src/modules/posts/rich-text.ts'
import type {AppEnv} from '../../src/types.ts'

type FormRow=Parameters<typeof formAvailability>[0]
type BoardRow={slug:string;default_sort:string}
type PostRow={id:number;display_order:number;slug:string;category:string|null;title:string;excerpt:string|null;body?:string;image_key:string|null;image_alt:string|null;fields_json:string}
export type PagePost={id:number;order:number;slug:string;category:string;title:string;excerpt:string;bodyHtml?:string;imageKey:string;imageAlt:string;fields:Record<string,string>}
export type PageForm=ReturnType<typeof formContract>
export type PageCursor={order:number;id:number}
export type PageList={items:PagePost[];next:PageCursor|null}
export type PageLink={slug:string;title:string}
export type PageEntry={item:PagePost;older:PageLink|null;newer:PageLink|null}
export type PageContent={boards:Record<string,PagePost[]>;filled:string[];slugs:Record<string,string[]>;list:PageList|null;post:PageEntry|null;form:PageForm|null}

const MAX_BOARDS=20
const DEFAULT_LIMIT=24
const MAX_SLUGS=200
const SLUG=/^[a-z0-9][a-z0-9_-]{0,79}$/
// 게시판이름[:개수[:latest]] — latest는 같은 순서 안에서 새로 올린 글을 위에 둔다.
const BOARD_SPEC=/^([a-z0-9][a-z0-9_-]{0,79})(?::([1-9]\d?|100)(:latest)?)?$/
// 게시판이름/글주소
const POST_SPEC=/^([a-z0-9][a-z0-9_-]{0,79})\/(.{1,200})$/s
const CURSOR=/^(\d{1,9})-(\d{1,12})$/
const LATEST='display_order ASC,id DESC'
const FIELDS=`(SELECT json_group_object(f.field_key,v.value_text) FROM post_field_values v
  JOIN board_fields f ON f.id=v.field_id WHERE v.post_id=posts.id AND f.enabled=1 AND f.show_public=1) fields_json`
const columns=(body:boolean)=>`id,display_order,slug,category,title,excerpt,${body?'body,':''}image_key,image_alt,${FIELDS}`

const names=(value?:string)=>[...new Set((value||'').split(',').filter(Boolean))]
const postContract=(row:PostRow):PagePost=>({
 id:row.id,order:row.display_order,slug:row.slug,category:row.category||'',title:row.title,excerpt:row.excerpt||'',
 ...(row.body===undefined?{}:{bodyHtml:sanitizeRichText(row.body)}),
 imageKey:row.image_key||'',imageAlt:row.image_alt||'',fields:JSON.parse(row.fields_json),
})
function formContract(row:FormRow){
 return {slug:row.slug,title:row.title,description:row.description,fields:JSON.parse(row.fields_json),consentText:row.consent_text,version:row.updated_at,state:formAvailability(row)}
}
const publicPosts=(board:string)=>{
 const open=publicPostClause(board)
 return {sql:`${open.sql} AND visibility='public'`,values:open.values}
}

type Query={
 boards:{slug:string;limit:number;latest:boolean}[];filled:string[];slugs:string[]
 list:{slug:string;size:number;after:PageCursor|null}|null
 post:{board:string;slug:string}|null
 form:string;body:boolean
}
// 잘못된 요청이면 null.
function readQuery(get:(key:string)=>string|undefined):Query|null{
 const specs=names(get('boards')).map(spec=>BOARD_SPEC.exec(spec)),filled=names(get('filled')),slugs=names(get('slugs')),form=get('form')||''
 const list=get('list')?BOARD_SPEC.exec(get('list')!):null,after=get('after')?CURSOR.exec(get('after')!):null
 const post=get('post')?POST_SPEC.exec(get('post')!):null
 if(specs.includes(null)||(get('list')&&!list)||(get('after')&&!(after&&list))||(get('post')&&!post))return null
 if([specs,filled,slugs].some(items=>items.length>MAX_BOARDS)||![...filled,...slugs,...(form?[form]:[])].every(slug=>SLUG.test(slug)))return null
 return {
  boards:(specs as RegExpExecArray[]).map(([,slug,limit,latest])=>({slug,limit:Number(limit||DEFAULT_LIMIT),latest:Boolean(latest)})),filled,slugs,
  list:list&&{slug:list[1],size:Number(list[2]||DEFAULT_LIMIT),after:after&&{order:Number(after[1]),id:Number(after[2])}},
  post:post&&{board:post[1],slug:post[2]},form,body:get('body')==='1',
 }
}

const listQuery=(db:D1Database,{slug,size,after}:NonNullable<Query['list']>)=>{
 const posts=publicPosts(slug)
 // 다음 쪽이 있는지 알 수 있게 하나 더 읽는다.
 return db.prepare(`SELECT ${columns(false)} FROM posts WHERE ${posts.sql} ${after?'AND display_order>=? AND (display_order>? OR id<?)':''} ORDER BY ${LATEST} LIMIT ?`)
  .bind(...posts.values,...(after?[after.order,after.order,after.id]:[]),size+1)
}
const readList=(rows:PostRow[],size:number):PageList=>{
 const items=rows.slice(0,size).map(postContract),last=items.at(-1)
 return {items,next:rows.length>size&&last?{order:last.order,id:last.id}:null}
}
// 글 하나와 앞뒤 글.
const postQueries=(db:D1Database,{board,slug}:NonNullable<Query['post']>)=>{
 const posts=publicPosts(board)
 const near=(where:string,order:string)=>db.prepare(`WITH here AS (SELECT id here_id,display_order here_order FROM posts WHERE slug=? AND board=?)
  SELECT slug,title FROM here CROSS JOIN posts WHERE ${posts.sql} AND ${where} ORDER BY ${order} LIMIT 1`).bind(slug,board,...posts.values)
 return [
  db.prepare(`SELECT ${columns(true)} FROM posts WHERE ${posts.sql} AND slug=?`).bind(...posts.values,slug),
  near('display_order>=here_order AND (display_order>here_order OR id<here_id)',LATEST),
  near('display_order<=here_order AND (display_order<here_order OR id>here_id)','display_order DESC,id ASC'),
 ]
}

// 화면을 서버에서 그릴 때 쓰는 공개 API. 누구나 볼 수 있는 내용만 담고, 한 화면에 필요한 글을 한 번에 준다.
export function registerPageContent(app:Hono<AppEnv>){
 app.get('/api/cms/v1/page-content',async c=>{
  const query=readQuery(key=>c.req.query(key))
  if(!query)return c.json({error:'invalid_query'},400)
  const db=c.env.DB,wanted=[...query.boards.map(board=>board.slug),...query.filled,...query.slugs,query.list?.slug,query.post?.board].filter(Boolean)
  const [settings,rows,forms]=await db.batch<unknown>([
   db.prepare("SELECT setting_value FROM site_settings WHERE setting_key='enabled_modules'"),
   db.prepare('SELECT slug,default_sort FROM boards WHERE enabled=1 AND member_only=0 AND paid_access_enabled=0 AND slug IN (SELECT value FROM json_each(?))').bind(JSON.stringify(wanted)),
   db.prepare('SELECT * FROM forms WHERE slug=? AND enabled=1').bind(query.form),
  ])
  const modules=parseEnabledModuleIds((settings.results[0] as {setting_value:string}|undefined)?.setting_value)
  const open=new Map(modules.has('posts')?(rows.results as BoardRow[]).map(board=>[board.slug,board]):[])
  const boards=query.boards.filter(board=>open.has(board.slug)),filled=query.filled.filter(slug=>open.has(slug)),slugs=query.slugs.filter(slug=>open.has(slug))
  const list=query.list&&open.has(query.list.slug)?query.list:null,post=query.post&&open.has(query.post.board)?query.post:null
  const statements=[
   ...boards.map(({slug,limit,latest})=>{
    const posts=publicPosts(slug)
    return db.prepare(`SELECT ${columns(query.body)} FROM posts WHERE ${posts.sql} ORDER BY ${latest?LATEST:boardPostOrder(open.get(slug)!)} LIMIT ?`).bind(...posts.values,limit)
   }),
   ...filled.map(slug=>{
    const posts=publicPosts(slug)
    return db.prepare(`SELECT id FROM posts WHERE ${posts.sql} LIMIT 1`).bind(...posts.values)
   }),
   ...slugs.map(slug=>{
    const posts=publicPosts(slug)
    return db.prepare(`SELECT slug FROM posts WHERE ${posts.sql} ORDER BY ${LATEST} LIMIT ?`).bind(...posts.values,MAX_SLUGS)
   }),
   ...(list?[listQuery(db,list)]:[]),
   ...(post?postQueries(db,post):[]),
  ]
  const results=(statements.length?await db.batch<PostRow>(statements):[]).map(result=>result.results)
  const take=(count:number)=>results.splice(0,count)
  const boardRows=take(boards.length),filledRows=take(filled.length),slugRows=take(slugs.length),[listRows]=take(list?1:0),[found,older,newer]=take(post?3:0)
  const form=modules.has('forms')?forms.results[0] as FormRow|undefined:undefined
  const data:PageContent={
   boards:Object.fromEntries(boards.map(({slug},i)=>[slug,boardRows[i].map(postContract)])),
   filled:filled.filter((_,i)=>filledRows[i].length>0),
   slugs:Object.fromEntries(slugs.map((slug,i)=>[slug,slugRows[i].map(row=>row.slug)])),
   list:list?readList(listRows,list.size):null,
   post:found?.[0]?{item:postContract(found[0]),older:older[0]??null,newer:newer[0]??null}:null,
   form:form?formContract(form):null,
  }
  return c.json({data,meta:{apiVersion:'v1'}},200,{'Cache-Control':'public, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff'})
 })
}
