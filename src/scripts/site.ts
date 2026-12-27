import { drawSunflower } from "../lib/sunflower"
import { withBase } from "../lib/url"
import { initDuskPlateAperture, initPhyllotaxisField } from "./phyllotaxis"
import { initFooterStatus } from "./status"
import { initComments } from "./comments"

type Lang = "zh-CN" | "en"
type Theme = "light" | "dark"

interface SearchPostItem {
  slug: string
  url: string
  title: string
  titleEn: string
  description: string
  descriptionEn: string
}

interface SearchSectionItem {
  id: string
  title: string
  titleEn: string
  textZh: string
  textEn: string
}

type SearchPayload =
  | { mode: "posts"; posts: SearchPostItem[] }
  | {
      mode: "article"
      slug: string
      titleZh: string
      titleEn: string
      dekZh: string
      dekEn: string
      sections: SearchSectionItem[]
    }

function getLang(): Lang {
  return document.documentElement.lang === "en" ? "en" : "zh-CN"
}

function getTheme(): Theme {
  return document.documentElement.hasAttribute("data-night") ? "dark" : "light"
}

function isEnglish(): boolean {
  return getLang() === "en"
}

let noticeTimer: number | undefined
function showNotice(message: string): void {
  const el = document.getElementById("notice")
  if (!el) return
  el.textContent = message
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    el.textContent = ""
  }, 2400)
}

function applyLocalizedAttributes(lang: Lang): void {
  const en = lang === "en"
  const body = document.body

  const title = en ? body.dataset.titleEn : body.dataset.titleZh
  if (title) document.title = title

  const desc = en ? body.dataset.descEn : body.dataset.descZh
  if (desc) {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) meta.content = desc
  }

  document.querySelectorAll<HTMLElement>("[data-label-zh][data-label-en]").forEach(el => {
    const val = en ? el.dataset.labelEn : el.dataset.labelZh
    if (!val) return
    el.setAttribute("aria-label", val)
    if (el.hasAttribute("data-sync-title")) el.title = val
  })

  document.querySelectorAll<HTMLElement>("[data-title-zh][data-title-en]").forEach(el => {
    const val = en ? el.dataset.titleEn : el.dataset.titleZh
    if (val) el.title = val
  })

  document.querySelectorAll<HTMLImageElement>("img[data-alt-zh][data-alt-en]").forEach(img => {
    const val = en ? img.dataset.altEn : img.dataset.altZh
    if (val) img.alt = val
  })

  document.querySelectorAll<HTMLInputElement>("input[data-placeholder-zh][data-placeholder-en]").forEach(input => {
    const val = en ? input.dataset.placeholderEn : input.dataset.placeholderZh
    if (val) input.placeholder = val
  })

  const themeBtn = document.getElementById("theme")
  if (themeBtn) updateThemeLabel(themeBtn, getTheme())

  document.querySelectorAll<HTMLButtonElement>("#language button[lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.getAttribute("lang") === lang))
  })
}

function updateThemeLabel(button: HTMLElement, theme: Theme): void {
  const en = isEnglish()
  const label = theme === "dark"
    ? en ? "Switch to light mode" : "切换至浅色"
    : en ? "Switch to dark mode" : "切换至深色"
  button.setAttribute("aria-label", label)
  button.title = label
}

function initLanguageAndTheme(): void {
  const setLanguage = (next: Lang) => {
    if (getLang() === next) return
    document.documentElement.lang = next
    try {
      localStorage.setItem("dusknotes.lang", next)
    } catch {}
    applyLocalizedAttributes(next)
    window.dispatchEvent(new CustomEvent("dusknotes:lang", { detail: next }))
  }

  document.querySelectorAll<HTMLButtonElement>("#language button[lang]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("lang") === "en" ? "en" : "zh-CN"
      setLanguage(target)
    })
  })

  const themeBtn = document.getElementById("theme")
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next: Theme = getTheme() === "dark" ? "light" : "dark"
      if (next === "dark") {
        document.documentElement.setAttribute("data-night", "")
      } else {
        document.documentElement.removeAttribute("data-night")
      }
      try {
        localStorage.setItem("dusknotes.theme", next)
      } catch {}
      updateThemeLabel(themeBtn, next)
      window.dispatchEvent(new CustomEvent("dusknotes:theme", { detail: next }))
    })
  }

  // Sync attributes on initial load (pre-paint script already set lang & data-night).
  applyLocalizedAttributes(getLang())
}

function initBackToTop(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-od-id="back-top"]').forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault()
      window.scrollTo({ top: 0 })
    })
  })
}

