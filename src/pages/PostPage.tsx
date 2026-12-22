import { createElement, useEffect, useMemo, useRef, useState, type MouseEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { posts, site, type ArticleBlock, type PostData } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { Cover } from "../components/Cover"
import { CodeBlock } from "../components/CodeBlock"
import { GoldenAngleExperiment } from "../components/GoldenAngleExperiment"
import { SunflowerCanvas } from "../components/SunflowerCanvas"
import { Comments } from "../components/Comments"

interface PostPageProps {
  post: PostData
}

export function PostPage({ post }: PostPageProps) {
  const { english, t, setArticleSearch, showNotice } = useSite()
  const [activeId, setActiveId] = useState(post.sections[0]?.id || "start")
  const [tocOpen, setTocOpen] = useState(false)
  const tocBtnRef = useRef<HTMLButtonElement | null>(null)
  const navigate = useNavigate()

  const showComments = post.comments && Boolean(site.giscus || site.preview)
  const postIndex = posts.findIndex(p => p.slug === post.slug)
  // posts are sorted newest-first, matching Eleventy collection order
  const newer = postIndex > 0 ? posts[postIndex - 1] : null
  const older = postIndex >= 0 && postIndex < posts.length - 1 ? posts[postIndex + 1] : null

  useEffect(() => {
    setArticleSearch({
      slug: post.slug,
      sections: post.sections,
      titleZh: post.title,
      titleEn: post.titleEn,
      dekZh: post.deck,
      dekEn: post.deckEn
    })
    return () => setArticleSearch(null)
  }, [post, setArticleSearch])

  useEffect(() => {
    document.title = english ? `${post.titleEn} · ${site.name}` : `${post.title} · ${site.nameZh}`
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) {
      meta.content = english ? post.deckEn : post.deck
    }
  }, [english, post])

  useEffect(() => {
    const updateCurrent = () => {
      const nodes = post.sections
        .map(s => document.getElementById(s.id))
        .filter((el): el is HTMLElement => el !== null)
      let nextId = post.sections[0]?.id || "start"
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= 120) {
          nextId = node.id
        }
      }
      setActiveId(nextId)
    }
    updateCurrent()
    window.addEventListener("scroll", updateCurrent, { passive: true })
    return () => window.removeEventListener("scroll", updateCurrent)
  }, [post.sections])

  const readingTime = useMemo(() => {
    const parts = [english ? post.titleEn : post.title, english ? post.deckEn : post.deck]
    for (const s of post.sections) parts.push(english ? s.textEn : s.textZh)
    const full = parts.join(" ")
    if (english) return `${Math.ceil(full.split(/\s+/).filter(Boolean).length / 220)} min read`
    return `约 ${Math.ceil(full.length / 350)} 分钟`
  }, [english, post])

  const copySectionLink = async (id: string) => {
    const url = new URL(window.location.href)
    url.hash = id
    try {
      await navigator.clipboard.writeText(url.href)
      showNotice(t("已复制章节链接", "Section link copied"))
    } catch {
      window.prompt(t("请复制章节链接", "Copy this section link"), url.href)
    }
  }

  const handleProseClick = (e: MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest("a")
    if (!anchor) return
    const href = anchor.getAttribute("href")
    if (!href || /^(https?:|mailto:|tel:|data:)/.test(href)) return
    if (href.startsWith("#")) {
      const target = document.getElementById(href.slice(1))
      if (target) {
        e.preventDefault()
        window.history.replaceState(null, "", href)
        target.scrollIntoView()
      }
      return
    }
    if (/^[a-z0-9-]+\.html(?:[?#]|$)/.test(href)) {
      e.preventDefault()
      navigate(`/${href}`)
    }
  }

  const renderBlock = (block: ArticleBlock, idx: number) => {
    switch (block.type) {
      case "heading": {
        const html = english ? block.htmlEn : block.htmlZh
        return (
          <h2 key={`${block.id}-${idx}`} id={block.id} data-od-id={`chapter-${block.id}`}>
            <button
              type="button"
              className="permalink"
              data-od-id={`copy-${block.id}`}
              title={t("复制章节链接", "Copy section link")}
              onClick={() => copySectionLink(block.id)}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </h2>
        )
      }
      case "code":
        return (
          <CodeBlock
            key={`code-${block.index}-${idx}`}
            index={block.index}
            lang={block.lang}
            labelZh={block.labelZh}
            labelEn={block.labelEn}
            htmlZh={block.htmlZh}
            htmlEn={block.htmlEn}
            rawZh={block.rawZh}
            rawEn={block.rawEn}
          />
        )
      case "table":
        return (
          <div
            key={`table-${block.index}-${idx}`}
            className="table-frame"
            role="region"
            tabIndex={0}
            aria-label={t(`表格 ${block.index}`, `Table ${block.index}`)}
            data-od-id={`table-${block.index}`}
            dangerouslySetInnerHTML={{ __html: english ? block.htmlEn : block.htmlZh }}
          />
        )
      case "experiment":
        return <GoldenAngleExperiment key={`experiment-${idx}`} />
      case "flower":
        return (
          <figure key={`flower-${idx}`} className="flower" data-od-id="flower-illustration">
            <SunflowerCanvas id="bloom" ariaLabel={t("程序绘制的向日葵", "A sunflower drawn in JavaScript")} />
          </figure>
        )
      case "hr":
        return <hr key={`hr-${idx}`} />
      case "html":
        return createElement(block.tag, {
          key: `html-${idx}`,
          id: block.id,
          className: block.className,
          dangerouslySetInnerHTML: { __html: english ? block.htmlEn : block.htmlZh }
        })
    }
  }

  const displayDate = (post.updated || post.date).replaceAll("-", ".")

  return (
    <main>
      <article data-od-id="article">
        <header className="frame cover" data-od-id="article-header">
          <Cover variant="strip" />
          <div className="intro">
            <h1 data-od-id="headline">{t(post.title, post.titleEn)}</h1>
            <p className="dek" data-od-id="deck">
              {t(post.deck, post.deckEn)}
            </p>
            <div id="about" className="byline row small" data-od-id="byline">
              <Link to="/about.html" data-od-id="author-link" lang="en">
                {site.author}
              </Link>
              <span aria-hidden="true">·</span>
              <time dateTime={post.updated || post.date}>
                {post.updated ? <>{t("更新于", "Updated")} </> : null}
                {displayDate}
              </time>
              <span aria-hidden="true">·</span>
              <span id="duration">{readingTime}</span>
              {showComments && (
                <>
                  <span aria-hidden="true">·</span>
                  <a href="#comments" className="comments-link" data-od-id="jump-comments">
                    {t("评论", "Comments")}
                  </a>
                </>
              )}
            </div>
          </div>
        </header>
        <div className="frame read">
          <aside
            className="contents"
            aria-label={t("文章目录", "Table of contents")}
            data-od-id="contents"
            onKeyDown={e => {
              if (e.key === "Escape" && tocOpen) {
                setTocOpen(false)
                tocBtnRef.current?.focus()
              }
            }}
          >
            <h3 data-od-id="toc-title">{t("本文目录", "Contents")}</h3>
            <button
              ref={tocBtnRef}
              type="button"
              id="toggle-toc"
              data-od-id="mobile-contents"
              aria-controls="sections"
              aria-expanded={tocOpen}
              onClick={() => setTocOpen(v => !v)}
            >
              {t("本文目录", "Contents")}
            </button>
            <div id="sections" onClick={() => setTocOpen(false)}>
              {post.sections.map(s => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  data-od-id={`toc-${s.id}`}
                  aria-current={activeId === s.id ? "location" : undefined}
                >
                  {t(s.title, s.titleEn)}
                </a>
              ))}
            </div>
          </aside>
          <div className="prose" data-od-id="body" onClick={handleProseClick}>
            {post.blocks.map(renderBlock)}
            {(older || newer) && (
              <nav className="pager" aria-label={t("文章导航", "More posts")} data-od-id="pager">
                {older && (
                  <Link to={`/${older.url}`} className="previous" data-od-id="older-post">
                    <span className="small">{t("← 上一篇", "← Previous")}</span>
                    <b>{t(older.title, older.titleEn)}</b>
                  </Link>
                )}
                {newer && (
                  <Link to={`/${newer.url}`} className="next" data-od-id="newer-post">
                    <span className="small">{t("下一篇 →", "Next →")}</span>
                    <b>{t(newer.title, newer.titleEn)}</b>
                  </Link>
                )}
              </nav>
            )}
          </div>
          {showComments && <Comments slug={post.slug} />}
        </div>
      </article>
    </main>
  )
}
