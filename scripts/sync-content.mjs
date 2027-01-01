import { existsSync, mkdirSync, readFileSync, readdirSync, copyFileSync, writeFileSync } from "node:fs"
import { resolve, dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { marked } from "marked"
import { load } from "cheerio"
import hljs from "highlight.js"

const __dirname = dirname(fileURLToPath(import.meta.url))
const appRoot = resolve(__dirname, "..")
const contentDir = resolve(appRoot, "content")
const generatedDir = resolve(appRoot, "src/generated")
const publicAssetsDir = resolve(appRoot, "public/assets")
const localStylesDir = resolve(appRoot, "src/styles")

mkdirSync(generatedDir, { recursive: true })
mkdirSync(publicAssetsDir, { recursive: true })

// 1. Copy font and optional local-only wallpaper into public/assets/.
const fontSrc = join(localStylesDir, "dusk-serif.woff2")
if (existsSync(fontSrc)) {
  copyFileSync(fontSrc, join(publicAssetsDir, "dusk-serif.woff2"))
}

const localWallpaper = join(appRoot, "cover/2-sunflower-field.jpg")
const hasWallpaper = existsSync(localWallpaper)
if (hasWallpaper) {
  copyFileSync(localWallpaper, join(publicAssetsDir, "2-sunflower-field.jpg"))
}

// 2. Load site metadata from content/site.config.mjs.
const siteModule = await import(pathToFileURL(join(contentDir, "site.config.mjs")).href)
const siteConfig = siteModule.default
const siteMeta = {
  author: siteConfig.author,
  name: siteConfig.name,
  nameZh: siteConfig.nameZh,
  shortName: siteConfig.shortName,
  topics: siteConfig.topics,
  description: siteConfig.description,
  url: (process.env.SITE_URL || "http://localhost:4173").replace(/\/+$/, ""),
  year: siteConfig.year,
  wallpaper: hasWallpaper,
  preview: !process.env.SITE_URL && !process.env.GITHUB_ACTIONS,
  giscus: siteConfig.giscus ?? null
}

// 3. Parse YAML frontmatter subset used by blog posts.
function parseScalar(raw) {
  const val = raw.trim()
  if (val === "true") return true
  if (val === "false") return false
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.startsWith('"') ? JSON.parse(val) : val.slice(1, -1).replace(/''/g, "'")
  }
  if (val.startsWith("[") && val.endsWith("]")) {
    const inner = val.slice(1, -1).trim()
    if (!inner) return []
    return inner.split(",").map(item => parseScalar(item))
  }
  return val
}

function parseFrontmatter(source, file) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (!match) throw new Error(`${file} 缺少 frontmatter`)
  const [, rawMeta, body] = match
  const data = {}
  let currentMapKey = null
  for (const line of rawMeta.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue
    if (/^\s+/.test(line) && currentMapKey) {
      const m = line.match(/^\s+([a-z0-9_-]+):\s*(.+)$/i)
      if (!m) throw new Error(`${file} 无法解析 frontmatter 行: ${line}`)
      data[currentMapKey][m[1]] = parseScalar(m[2])
      continue
    }
    currentMapKey = null
    const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/)
    if (!m) throw new Error(`${file} 无法解析 frontmatter 行: ${line}`)
    const [, key, rest] = m
    if (!rest.trim()) {
      data[key] = {}
      currentMapKey = key
    } else {
      data[key] = parseScalar(rest)
    }
  }
  return { data, body }
}

marked.setOptions({ gfm: true, breaks: false })

