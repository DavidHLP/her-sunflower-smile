import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { load } from "cheerio/slim"
import { posts, site } from "../src/generated/content.ts"

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), "../dist")
const readDist = path => readFileSync(resolve(distDir, path), "utf8")
const pages = ["articles", "projects", "about"]

for (const page of pages) {
  assert(existsSync(resolve(distDir, page, "index.html")), `dist/${page}/index.html 缺失`)
}

// The custom article layout looks up these sections by ID.
const golden = posts.find(p => p.slug === "golden-angle")
assert.deepEqual(
  golden?.sections.map(s => s.id),
  ["start", "dress", "fingertips", "blooms", "field", "epilogue"],
  "golden-angle 章节结构异常"
)
const goldenPage = load(readDist("golden-angle/index.html"))
assert(goldenPage("#fingertips blockquote").text().trim(), "golden-angle 缺少指尖引句")

const sunflower = load(readDist("sunflower/index.html"))
assert(sunflower('[role="region"] table').length, "sunflower 缺少表格区域")
assert(sunflower(".codebox:has([data-copy-code]) pre code").length, "sunflower 缺少带复制按钮的代码块")

const feed = load(readDist("feed.xml"), { xml: true })
const sitemap = load(readDist("sitemap.xml"), { xml: true })
const postUrls = posts.map(p => `${site.url}/${p.slug}/`).sort()
const pageUrls = pages.map(page => `${site.url}/${page}/`)
assert.equal(feed("feed > title").text(), site.name)
assert.deepEqual(Array.from(feed("entry > link"), link => link.attribs.href).sort(), postUrls)
assert.deepEqual(
  Array.from(sitemap("url > loc"), loc => sitemap(loc).text()).sort(),
  [`${site.url}/`, ...pageUrls, ...postUrls].sort()
)

if (site.wallpaper) {
  assert(existsSync(resolve(distDir, "assets/2-sunflower-field.jpg")), "本地预览壁纸未复制到 dist/assets")
}

const indexHtml = readFileSync(resolve(distDir, "index.html"), "utf8")
assert(indexHtml.includes("dusknotes.theme"), "index.html 缺少首屏主题初始化脚本")

console.log(
  `验证通过：${posts.length} 篇文章、页面产物、Atom 订阅与站点地图`
)
