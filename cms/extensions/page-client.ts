import type {Context,Hono} from 'hono'
import type {AppEnv} from '../../src/types.ts'
import type {PageContent,PageCursor} from './page-content.ts'

export type {PageContent,PageCursor,PageEntry,PageForm,PageLink,PageList,PagePost} from './page-content.ts'
export type PageClient=ReturnType<typeof createPageClient>
export type PageRequest={
 boards?:Record<string,number>;latest?:ReadonlySet<string>;filled?:readonly string[];slugs?:readonly string[]
 list?:{board:string;size:number;after?:PageCursor};post?:{board:string;slug:string};form?:string;body?:boolean
}

const queryOf=({boards={},latest,filled=[],slugs=[],list,post,form,body}:PageRequest)=>new URLSearchParams(Object.entries({
 boards:Object.entries(boards).map(([slug,limit])=>`${slug}:${limit}${latest?.has(slug)?':latest':''}`).join(','),
 filled:filled.join(','),slugs:slugs.join(','),
 list:list?`${list.board}:${list.size}`:'',after:list?.after?`${list.after.order}-${list.after.id}`:'',
 post:post?`${post.board}/${post.slug}`:'',form:form||'',body:body?'1':'',
}).filter(([,value])=>value))

// 같은 워커의 공개 API로 화면에 쓸 글을 읽는다. 방문자 쿠키는 넘기지 않아 공개 글만 받는다.
export function createPageClient(app:Hono<AppEnv>,c:Context<AppEnv>){
 return async(request:PageRequest):Promise<PageContent>=>{
  const res=await app.request(`${new URL(c.req.url).origin}/api/cms/v1/page-content?${queryOf(request)}`,{headers:{Accept:'application/json'}},c.env)
  if(!res.ok)throw new Error(`cms_request_failed:${res.status}`)
  return (await res.json() as {data:PageContent}).data
 }
}
export const imageUrl=(key:string)=>key?'/media/'+key.split('/').map(encodeURIComponent).join('/'):''