function normalizeArticle(markdown, toc = {}, slug) {
  const parts = markdown.split("<!-- English -->")
  if (parts.length > 2) throw new Error(`${slug}.md 存在多个 <!-- English --> 分隔符`)
  const [zhMd, enMd] = parts
  const zhHtml = marked.parse(zhMd.trim())
  const enHtml = enMd === undefined ? null : marked.parse(enMd.trim())

  const $ = load(zhHtml, null, false)
  const $en = enHtml === null ? null : load(enHtml, null, false)

  const zhNodes = $.root().children().toArray()
  const zhContentBlocks = zhNodes.filter(el => el.tagName !== "figure")
  const enContentBlocks = $en ? $en.root().children().toArray().filter(el => el.tagName !== "figure") : null

  if (!zhContentBlocks.length) throw new Error(`${slug}.md 正文为空`)
  if (enContentBlocks && enContentBlocks.length !== zhContentBlocks.length) {
    throw new Error(`${slug}.md 请核对中英文段落数 (zh=${zhContentBlocks.length}, en=${enContentBlocks.length})`)
  }

  function processElement(doc, el) {
    const node = doc(el)
    if (el.tagName === "h2" || el.tagName === "h3") {
      const html = node.html() || ""
      const m = html.match(/\s*\{#([a-z0-9-]+)\}$/)
      if (m) node.attr("id", m[1]).html(html.slice(0, m.index))
    }
    if (el.tagName === "blockquote") {
      const p = node.find("p").first()
      const isQuote = p.text().startsWith("[!quote] ")
      node.addClass(isQuote ? "quote" : "aside")
      if (isQuote) p.html((p.html() || "").slice(9))
    }
    if (el.tagName === "pre") {
      const code = node.find("code")
      const lang = (code.attr("class") || "").replace(/^language-/, "")
      const raw = code.text()
      if (lang && hljs.getLanguage(lang)) {
        code.html(hljs.highlight(raw, { language: lang }).value)
      }
    }
  }

  zhContentBlocks.forEach(el => processElement($, el))
  if (enContentBlocks) enContentBlocks.forEach(el => processElement($en, el))

  if (enContentBlocks) {
    zhContentBlocks.forEach((el, i) => {
      if (enContentBlocks[i].tagName !== el.tagName) {
        throw new Error(`${slug}.md 第 ${i + 1} 个中英文段落类型不同 (${el.tagName} vs ${enContentBlocks[i].tagName})`)
      }
    })
  }

  const lastContent = zhContentBlocks[zhContentBlocks.length - 1]
  if (lastContent?.tagName === "p" && $(lastContent).children().first().is("em")) {
    $(lastContent).addClass("source-note")
    if (enContentBlocks) $en(enContentBlocks[enContentBlocks.length - 1]).addClass("source-note")
  }

  const sections = []
  const firstIsH2 = zhContentBlocks[0]?.tagName === "h2"
  if (!firstIsH2) {
    const [title, titleEn] = toc.start || ["引言", "Introduction"]
    sections.push({ id: "start", title, titleEn })
  }

  let h2Count = 0
  const headingIds = new Map()
  for (const [contentIndex, el] of zhContentBlocks.entries()) {
    const isSubsection = el.tagName === "h3" && Boolean($(el).attr("id"))
    if (el.tagName !== "h2" && !isSubsection) continue
    const h = $(el)
    const id = h.attr("id") || `section-${h2Count + 1}`
    if (sections.some(s => s.id === id)) throw new Error(`${slug}.md 重复的章节锚点 ${id}`)
    h.attr("id", id)
    const enHeadingText = enContentBlocks
      ? $en(isSubsection ? enContentBlocks[contentIndex] : enContentBlocks.filter(n => n.tagName === "h2")[h2Count]).text()
      : h.text()
    const [title, titleEn] = toc[id] || [h.text(), enHeadingText || h.text()]
    sections.push({ id, title, titleEn, ...(isSubsection ? { level: 3 } : {}) })
    headingIds.set(el, id)
    if (!isSubsection) h2Count++
  }

  const langLabel = {
    js: ["JavaScript", "JavaScript"],
    python: ["Python", "Python"],
    css: ["CSS", "CSS"],
    json: ["JSON", "JSON"],
    text: ["文本", "Text"],
    diff: ["差异对照", "Diff"]
  }

  const blocks = []
  let contentIdx = 0
  let codeCounter = 0
  let tableCounter = 0
  let activeSectionId = firstIsH2 ? "" : "start"

  const sectionTextZh = new Map(sections.map(s => [s.id, []]))
  const sectionTextEn = new Map(sections.map(s => [s.id, []]))

  for (const el of zhNodes) {
    if (el.tagName === "figure") {
      blocks.push({
        type: "html",
        tag: "figure",
        sectionId: activeSectionId,
        htmlZh: $.html(el),
        htmlEn: $.html(el)
      })
      continue
    }

    const enEl = enContentBlocks ? enContentBlocks[contentIdx] : null
    const zhNode = $(el)
    const enNode = enEl ? $en(enEl) : null
    const isStartNode = contentIdx === 0 && !firstIsH2
    contentIdx++

    if (el.tagName === "h2" || (el.tagName === "h3" && headingIds.has(el))) {
      const id = headingIds.get(el)
      activeSectionId = id
      blocks.push({
        type: "heading",
        ...(el.tagName === "h3" ? { level: 3 } : {}),
        id,
        sectionId: id,
        htmlZh: zhNode.html() || "",
        htmlEn: enNode ? enNode.html() || "" : zhNode.html() || "",
        textZh: zhNode.text().trim(),
        textEn: enNode ? enNode.text().trim() : zhNode.text().trim()
      })
      sectionTextZh.get(id)?.push(zhNode.text().trim())
      sectionTextEn.get(id)?.push(enNode ? enNode.text().trim() : zhNode.text().trim())
      continue
    }

    if (el.tagName === "pre") {
      codeCounter++
      const zhCode = zhNode.find("code")
      const enCode = enNode?.find("code")
      const lang = (zhCode.attr("class") || "language-text").replace(/^language-/, "")
      const [labelZh, labelEn] = langLabel[lang] || [lang.toUpperCase(), lang.toUpperCase()]
      const rawZh = zhCode.text()
      const rawEn = enCode ? enCode.text() : rawZh
      blocks.push({
        type: "code",
        index: codeCounter,
        sectionId: activeSectionId,
        lang,
        labelZh,
        labelEn,
        htmlZh: zhCode.html() || "",
        htmlEn: enCode ? enCode.html() || "" : zhCode.html() || "",
        rawZh,
        rawEn
      })
      sectionTextZh.get(activeSectionId)?.push(rawZh.trim())
      sectionTextEn.get(activeSectionId)?.push(rawEn.trim())
      continue
    }

    if (el.tagName === "table") {
      tableCounter++
      const textZh = zhNode.find("th,td").toArray().map(c => $(c).text().trim()).join(" ")
      const textEn = enNode ? enNode.find("th,td").toArray().map(c => $en(c).text().trim()).join(" ") : textZh
      blocks.push({
        type: "table",
        index: tableCounter,
        sectionId: activeSectionId,
        htmlZh: $.html(el),
        htmlEn: enEl ? $en.html(enEl) : $.html(el)
      })
      sectionTextZh.get(activeSectionId)?.push(textZh)
      sectionTextEn.get(activeSectionId)?.push(textEn)
      continue
    }

    if (el.tagName === "hr") {
      blocks.push({ type: "hr", sectionId: activeSectionId })
      continue
    }

    if (el.tagName === "h3" && headingIds.has(el)) activeSectionId = headingIds.get(el)
    const textZh = zhNode.text().trim()
    const textEn = enNode ? enNode.text().trim() : textZh
    blocks.push({
      type: "html",
      tag: el.tagName,
      className: zhNode.attr("class") || undefined,
      id: isStartNode ? "start" : (el.tagName === "h3" ? headingIds.get(el) : undefined),
      sectionId: activeSectionId,
      htmlZh: zhNode.html() || "",
      htmlEn: enNode ? enNode.html() || "" : zhNode.html() || ""
    })
    sectionTextZh.get(activeSectionId)?.push(textZh)
    sectionTextEn.get(activeSectionId)?.push(textEn)
  }

  const sectionIndex = sections.map(s => ({
    ...s,
    textZh: (sectionTextZh.get(s.id) || []).join(" "),
    textEn: (sectionTextEn.get(s.id) || []).join(" ")
  }))

  return { blocks, sections: sectionIndex }
}

const postsDir = join(contentDir, "posts")
const mdFiles = readdirSync(postsDir).filter(f => f.endsWith(".md"))
const posts = []

for (const file of mdFiles) {
  const slug = file.slice(0, -3)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || ["index", "about", "articles"].includes(slug)) {
    throw new Error(`${file} 的文章文件名无效或与站点页面重名`)
  }
  const source = readFileSync(join(postsDir, file), "utf8")
  const { data, body } = parseFrontmatter(source, file)
  if (data.draft) continue
  if (!data.title || !data.description || !data.date) {
    throw new Error(`${file} 缺少 title、date 或 description`)
  }
  const topics = Array.isArray(data.topics) ? data.topics : []
  if (topics.some(key => !Object.hasOwn(siteMeta.topics, key)) || new Set(topics).size !== topics.length) {
    throw new Error(`${file} 的 topics 需使用站点已定义的标签，且不能重复`)
  }
  const compiled = normalizeArticle(body, data.toc || {}, slug)
  const dateStr = new Date(data.date).toISOString().slice(0, 10)
  const updatedStr = data.updated ? new Date(data.updated).toISOString().slice(0, 10) : undefined
  posts.push({
    slug,
    url: `${slug}/`,
    title: data.title,
    titleEn: data.titleEn || data.title,
    description: data.description,
    descriptionEn: data.descriptionEn || data.description,
    deck: data.deck || data.description,
    deckEn: data.deckEn || data.descriptionEn || data.deck || data.description,
    date: dateStr,
    updated: updatedStr,
    topics,
    experiment: Boolean(data.experiment),
    comments: data.comments !== false,
    feedId: data.feedId,
    sections: compiled.sections,
    blocks: compiled.blocks
  })
}

posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))

