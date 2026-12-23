import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const appRoot = resolve(__dirname, "..")
const distDir = resolve(appRoot, "dist")
const contentPath = resolve(appRoot, "src/generated/content.ts")

if (!existsSync(distDir)) {
  throw new Error("请先运行 astro build 生成 dist/")
}

const raw = readFileSync(contentPath, "utf8")
const siteMatch = raw.match(/export const site: SiteData = (\{[\s\S]*?\n\});/)
const postsMatch = raw.match(/export const posts: PostData\[\] = (\[[\s\S]*?\n\]);/)
if (!siteMatch || !postsMatch) throw new Error("无法解析 src/generated/content.ts")

const site = JSON.parse(siteMatch[1])
const posts = JSON.parse(postsMatch[1])
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

const updated = posts.map(p => p.updated || p.date).sort().at(-1) || new Date().toISOString().slice(0, 10)
const feedXml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN">
 <title>${esc(site.nameZh)} · ${esc(site.name)}</title>
 <id>urn:uuid:34053060-b82e-4a57-b023-9c64a89dcb1a</id>
 <author><name>${esc(site.author)}</name></author>
 <link href="${esc(site.url)}/"/>
 <link rel="self" href="${esc(site.url)}/feed.xml"/>
 <updated>${updated}T00:00:00Z</updated>
${posts.map(p => ` <entry>
  <title>${esc(p.title)}</title>
  <id>${esc(p.feedId || `${site.url}/${p.url}`)}</id>
  <link href="${esc(site.url)}/${esc(p.url)}"/>
  <published>${p.date}T00:00:00Z</published>
  <updated>${p.updated || p.date}T00:00:00Z</updated>
  <summary>${esc(p.description)}</summary>
 </entry>`).join("\n")}
</feed>
`

const pages = ["/", "/articles.html", "/projects.html", "/about.html", ...posts.map(p => `/${p.url}`)]
const sitemapXml = `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(u => ` <url><loc>${esc(site.url)}${esc(u)}</loc></url>`).join("\n")}
</urlset>
`

writeFileSync(resolve(distDir, "feed.xml"), feedXml)
writeFileSync(resolve(distDir, "sitemap.xml"), sitemapXml)
console.log(`已生成 dist/feed.xml 与 dist/sitemap.xml（${posts.length} 篇文章，${pages.length} 个页面）`)