function initSearchDialog(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-od-id="search-dialog"]')
  const openBtn = document.getElementById("search")
  const closeBtn = document.getElementById("close")
  const input = dialog?.querySelector<HTMLInputElement>('[data-od-id="search-query"]')
  const results = dialog?.querySelector<HTMLElement>("#results")
  const dataEl = document.getElementById("search-data")
  if (!dialog || !openBtn || !closeBtn || !input || !results || !dataEl) return

  let payload: SearchPayload
  try {
    payload = JSON.parse(dataEl.textContent || "{}") as SearchPayload
  } catch {
    return
  }

  let renderedPosts: { en: boolean; posts: SearchPostItem[] } | undefined

  const renderResults = () => {
    const en = isEnglish()
    const term = input.value.trim().toLowerCase()

    if (payload.mode === "posts") {
      const matched = payload.posts.filter(p =>
        [p.title, p.description, p.titleEn, p.descriptionEn].join(" ").toLowerCase().includes(term)
      )
      const previous = renderedPosts
      if (
        previous?.en === en &&
        previous.posts.length === matched.length &&
        matched.every((post, i) => post === previous.posts[i])
      ) return

      renderedPosts = { en, posts: matched }
      results.replaceChildren()
      if (matched.length === 0) {
        results.textContent = en
          ? "No posts found. Try a different keyword."
          : "没有匹配的文章，试试其他关键词。"
        return
      }
      for (const post of matched) {
        const a = document.createElement("a")
        a.href = withBase(post.url)
        a.dataset.odId = `result-${post.slug}`
        a.append(document.createTextNode(en ? post.titleEn : post.title))
        const span = document.createElement("span")
        span.className = "small"
        span.textContent = en ? post.descriptionEn : post.description
        a.append(span)
        results.append(a)
      }
      return
    }

    results.replaceChildren()
    const matched = payload.sections
      .map((s, i) => {
        const title = en ? s.titleEn : s.title
        const rawText = en ? s.textEn : s.textZh
        const fullText =
          i === 0
            ? [en ? payload.titleEn : payload.titleZh, en ? payload.dekEn : payload.dekZh, rawText]
                .filter(Boolean)
                .join(" ")
            : rawText
        const at = fullText.toLowerCase().indexOf(term)
        const hit =
          !term || at >= 0 || title.toLowerCase().includes(term) || s.title.toLowerCase().includes(term)
        if (!hit) return null
        let snippet = ""
        if (term && at >= 0) {
          const radius = en ? 44 : 16
          snippet =
            (at > radius ? "…" : "") +
            fullText.slice(Math.max(0, at - radius), at + term.length + radius * 2) +
            "…"
        }
        return { id: s.id, title, snippet }
      })
      .filter((x): x is { id: string; title: string; snippet: string } => x !== null)

    if (matched.length === 0) {
      results.textContent = en
        ? "No matching sections. Try another search."
        : "没有找到匹配的章节，换个关键词试试。"
      return
    }

    for (const item of matched) {
      const a = document.createElement("a")
      a.href = `#${item.id}`
      a.dataset.odId = `result-${item.id}`
      a.append(document.createTextNode(item.title))
      if (item.snippet) {
        const span = document.createElement("span")
        span.className = "small"
        span.textContent = item.snippet
        a.append(span)
      }
      a.addEventListener("click", e => {
        e.preventDefault()
        dialog.close()
        const target = document.getElementById(item.id)
        if (target) {
          window.history.replaceState(null, "", `#${item.id}`)
          target.scrollIntoView()
        }
      })
      results.append(a)
    }
  }

  openBtn.addEventListener("click", () => {
    input.value = ""
    renderResults()
    if (!dialog.open) dialog.showModal()
    requestAnimationFrame(() => input.focus())
  })

  closeBtn.addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", () => {
    if (dialog.open) return
    renderedPosts = undefined
    results.replaceChildren()
  })
  dialog.addEventListener("cancel", e => {
    e.preventDefault()
    dialog.close()
  })
  dialog.addEventListener("keydown", e => {
    if (e.key === "Escape" && !e.isComposing && dialog.open) {
      e.preventDefault()
      dialog.close()
    }
  })
  dialog.addEventListener("click", e => {
    if (e.target === dialog) dialog.close()
  })
  input.addEventListener("input", renderResults)
  input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) {
      results.querySelector<HTMLAnchorElement>("a")?.click()
    }
  })
  window.addEventListener("dusknotes:lang", () => {
    if (dialog.open) renderResults()
  })
}

