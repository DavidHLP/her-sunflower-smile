import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import { resolve, relative, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { brotliDecompressSync } from "node:zlib"
import { load } from "cheerio/slim"

function readBase128(buffer, cursor) {
  let value = 0
  for (let i = 0; i < 5; i++) {
    assert(cursor.offset < buffer.length, "WOFF2 目录不完整")
    const byte = buffer[cursor.offset++]
    value = value * 128 + (byte & 127)
    if (!(byte & 128)) return value
  }
  throw new Error("WOFF2 长度编码无效")
}

export function readWoff2Characters(buffer) {
  assert.equal(buffer.toString("ascii", 0, 4), "wOF2", "标题字体不是 WOFF2")
  const count = buffer.readUInt16BE(12)
  assert.notEqual(buffer.toString("ascii", 4, 8), "ttcf", "不支持 WOFF2 字体集合")
  const cursor = { offset: 48 }
  let position = 0
  let cmapLocation
  for (let i = 0; i < count; i++) {
    const flags = buffer[cursor.offset++]
    const index = flags & 63
    let tag
    if (index === 63) {
      tag = buffer.toString("ascii", cursor.offset, cursor.offset + 4)
      cursor.offset += 4
    } else {
      tag = index === 0 ? "cmap" : index === 10 ? "glyf" : index === 11 ? "loca" : String(index)
    }
    const version = flags >> 6
    const originalLength = readBase128(buffer, cursor)
    const glyphTable = tag === "glyf" || tag === "loca"
    const transformed = glyphTable ? version !== 3 : version !== 0
    const length = transformed ? readBase128(buffer, cursor) : originalLength
    if (tag === "cmap") {
      assert(!transformed, "不支持转换后的 cmap")
      cmapLocation = { position, length }
    }
    position += length
  }
  assert(cmapLocation, "标题字体缺少 cmap")
  const compressedLength = buffer.readUInt32BE(20)
  const data = brotliDecompressSync(buffer.subarray(cursor.offset, cursor.offset + compressedLength))
  const cmap = data.subarray(cmapLocation.position, cmapLocation.position + cmapLocation.length)
  const characters = new Set()
  let parsed = false
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const record = 4 + i * 8
    const platform = cmap.readUInt16BE(record)
    const encoding = cmap.readUInt16BE(record + 2)
    if (platform !== 0 && !(platform === 3 && (encoding === 1 || encoding === 10))) continue
    const start = cmap.readUInt32BE(record + 4)
    const format = cmap.readUInt16BE(start)
    if (format === 4) {
      parsed = true
      const segments = cmap.readUInt16BE(start + 6) / 2
      const ends = start + 14
      const starts = ends + segments * 2 + 2
      const deltas = starts + segments * 2
      const ranges = deltas + segments * 2
      for (let s = 0; s < segments; s++) {
        const first = cmap.readUInt16BE(starts + s * 2)
        const last = cmap.readUInt16BE(ends + s * 2)
        const delta = cmap.readInt16BE(deltas + s * 2)
        const rangeOffset = cmap.readUInt16BE(ranges + s * 2)
        for (let code = first; code <= last && code !== 0xffff; code++) {
          let glyph
          if (rangeOffset === 0) glyph = (code + delta) & 0xffff
          else {
            glyph = cmap.readUInt16BE(ranges + s * 2 + rangeOffset + (code - first) * 2)
            if (glyph !== 0) glyph = (glyph + delta) & 0xffff
          }
          if (glyph !== 0) characters.add(code)
        }
      }
    } else if (format === 12) {
      parsed = true
      const groups = cmap.readUInt32BE(start + 12)
      for (let g = 0; g < groups; g++) {
        const offset = start + 16 + g * 12
        const first = cmap.readUInt32BE(offset)
        const last = cmap.readUInt32BE(offset + 4)
        const glyph = cmap.readUInt32BE(offset + 8)
        for (let code = first; code <= last; code++) {
          if (glyph + code - first !== 0) characters.add(code)
        }
      }
    }
  }
  assert(parsed, "标题字体缺少可读取的 Unicode 字符映射")
  return characters
}

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = resolve(dir, entry.name)
    if (entry.isDirectory()) return htmlFiles(path)
    return entry.isFile() && entry.name.endsWith(".html") ? [path] : []
  })
}

export function findMissingFontCharacters(distDir, fontBuffer) {
  const available = readWoff2Characters(fontBuffer)
  const missing = new Map()
  for (const file of htmlFiles(distDir)) {
    const $ = load(readFileSync(file, "utf8"))
    const elements = $("h1, h2, h3, .editorial-quote, .folio-pullquote, .pager b, .continue-reading-next strong")
    elements.each((_, element) => {
      const clone = $(element).clone()
      clone.find("script, style").remove()
      if ($(element).closest(".about-hero-copy").length) clone.children("i").remove()
      for (const char of clone.text()) {
        const code = char.codePointAt(0)
        const targeted = (code >= 0x3000 && code <= 0x303f) ||
          (code >= 0x4e00 && code <= 0x9fff) ||
          (code >= 0xff01 && code <= 0xff60)
        if (targeted && !available.has(code)) {
          const pages = missing.get(char) ?? new Set()
          pages.add(relative(distDir, file))
          missing.set(char, pages)
        }
      }
    })
  }
  return missing
}

export function assertFontCoverage(distDir, fontBuffer) {
  const missing = findMissingFontCharacters(distDir, fontBuffer)
  const details = [...missing].map(([char, pages]) => `${char} (${[...pages].join(", ")})`).join("、")
  assert.equal(missing.size, 0, `DuskSerif 标题字体缺少字符：${details}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
  const dist = process.argv[2] ? resolve(process.argv[2]) : resolve(root, "dist")
  const font = process.argv[3] ? resolve(process.argv[3]) : resolve(root, "src/styles/dusk-serif.woff2")
  const missing = findMissingFontCharacters(dist, readFileSync(font))
  console.log(JSON.stringify({
    count: missing.size,
    characters: [...missing.keys()].join(""),
    details: [...missing].map(([char, pages]) => [char, [...pages]]),
  }, null, 2))
}
