import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { assertFontCoverage, findMissingFontCharacters, readWoff2Characters } from "./font-coverage.mjs"

const font = readFileSync(new URL("../src/styles/dusk-serif.woff2", import.meta.url))

test("DuskSerif 校验报告标题和引句缺少的汉字", () => {
  const dir = mkdtempSync(join(tmpdir(), "font-coverage-"))
  try {
    const characters = readWoff2Characters(font)
    let absent
    for (let code = 0x4e00; code <= 0x9fff; code++) {
      if (!characters.has(code)) {
        absent = String.fromCodePoint(code)
        break
      }
    }
    assert(absent)
    writeFileSync(join(dir, "index.html"), `<h1>清理 Codex 技能目录的两天</h1><p>${absent}</p>`)
    assert.doesNotThrow(() => assertFontCoverage(dir, font))

    writeFileSync(join(dir, "index.html"), `<h2>专业词汇${absent}</h2><blockquote class="editorial-quote">${absent}</blockquote>`)
    assert.deepEqual([...findMissingFontCharacters(dir, font).keys()], [absent])
    assert.throws(() => assertFontCoverage(dir, font), /DuskSerif 标题字体缺少字符/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
