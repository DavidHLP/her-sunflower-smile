import assert from "node:assert/strict"
import { existsSync, readFileSync, statSync } from "node:fs"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { load } from "cheerio/slim"
import { posts, site } from "../src/generated/content.ts"
import { assertFontCoverage } from "./font-coverage.mjs"

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), "../dist")
const readDist = path => readFileSync(resolve(distDir, path), "utf8")
const pages = ["articles", "about"]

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

const indexHtml = readFileSync(resolve(distDir, "index.html"), "utf8")
assert(indexHtml.includes("dusknotes.theme"), "index.html 缺少首屏主题初始化脚本")

const home = load(indexHtml)
const essay = load(readFileSync(resolve(distDir, "golden-angle/index.html"), "utf8"))
if (site.wallpaper) {
  const base = (process.env.SITE_BASE || "/").replace(/\/?$/, "/")
  const original = "assets/2-sunflower-field.jpg"
  const source = home('.plate source[type="image/webp"]')
  assert.equal(home(".plate img").attr("src"), base + original)
  assert(source.attr("sizes"), "首页封面缺少响应式尺寸")
  const srcset = source.attr("srcset") || ""
  const bytes = Object.fromEntries(srcset.split(",").map(candidate => {
    const [url, width] = candidate.trim().split(/\s+/)
    assert(url.startsWith(base) && url.endsWith(".webp"), `封面路径异常: ${url}`)
    return [width, statSync(resolve(distDir, url.slice(base.length))).size]
  }))
  const originalBytes = statSync(resolve(distDir, original)).size
  console.log(`封面字节数: JPEG ${originalBytes} B, WebP ${JSON.stringify(bytes)} B`)
  assert(bytes["2560w"], "缺少原分辨率 WebP")
  assert(bytes["800w"] > 0 && bytes["800w"] * 10 <= originalBytes, "800w WebP 封面应不超过原图的十分之一")
  const plates = essay(".dusk-plate source")
  assert.equal(plates.length, 2)
  assert(plates.first().attr("sizes"))
  assert.equal(plates.first().attr("sizes"), plates.last().attr("sizes"))
  assert(plates.toArray().every(el => essay(el).attr("srcset") === srcset))
} else {
  assert.equal(home("#cover-bloom").length, 1)
  assert.equal(essay(".dusk-plate.is-chromatic").length, 2)
}

console.log(
  `验证通过：${posts.length} 篇文章、页面产物、Atom 订阅与站点地图`
)

const fontRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
assertFontCoverage(distDir, readFileSync(resolve(fontRoot, "src/styles/dusk-serif.woff2")))
