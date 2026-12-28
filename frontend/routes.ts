import type {Hono} from 'hono'
import type {AppEnv} from '../src/types.ts'
import {PAGE,ASSETS} from './generated.ts'
import {loadSiteData,type SiteData} from './data.ts'
import {view,esc} from './view.ts'

const safeJson=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c')

function render(origin:string,data:SiteData):string{
 const {slots,schema}=view(data)
 const cover=`${origin}/cover.webp?v=${ASSETS['/cover.webp'].version}`
 const head=[
  `<link rel="canonical" href="${esc(origin)}/">`,
  '<meta property="og:type" content="website">',
  `<meta property="og:site_name" content="${esc(String(schema.name))}">`,
  '<meta property="og:locale" content="ko_KR">',
  `<meta property="og:url" content="${esc(origin)}/">`,
  `<meta property="og:image" content="${esc(cover)}">`,
  '<meta name="twitter:card" content="summary_large_image">',
  `<script type="application/ld+json">${safeJson({'@context':'https://schema.org',...schema,url:origin+'/',image:cover})}</script>`,
 ].join('\n')
 return PAGE
  .replace(/<!--([a-zA-Z]+)-->/g,(whole,name:string)=>slots[name]??whole)
  .replace('</head>',()=>head+'\n</head>')
  .replace('</body>',()=>`<script id="site-data" type="application/json">${safeJson(data)}</script>\n</body>`)
}

export function registerFrontend(app:Hono<AppEnv>){
 app.get('/',async c=>{
  let data:SiteData={boards:{},form:null}
  try{data=await loadSiteData(c.env.DB)}catch(error){console.error('홈페이지 글을 읽지 못했습니다',error)}
  return c.html(render(new URL(c.req.url).origin,data),200,{'Cache-Control':'max-age=0, must-revalidate'})
 })
 app.get('/sitemap.xml',c=>c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n <url><loc>${esc(new URL(c.req.url).origin)}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n`,200,{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'}))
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
