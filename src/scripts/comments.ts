const ORIGIN = "https://giscus.app"

function getGiscusThemeUrl(theme: "light" | "dark", isDev: boolean): string {
  const file = theme === "dark" ? "giscus-dark.css" : "giscus-light.css"
  if (isDev) return `${window.location.origin}/${file}`
  return `https://cdn.jsdelivr.net/gh/DavidHLP/her-sunflower-smile@main/public/${file}`
}

export function initComments(): void {
  const section = document.getElementById("comments")
  const container = document.getElementById("discussion")
  const statusEl = document.getElementById("comments-status")
  if (!section || !container) return

  const raw = section.dataset.giscus
  if (!raw) return
  const giscus = JSON.parse(raw) as {
    repo: string
    repoId: string
    category: string
    categoryId: string
  }
  const slug = section.dataset.slug || ""
  const isDev = section.dataset.dev === "true"

  const getLang = () => (document.documentElement.lang === "en" ? "en" : "zh-CN")
  const getTheme = (): "light" | "dark" =>
    document.documentElement.hasAttribute("data-night") ? "dark" : "light"

  const setStatus = (state: "offline" | "loading" | "slow" | "failed" | "ready") => {
    if (!statusEl) return
    if (state === "ready") {
      statusEl.hidden = true
      return
    }
    const en = getLang() === "en"
    const map = {
      offline: en ? "Visit the website to read comments." : "请通过网站访问评论。",
      loading: en ? "Loading comments…" : "正在加载评论…",
      slow: en
        ? "Comments are taking a while. You can also visit GitHub Discussions."
        : "评论加载较慢，也可前往 GitHub Discussions。",
      failed: en
        ? "Comments could not load. Reload the page or visit GitHub Discussions."
        : "评论暂时无法加载，请刷新页面或前往 GitHub Discussions。"
    }
    statusEl.hidden = false
    statusEl.textContent = map[state]
  }

  const syncFrame = () => {
    const frame = container.querySelector<HTMLIFrameElement>("iframe")
    if (!frame?.contentWindow) return
    const lang = getLang()
    frame.title = lang === "en" ? "Article comments" : "文章评论"
    frame.contentWindow.postMessage(
      {
        giscus: {
          setConfig: {
            lang,
            theme: getGiscusThemeUrl(getTheme(), isDev)
          }
        }
      },
      ORIGIN
    )
  }

  if (window.location.protocol === "file:") {
    setStatus("offline")
    return
  }

  let timeoutId: number | undefined
  window.addEventListener("message", event => {
    if (event.origin !== ORIGIN) return
    const iframe = container.querySelector("iframe")
    if (!iframe || event.source !== iframe.contentWindow) return
    const msg = event.data?.giscus
    if (!msg) return
    if (msg.error && !String(msg.error).includes("Discussion not found")) {
      window.clearTimeout(timeoutId)
      setStatus("failed")
    } else if (msg.resizeHeight || msg.error) {
      window.clearTimeout(timeoutId)
      setStatus("ready")
    }
  })

  const load = () => {
    if (container.querySelector("script, iframe")) return
    const scriptEl = document.createElement("script")
    scriptEl.src = `${ORIGIN}/client.js`
    scriptEl.async = true
    scriptEl.crossOrigin = "anonymous"
    Object.assign(scriptEl.dataset, {
      repo: giscus.repo,
      repoId: giscus.repoId,
      category: giscus.category,
      categoryId: giscus.categoryId,
      mapping: "specific",
      term: `DuskNotes / ${slug}`,
      strict: "1",
      lang: getLang(),
      theme: getGiscusThemeUrl(getTheme(), isDev),
      inputPosition: "top",
      reactionsEnabled: "1"
    })
    scriptEl.onerror = () => {
      window.clearTimeout(timeoutId)
      setStatus("failed")
    }
    timeoutId = window.setTimeout(() => setStatus("slow"), 15000)
    container.appendChild(scriptEl)
  }

  const params = new URLSearchParams(window.location.search)
  if (!("IntersectionObserver" in window) || params.has("giscus")) {
    load()
  } else {
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return
        observer.disconnect()
        load()
      },
      { rootMargin: "480px 0px" }
    )
    observer.observe(container)
  }

  window.addEventListener("dusknotes:lang", syncFrame)
  window.addEventListener("dusknotes:theme", syncFrame)
}