function initCodeBlocks(): void {
  document.querySelectorAll<HTMLElement>(".codebox").forEach(box => {
    const wrapBtn = box.querySelector<HTMLButtonElement>(".wrap-option")
    const copyBtn = box.querySelector<HTMLButtonElement>("[data-copy-code]")
    let copyTimer: number | undefined

    if (wrapBtn) {
      wrapBtn.addEventListener("click", () => {
        const next = box.dataset.wrap === "off"
        box.dataset.wrap = next ? "on" : "off"
        wrapBtn.setAttribute("aria-pressed", String(next))
      })
    }

    if (copyBtn) {
      const labelZh = copyBtn.querySelector<HTMLElement>('[data-lang="zh"]')
      const labelEn = copyBtn.querySelector<HTMLElement>('[data-lang="en"]')
      const setLabel = (zh: string, en: string) => {
        if (labelZh) labelZh.textContent = zh
        if (labelEn) labelEn.textContent = en
      }

      copyBtn.addEventListener("click", async () => {
        window.clearTimeout(copyTimer)
        const activeCode = box.querySelector<HTMLElement>(
          isEnglish() ? 'code[data-lang="en"]' : 'code[data-lang="zh"]'
        )
        const text = activeCode?.textContent || ""
        try {
          await navigator.clipboard.writeText(text)
          setLabel("已复制", "Copied")
        } catch {
          const selection = window.getSelection()
          let copied = false
          if (activeCode && selection) {
            selection.selectAllChildren(activeCode)
            try {
              copied = document.execCommand("copy")
            } catch {}
            if (copied) selection.removeAllRanges()
          }
          setLabel(copied ? "已复制" : "已选中，请手动复制", copied ? "Copied" : "Selected. Copy manually.")
        }
        copyTimer = window.setTimeout(() => setLabel("复制代码", "Copy code"), 2800)
      })
    }
  })
}

function initTocAndPermalinks(): void {
  const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>("#sections a[href^='#']"))
  if (tocLinks.length > 0) {
    const sections = tocLinks.flatMap(link => {
      const section = document.getElementById(link.getAttribute("href")!.slice(1))
      return section ? [{ link, section }] : []
    })
    let activeLink = tocLinks.find(link => link.getAttribute("aria-current") === "location")

    const updateCurrent = () => {
      let current = sections[0]?.link
      for (const { link, section } of sections) {
        if (section.getBoundingClientRect().top <= 120) current = link
      }
      if (current === activeLink) return
      activeLink?.removeAttribute("aria-current")
      current?.setAttribute("aria-current", "location")
      activeLink = current
    }
    updateCurrent()
    window.addEventListener("scroll", updateCurrent, { passive: true })
  }

  document.querySelectorAll<HTMLButtonElement>(".permalink[data-section-id]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.sectionId
      if (!id) return
      const url = new URL(window.location.href)
      url.hash = id
      try {
        await navigator.clipboard.writeText(url.href)
        showNotice(isEnglish() ? "Section link copied" : "已复制章节链接")
      } catch {
        window.prompt(isEnglish() ? "Copy this section link" : "请复制章节链接", url.href)
      }
    })
  })
}

function initCoverParallaxAndCanvases(): void {
  const motion = window.matchMedia?.("screen and (prefers-reduced-motion: no-preference)")
  const containers = Array.from(document.querySelectorAll<HTMLElement>("[data-cover-parallax]"))

  if (containers.length > 0 && motion) {
    const update = () => {
      for (const container of containers) {
        const media = container.querySelector<HTMLElement>("img, canvas")
        if (!media) continue
        if (!motion.matches) {
          media.style.removeProperty("transform")
          continue
        }
        const { top, height } = container.getBoundingClientRect()
        const start = Math.min(window.innerHeight, top + window.scrollY)
        const travel = Math.max(1, start + height)
        const shift = 4 * Math.min(1, Math.max(0, (start - top) / travel))
        media.style.transform = `translateY(${shift}%) scale(1.04)`
      }
    }
    motion.addEventListener("change", update)
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    update()
  }

  const sunflowers = Array.from(document.querySelectorAll<HTMLCanvasElement>("canvas[data-sunflower-canvas]"))
  if (sunflowers.length > 0) {
    const redraw = () => {
      const dark = getTheme() === "dark"
      for (const canvas of sunflowers) drawSunflower(canvas, dark)
    }
    redraw()
    window.addEventListener("dusknotes:theme", redraw)
  }
}

function initEssayVisuals(): void {
  document.querySelectorAll<HTMLCanvasElement>("canvas[data-phyllotaxis]").forEach(canvas => {
    const count = Number(canvas.dataset.count) || 987
    const heroMode = canvas.dataset.heroMode === "true"
    initPhyllotaxisField(canvas, count, heroMode)
  })
  document.querySelectorAll<HTMLElement>("[data-dusk-aperture]").forEach(el => {
    initDuskPlateAperture(el)
  })
}

initLanguageAndTheme()
initBackToTop()
initSearchDialog()
initCodeBlocks()
initTocAndPermalinks()
initCoverParallaxAndCanvases()
initEssayVisuals()
initFooterStatus()
initComments()
