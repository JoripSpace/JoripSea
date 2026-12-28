import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/index.ts'
import {ASSETS} from '../frontend/generated.ts'
import {memoryD1} from './support/sqlite.ts'

const origin='https://site.example.test'
type Post={title:string,excerpt:string,fields:Record<string,string>}
function setup(){
 const {db,sqlite,close}=memoryD1(true)
 const env={DB:db,SESSION_HASH_SALT:crypto.randomUUID(),DATA_ENCRYPTION_KEY:crypto.randomUUID()}
 const call=(path:string,init:RequestInit={})=>worker.request(origin+path,{...init,headers:{Origin:origin,'CF-Connecting-IP':'198.51.100.4','Content-Type':'application/json',...(init.headers as Record<string,string>??{})}},env)
 const posts=async(board:string)=>(await (await call('/api/cms/v1/boards/'+board+'/posts?pageSize=24')).json()).data as Post[]
 return {sqlite,close,call,posts}
}

test('홈페이지와 화면에 쓰는 파일이 모두 열린다',async()=>{
 const {close,call}=setup()
 try{
  const page=await call('/')
  assert.equal(page.status,200)
  const html=await page.text()
  assert.match(html,/<h1/)
  assert.match(html,/<script type="module" src="\/scene\.js\?v=/)
  assert.doesNotMatch(html,/<!--[a-zA-Z]+-->/)
  assert.match(html,/<link rel="canonical" href="https:\/\/site\.example\.test\/">/)
  assert.match(html,/<meta property="og:image" content="https:\/\/site\.example\.test\/cover\.webp/)
  assert.match(html,/"@type":"Church"/)
  assert.match(html,/051-000-0000/)
  const sitemap=await call('/sitemap.xml')
  assert.equal(sitemap.status,200)
  assert.match(await sitemap.text(),/https:\/\/site\.example\.test\//)
  const robots=await call('/robots.txt')
  assert.equal(robots.status,200)
  assert.match(await robots.text(),/Sitemap: https:\/\/site\.example\.test\/sitemap\.xml/)
  for(const path of Object.keys(ASSETS)){
   const res=await call(path)
   assert.equal(res.status,200,path)
   assert.equal((await call(path,{headers:{'If-None-Match':res.headers.get('ETag')!}})).status,304,path)
  }
 }finally{close()}
})

const PATHS=['/','/about','/worship','/sermons','/school','/welcome','/groups','/news','/bulletins','/gallery','/giving']

test('모든 쪽이 고유한 제목과 설명, 하나의 h1을 가지고 서버에서 그려진다',async()=>{
 const {close,call}=setup()
 try{
  const titles=new Set<string>()
  for(const path of [...PATHS,'/sermons/sermons-1','/news/news-1','/bulletins/bulletins-1']){
   const res=await call(path),html=await res.text()
   assert.equal(res.status,200,path)
   assert.equal(html.match(/<h1[ >]/g)?.length,1,path)
   assert.doesNotMatch(html,/<!--[a-zA-Z_]+-->|data-if=|undefined/,path)
   assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`),path)
   assert.match(html,/<meta name="description" content="[^"]{10,}">/,path)
   titles.add(html.match(/<title>(.*?)<\/title>/)![1])
   for(const [,href] of html.matchAll(/<a[^>]* href="(\/[^"#]*)/g))assert.equal((await call(href)).status,href==='/admin'?302:200,`${path} → ${href}`)
  }
  assert.equal(titles.size,PATHS.length+3)
  const sitemap=await (await call('/sitemap.xml')).text()
  for(const path of [...PATHS,'/sermons/sermons-1'])assert.ok(sitemap.includes(`<loc>${origin}${path}</loc>`),path)
  assert.equal((await call('/sermons/none')).status,404)
  assert.equal((await call('/sermons/news-1')).status,404)
 }finally{close()}
})

test('화면의 각 구역이 읽는 게시판에 글이 있고 제목이 표시된다',async()=>{
 const {close,call,posts}=setup()
 try{
  const boards:Record<string,[string,number]>={gallery:['/gallery',3],worship:['/worship',4],order:['/worship',4],steps:['/welcome',4],faq:['/welcome /school',10],groups:['/groups',8],serve:['/groups',4],stories:['/',3],
   greeting:['/about',5],history:['/about',6],people:['/about',6],places:['/about',3],school:['/school',5],news:['/news',6],bulletins:['/bulletins',4],giving:['/giving',7]}
  for(const [board,[paths,count]] of Object.entries(boards)){
   const html=(await Promise.all(paths.split(' ').map(async path=>(await call(path)).text()))).join('')
   const items=await posts(board)
   assert.equal(items.length,count,board)
   for(const item of items)assert.ok(html.includes(item.title),item.title)
  }
  const [info]=await posts('info')
  assert.equal(info.fields.phone,'051-000-0000')
 }finally{close()}
})

test('설교 목록은 새 글이 맨 위에 오고 지난 글까지 빠짐없이 이어진다',async()=>{
 const {sqlite,close,call}=setup()
 try{
  sqlite.exec("INSERT INTO posts(board,slug,title,excerpt,body,status,published,created_at,updated_at) VALUES('sermons','new-word','새 설교','요약','<p>본문</p><script>alert(1)</script>','published',1,1,1)")
  const seen:string[]=[]
  let path:string|undefined='/sermons'
  for(let turn=0;path&&turn<5;turn++){
   const html:string=await (await call(path)).text()
   seen.push(...[...html.matchAll(/<li><a href="\/sermons\/([^"]+)"/g)].map(m=>m[1]))
   path=html.match(/href="(\/sermons\?after=[^"]+)"/)?.[1]
  }
  assert.equal(seen[0],'new-word')
  assert.equal(seen.length,11)
  assert.equal(new Set(seen).size,11)
  const post=await (await call('/sermons/new-word')).text()
  assert.match(post,/<p>본문<\/p>/)
  assert.doesNotMatch(post,/alert\(1\)/)
  assert.match(post,/href="\/sermons\/sermons-1"/)
  assert.equal((await call('/sermons?after=x')).status,200)
 }finally{close()}
})

test('글이 없는 게시판은 메뉴와 구역에서 빠진다',async()=>{
 const {sqlite,close,call}=setup()
 try{
  sqlite.exec("UPDATE posts SET deleted_at=1 WHERE board IN ('giving','history','school')")
  const html=await (await call('/about')).text()
  assert.doesNotMatch(html,/href="\/giving"|href="\/school"|id="history"|href="#history"/)
  assert.match(html,/id="people"/)
 }finally{close()}
})

test('목록 조회는 게시판 순서 인덱스를 쓴다',()=>{
 const {sqlite,close}=setup()
 try{
  const open="deleted_at IS NULL AND approval_status='approved' AND visibility='public'"
  for(const sql of [
   `SELECT id FROM posts WHERE board='school' AND ${open} ORDER BY display_order ASC,id ASC LIMIT 24`,
   `SELECT id FROM posts WHERE board='sermons' AND ${open} ORDER BY display_order ASC,id DESC LIMIT 9`,
   `SELECT id FROM posts WHERE board='sermons' AND ${open} AND display_order>=3 AND (display_order>3 OR id<9) ORDER BY display_order ASC,id DESC LIMIT 9`,
   `SELECT id FROM posts WHERE board='sermons' AND ${open} AND display_order<=3 AND (display_order<3 OR id>9) ORDER BY display_order DESC,id ASC LIMIT 1`,
   `SELECT slug FROM boards WHERE slug IN ('news','giving') AND EXISTS(SELECT 1 FROM posts WHERE posts.board=boards.slug AND ${open})`,
  ]){
   const plan=(sqlite.prepare('EXPLAIN QUERY PLAN '+sql).all() as {detail:string}[]).map(row=>row.detail).join(' | ')
   assert.match(plan,/idx_(public_posts_(order|recent)|posts_board_public)/,plan)
   assert.doesNotMatch(plan,/SCAN posts|USE TEMP B-TREE FOR ORDER BY/,plan)
  }
 }finally{close()}
})

test('신청 내용은 동의한 경우에만 접수되고 암호화되어 저장된다',async()=>{
 const {sqlite,close,call}=setup()
 try{
  // 화면이 실제로 보내는 값으로 확인한다: 페이지에 담긴 양식 버전이 접수 API와 맞아야 한다.
  const page=await (await call('/')).text()
  const data=JSON.parse(page.match(/<script id="site-data" type="application\/json">([\s\S]*?)<\/script>/)![1]).form
  assert.equal(data.state,'open')
  const sample:Record<string,string>={tel:'010-1234-5678'}
  const values=Object.fromEntries(data.fields.map((f:{key:string,type:string,options:string[]})=>[f.key,f.type==='select'?f.options[0]:sample[f.type]??'홍길동']))
  const send=(consent:boolean)=>call('/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{'Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({version:data.version,consent,values})})
  assert.notEqual((await send(false)).status,201)
  assert.equal((await send(true)).status,201)
  const rows=sqlite.prepare("SELECT payload_cipher FROM form_submissions WHERE form_id='consultation'").all() as {payload_cipher:string}[]
  assert.equal(rows.length,1)
  for(const value of Object.values(values) as string[])assert.ok(!rows[0].payload_cipher.includes(value))
 }finally{close()}
})

test('사진첩은 대표 사진을 우선하고 비공개 글을 숨긴다',async()=>{
 const {sqlite,call,close}=setup()
 try{
  sqlite.exec("UPDATE posts SET image_key='photos/new.webp',image_alt='성탄 연습' WHERE slug='gallery-1'")
  for(const path of ['/gallery','/gallery/gallery-1']){
   const page=await (await call(path)).text()
   assert.ok(page.includes('src="/media/photos/new.webp" alt="성탄 연습"'))
  }
  sqlite.exec("UPDATE posts SET deleted_at=1 WHERE board='gallery'")
  assert.equal((await call('/gallery/gallery-1')).status,404)
  assert.doesNotMatch(await (await call('/')).text(),/href="\/gallery"/)
 }finally{close()}
})
