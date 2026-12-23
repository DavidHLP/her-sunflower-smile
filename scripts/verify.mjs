import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { load } from "cheerio"

const __dirname = dirname(fileURLToPath(import.meta.url))
const appRoot = resolve(__dirname, "..")
const distDir = resolve(appRoot, "dist")
const contentPath = resolve(appRoot, "src/generated/content.ts")

assert(existsSync(resolve(distDir, "index.html")), "dist/index.html 缺失")
for (const page of ["articles", "projects", "about", "golden-angle", "sunflower"]) {
  assert(existsSync(resolve(distDir, page, "index.html")), `dist/${page}/index.html 缺失`)
}
assert(existsSync(resolve(distDir, "feed.xml")), "dist/feed.xml 缺失")
assert(existsSync(resolve(distDir, "sitemap.xml")), "dist/sitemap.xml 缺失")
assert(existsSync(resolve(distDir, "assets/dusk-serif.woff2")), "字体资产 dusk-serif.woff2 缺失")

const raw = readFileSync(contentPath, "utf8")
const siteMatch = raw.match(/export const site: SiteData = (\{[\s\S]*?\n\});/)
const postsMatch = raw.match(/export const posts: PostData\[\] = (\[[\s\S]*?\n\]);/)
assert(siteMatch && postsMatch, "无法解析 generated content")

const site = JSON.parse(siteMatch[1])
const posts = JSON.parse(postsMatch[1])
assert(posts.length >= 2, `期望至少 2 篇文章，实际 ${posts.length}`)

const golden = posts.find(p => p.slug === "golden-angle")
assert(golden, "缺少 golden-angle 文章")
assert.deepEqual(
  golden.sections.map(s => s.id),
  ["start", "dress", "fingertips", "blooms", "field", "epilogue"],
  `golden-angle 章节结构异常: ${golden.sections.map(s => s.id).join(", ")}`
)
assert(
  golden.blocks.some(b => b.type === "html" && b.tag === "blockquote" && b.sectionId === "fingertips"),
  "golden-angle 缺少指尖引句块"
)

const sunflower = posts.find(p => p.slug === "sunflower")
assert(sunflower, "缺少 sunflower 文章")
assert(sunflower.sections.length === 11, `sunflower 章节数异常: ${sunflower.sections.length}`)
assert(sunflower.blocks.some(b => b.type === "table"), "sunflower 缺少表格块")
assert(sunflower.blocks.some(b => b.type === "code"), "sunflower 缺少代码块")

const feed = load(readFileSync(resolve(distDir, "feed.xml"), "utf8"), { xml: true })
const sitemap = load(readFileSync(resolve(distDir, "sitemap.xml"), "utf8"), { xml: true })
assert.equal(feed("feed > title").text(), `${site.nameZh} · ${site.name}`)
assert.equal(feed("entry > link").length, posts.length)
assert.equal(sitemap("loc").length, 4 + posts.length)

if (site.wallpaper) {
  assert(existsSync(resolve(distDir, "assets/2-sunflower-field.jpg")), "本地预览壁纸未复制到 dist/assets")
}

const indexHtml = readFileSync(resolve(distDir, "index.html"), "utf8")
assert(indexHtml.includes("dusknotes.theme"), "index.html 缺少首屏主题初始化脚本")

console.log(
  `验证通过：${posts.length} 篇文章、${sitemap("loc").length} 个站点地图条目、RSS、字体、交互实验与双语章节结构完整`
)
