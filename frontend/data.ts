// 홈페이지에 쓰는 게시판 글과 신청 양식을 읽는다.
export type BoardItem={id:number;order:number;slug:string;title:string;excerpt:string;body:string;image:string;imageAlt:string;fields:Record<string,string>}
export type FormField={key:string;label:string;type:string;required:boolean;options?:string[]}
export type SiteForm={version:number;title:string;description:string;consentText:string;state:string;fields:FormField[]}
export type Cursor={order:number;id:number}
type Row={id:number;display_order:number;slug:string;title:string;excerpt:string|null;body:string;image_key:string|null;image_alt:string|null}

const PUBLIC="deleted_at IS NULL AND approval_status='approved' AND visibility='public'"
// 날짜순 게시판은 새로 올린 글이 맨 위에 오고, 나머지는 관리자가 정한 순서를 따른다.
const DATED=new Set(['sermons','news','bulletins','gallery'])
const COLUMNS='id,display_order,slug,title,excerpt,body,image_key,image_alt'

async function withFields(db:D1Database,rows:Row[]):Promise<BoardItem[]>{
 // 글 번호는 JSON 한 값으로 넘겨 D1의 변수 개수 제한에 걸리지 않게 한다.
 const values=rows.length?(await db.prepare(
  `SELECT v.post_id,f.field_key,v.value_text FROM json_each(?) ids
   CROSS JOIN post_field_values v ON v.post_id=ids.value
   JOIN board_fields f ON f.id=v.field_id
   WHERE f.enabled=1 AND f.show_public=1`
 ).bind(JSON.stringify(rows.map(row=>row.id))).all<{post_id:number;field_key:string;value_text:string|null}>()).results:[]
 return rows.map(row=>({
  id:row.id,order:row.display_order,slug:row.slug,title:row.title,excerpt:row.excerpt||'',body:row.body,
  image:row.image_key?'/media/'+row.image_key.split('/').map(encodeURIComponent).join('/'):'',imageAlt:row.image_alt||'',
  fields:Object.fromEntries(values.filter(value=>value.post_id===row.id).map(value=>[value.field_key,value.value_text??''])),
 }))
}

export async function loadBoards(db:D1Database,limits:Record<string,number>):Promise<Record<string,BoardItem[]>>{
 const slugs=Object.keys(limits)
 const lists=await Promise.all(slugs.map(slug=>db.prepare(
  `SELECT ${COLUMNS} FROM posts WHERE board=? AND ${PUBLIC} ORDER BY display_order ASC,id ${DATED.has(slug)?'DESC':'ASC'} LIMIT ?`
 ).bind(slug,limits[slug]).all<Row>()))
 const items=await withFields(db,lists.flatMap(list=>list.results))
 return Object.fromEntries(slugs.map((slug,i)=>[slug,lists[i].results.map(row=>items.find(item=>item.id===row.id)!)]))
}

// 커서 다음 글부터 size개. 다음 쪽이 있으면 next에 이어 볼 위치를 담는다.
export async function loadList(db:D1Database,board:string,size:number,after?:Cursor):Promise<{items:BoardItem[];next:Cursor|null}>{
 const where=after?'AND display_order>=? AND (display_order>? OR id<?)':''
 const rows=(await db.prepare(
  `SELECT ${COLUMNS} FROM posts WHERE board=? AND ${PUBLIC} ${where} ORDER BY display_order ASC,id DESC LIMIT ?`
 ).bind(board,...(after?[after.order,after.order,after.id]:[]),size+1).all<Row>()).results
 const items=await withFields(db,rows.slice(0,size)),last=items.at(-1)
 return {items,next:rows.length>size&&last?{order:last.order,id:last.id}:null}
}

export type Link={slug:string;title:string}
export async function loadPost(db:D1Database,board:string,slug:string):Promise<{item:BoardItem;older:Link|null;newer:Link|null}|null>{
 const row=await db.prepare(`SELECT ${COLUMNS} FROM posts WHERE slug=? AND board=? AND ${PUBLIC}`).bind(slug,board).first<Row>()
 if(!row)return null
 const o=row.display_order
 const [[item],older,newer]=await Promise.all([
  withFields(db,[row]),
  db.prepare(`SELECT slug,title FROM posts WHERE board=? AND ${PUBLIC} AND display_order>=? AND (display_order>? OR id<?) ORDER BY display_order ASC,id DESC LIMIT 1`).bind(board,o,o,row.id).first<Link>(),
  db.prepare(`SELECT slug,title FROM posts WHERE board=? AND ${PUBLIC} AND display_order<=? AND (display_order<? OR id>?) ORDER BY display_order DESC,id ASC LIMIT 1`).bind(board,o,o,row.id).first<Link>(),
 ])
 return {item,older,newer}
}

// 글이 하나도 없는 게시판은 메뉴에서 감춘다.
export async function filledBoards(db:D1Database):Promise<Set<string>>{
 const rows=await db.prepare(
  `SELECT slug FROM boards WHERE slug IN ('sermons','school','groups','news','bulletins','gallery','giving')
   AND EXISTS(SELECT 1 FROM posts WHERE posts.board=boards.slug AND ${PUBLIC})`
 ).all<{slug:string}>()
 return new Set(rows.results.map(row=>row.slug))
}

export async function loadSlugs(db:D1Database,board:string):Promise<string[]>{
 return (await db.prepare(`SELECT slug FROM posts WHERE board=? AND ${PUBLIC} ORDER BY display_order ASC,id DESC LIMIT 200`).bind(board).all<{slug:string}>()).results.map(row=>row.slug)
}

export async function loadForm(db:D1Database):Promise<SiteForm|null>{
 const row=await db.prepare(
  `SELECT title,description,fields_json,consent_text,enabled,updated_at FROM forms WHERE id='consultation' LIMIT 1`
 ).first<{title:string;description:string|null;fields_json:string;consent_text:string|null;enabled:number;updated_at:number}>()
 return row?.enabled?{version:row.updated_at,title:row.title,description:row.description||'',consentText:row.consent_text||'',state:'open',fields:JSON.parse(row.fields_json||'[]') as FormField[]}:null
}