const topicCounts = {}
for (const post of posts) {
  for (const key of post.topics) {
    topicCounts[key] = (topicCounts[key] || 0) + 1
  }
}

writeFileSync(
  join(generatedDir, "content.ts"),
  `// Auto-generated from ./content by scripts/sync-content.mjs\n` +
    `export type TopicKey = ${Object.keys(siteMeta.topics).map(k => JSON.stringify(k)).join(" | ") || "string"}\n` +
    `export interface SectionMeta { level?: 3; id: string; title: string; titleEn: string; textZh: string; textEn: string }\n` +
    `export type ArticleBlock =\n` +
    `  | { type: "heading"; level?: 3; id: string; sectionId: string; htmlZh: string; htmlEn: string; textZh: string; textEn: string }\n` +
    `  | { type: "code"; index: number; sectionId: string; lang: string; labelZh: string; labelEn: string; htmlZh: string; htmlEn: string; rawZh: string; rawEn: string }\n` +
    `  | { type: "table"; index: number; sectionId: string; htmlZh: string; htmlEn: string }\n` +
    `  | { type: "hr"; sectionId: string }\n` +
    `  | { type: "html"; tag: string; className?: string; id?: string; sectionId: string; htmlZh: string; htmlEn: string }\n` +
    `export interface PostData {\n` +
    `  slug: string; url: string; title: string; titleEn: string; description: string; descriptionEn: string;\n` +
    `  deck: string; deckEn: string; date: string; updated?: string; topics: TopicKey[];\n` +
    `  experiment: boolean; comments: boolean; feedId?: string; sections: SectionMeta[]; blocks: ArticleBlock[];\n` +
    `}\n` +
    `export interface SiteData {\n` +
    `  author: string; name: string; nameZh: string; shortName: string; description: string;\n` +
    `  url: string; year: number; wallpaper: boolean; preview: boolean;\n` +
    `  giscus: { repo: string; repoId: string; category: string; categoryId: string } | null;\n` +
    `  topics: Record<string, [string, string]>;\n` +
    `}\n` +
    `export const site: SiteData = ${JSON.stringify(siteMeta, null, 2)};\n` +
    `export const topicCounts: Record<string, number> = ${JSON.stringify(topicCounts, null, 2)};\n` +
    `export const posts: PostData[] = ${JSON.stringify(posts, null, 2)};\n`
)

console.log(`已同步 ${posts.length} 篇文章（壁纸预览: ${hasWallpaper ? "启用" : "回退至程序绘制向日葵"}）→ src/generated/content.ts`)
