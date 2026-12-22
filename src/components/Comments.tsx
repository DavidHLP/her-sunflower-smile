import { useEffect, useRef, useState } from "react"
import { site } from "../generated/content"
import { useSite } from "../context/SiteContext"

interface CommentsProps {
  slug: string
}

type GiscusState = "offline" | "loading" | "slow" | "failed" | "ready"

const ORIGIN = "https://giscus.app"

export function Comments({ slug }: CommentsProps) {
  const { lang, theme, t } = useSite()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const localFile = window.location.protocol === "file:"
  const [state, setState] = useState<GiscusState>(localFile ? "offline" : "loading")
  const giscus = site.giscus

  useEffect(() => {
    if (!giscus) return
    const container = containerRef.current
    if (!container) return

    const frame = container.querySelector<HTMLIFrameElement>("iframe")
    if (frame?.contentWindow) {
      frame.title = t("文章评论", "Article comments")
      frame.contentWindow.postMessage(
        {
          giscus: {
            setConfig: {
              lang,
              theme: theme === "dark" ? "dark_dimmed" : "light"
            }
          }
        },
        ORIGIN
      )
    }
  }, [giscus, lang, theme, t])

  useEffect(() => {
    if (!giscus || localFile) return
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    let timeoutId: number | undefined
    let scriptEl: HTMLScriptElement | undefined

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== ORIGIN) return
      const iframe = container.querySelector("iframe")
      if (!iframe || event.source !== iframe.contentWindow) return
      const msg = event.data?.giscus
      if (!msg) return
      if (msg.error && !String(msg.error).includes("Discussion not found")) {
        window.clearTimeout(timeoutId)
        if (!cancelled) setState("failed")
      } else if (msg.resizeHeight || msg.error) {
        window.clearTimeout(timeoutId)
        if (!cancelled) setState("ready")
      }
    }

    const load = () => {
      if (cancelled || container.querySelector("script, iframe")) return
      scriptEl = document.createElement("script")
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
        lang,
        theme: theme === "dark" ? "dark_dimmed" : "light",
        inputPosition: "top",
        reactionsEnabled: "1"
      })
      scriptEl.onerror = () => {
        window.clearTimeout(timeoutId)
        if (!cancelled) setState("failed")
      }
      timeoutId = window.setTimeout(() => {
        if (!cancelled) setState("slow")
      }, 15000)
      container.appendChild(scriptEl)
    }

    window.addEventListener("message", onMessage)
    const params = new URLSearchParams(window.location.search)
    if (!("IntersectionObserver" in window) || params.has("giscus")) {
      load()
      return () => {
        cancelled = true
        window.clearTimeout(timeoutId)
        window.removeEventListener("message", onMessage)
      }
    }

    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return
        observer.disconnect()
        load()
      },
      { rootMargin: "480px 0px" }
    )
    observer.observe(container)

    return () => {
      cancelled = true
      observer.disconnect()
      window.clearTimeout(timeoutId)
      window.removeEventListener("message", onMessage)
    }
    // Mount once per article slug
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giscus, localFile, slug])

  if (!giscus && !site.preview) return null

  const statusText = {
    offline: t("请通过网站访问评论。", "Visit the website to read comments."),
    loading: t("正在加载评论…", "Loading comments…"),
    slow: t(
      "评论加载较慢，也可前往 GitHub Discussions。",
      "Comments are taking a while. You can also visit GitHub Discussions."
    ),
    failed: t(
      "评论暂时无法加载，请刷新页面或前往 GitHub Discussions。",
      "Comments could not load. Reload the page or visit GitHub Discussions."
    ),
    ready: ""
  }[state]

  return (
    <section id="comments" data-od-id="comments" aria-labelledby="comments-title">
      <div className="row">
        <h2 id="comments-title" data-od-id="comments-title">
          {t("评论", "Comments")}
        </h2>
        {giscus && (
          <a
            className="small"
            href={`https://github.com/${giscus.repo}/discussions`}
            data-od-id="github-discussions"
          >
            GitHub Discussions ↗
          </a>
        )}
      </div>
      {giscus ? (
        <>
          <p id="comments-status" role="status" hidden={state === "ready"}>
            {statusText}
          </p>
          <div className="giscus" id="discussion" ref={containerRef} />
        </>
      ) : (
        <p>{t("当前预览未连接 GitHub Discussions。", "This preview isn’t connected to GitHub Discussions.")}</p>
      )}
    </section>
  )
}
