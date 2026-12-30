// 홈페이지에 쓰는 게시판 글과 신청 양식을 공개 API로 읽는다.
import {imageUrl,type PageClient,type PageCursor,type PageForm,type PageLink,type PagePost,type PageRequest} from '../cms/extensions/page-client.ts'

export type BoardItem={id:number;order:number;slug:string;title:string;excerpt:string;body:string;image:string;imageAlt:string;fields:Record<string,string>}
export type FormField={key:string;label:string;type:string;required:boolean;options?:string[]}
export type SiteForm={version:number;title:string;description:string;consentText:string;state:string;fields:FormField[]}
export type Cursor=PageCursor
export type Link=PageLink

// 날짜순 게시판은 새로 올린 글이 맨 위에 오고, 나머지는 관리자가 정한 순서를 따른다.
const DATED=new Set(['sermons','news','bulletins','gallery'])
// 글이 하나도 없으면 메뉴에서 감추는 게시판.
export const OPTIONAL=['sermons','school','groups','news','bulletins','gallery','giving'] as const
const FORM='consultation'

const boardItem=(post:PagePost):BoardItem=>({
 id:post.id,order:post.order,slug:post.slug,title:post.title,excerpt:post.excerpt,body:post.bodyHtml||'',
 image:imageUrl(post.imageKey),imageAlt:post.imageAlt,fields:post.fields,
})
const siteForm=(form:PageForm|null):SiteForm|null=>form&&{
 version:form.version,title:form.title,description:form.description||'',consentText:form.consentText||'',state:form.state,fields:form.fields,
}

type PageOptions={list?:PageRequest['list'];post?:PageRequest['post'];form?:boolean;body?:boolean}
export async function loadPage(cms:PageClient,limits:Record<string,number>,{form,...options}:PageOptions={}){
 const data=await cms({boards:limits,latest:DATED,filled:OPTIONAL,form:form?FORM:'',...options})
 return {
  boards:Object.fromEntries(Object.keys(limits).map(slug=>[slug,(data.boards[slug]||[]).map(boardItem)])) as Record<string,BoardItem[]>,
  form:siteForm(data.form),filled:new Set(data.filled),
  list:data.list&&{items:data.list.items.map(boardItem),next:data.list.next},
  post:data.post&&{...data.post,item:boardItem(data.post.item)},
 }
}
