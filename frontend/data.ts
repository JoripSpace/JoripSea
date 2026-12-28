// 홈페이지에 쓰는 게시판 글과 신청 양식을 한 번에 읽는다.
export type BoardItem={slug:string;title:string;excerpt:string;image:string;imageAlt:string;fields:Record<string,string>}
export type FormField={key:string;label:string;type:string;required:boolean;options?:string[]}
export type SiteForm={version:number;title:string;description:string;consentText:string;state:string;fields:FormField[]}
export type SiteData={boards:Record<string,BoardItem[]>;form:SiteForm|null}

const BOARD_SLUGS=['info','worship','steps','sermons','groups','stories','news'] as const

export async function loadSiteData(db:D1Database):Promise<SiteData>{
 const lists=await Promise.all(BOARD_SLUGS.map(slug=>db.prepare(
  `SELECT id,slug,title,excerpt,image_key,image_alt FROM posts
   WHERE board=? AND deleted_at IS NULL AND approval_status='approved' AND visibility='public'
   ORDER BY display_order ASC,id ASC LIMIT 24`
 ).bind(slug).all<{id:number;slug:string;title:string;excerpt:string|null;image_key:string|null;image_alt:string|null}>()))
 const ids=lists.flatMap(list=>list.results.map(row=>row.id))
 const values=ids.length?(await db.prepare(
  `SELECT v.post_id,f.field_key,v.value_text FROM post_field_values v
   JOIN board_fields f ON f.id=v.field_id
   WHERE v.post_id IN (${ids.map(()=>'?').join(',')}) AND f.enabled=1 AND f.show_public=1`
 ).bind(...ids).all<{post_id:number;field_key:string;value_text:string|null}>()).results:[]
 const boards=Object.fromEntries(BOARD_SLUGS.map((slug,index)=>[slug,lists[index].results.map(row=>({
  slug:row.slug,title:row.title,excerpt:row.excerpt||'',image:row.image_key?'/media/'+row.image_key.split('/').map(encodeURIComponent).join('/'):'',imageAlt:row.image_alt||'',
  fields:Object.fromEntries(values.filter(value=>value.post_id===row.id).map(value=>[value.field_key,value.value_text??''])),
 }))]))
 const row=await db.prepare(
  `SELECT title,description,fields_json,consent_text,enabled,updated_at FROM forms WHERE id='consultation' LIMIT 1`
 ).first<{title:string;description:string|null;fields_json:string;consent_text:string|null;enabled:number;updated_at:number}>()
 const form=row?.enabled?{version:row.updated_at,title:row.title,description:row.description||'',consentText:row.consent_text||'',state:'open',fields:JSON.parse(row.fields_json||'[]') as FormField[]}:null
 return {boards,form}
}
