import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { posts } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { CloseIcon } from "./Icons"

export function SearchDialog() {
  const { searchOpen, closeSearch, articleSearch, english, t } = useSite()
  const [query, setQuery] = useState("")
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (searchOpen) {
      setQuery("")
      if (!dialog.open) dialog.showModal()
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (dialog.open) {
      dialog.close()
    }
  }, [searchOpen])

  const term = query.trim().toLowerCase()

  const postResults = useMemo(() => {
    if (articleSearch) return []
    return posts.filter(p =>
      [p.title, p.description, p.titleEn, p.descriptionEn].join(" ").toLowerCase().includes(term)
    )
  }, [articleSearch, term])

  const sectionResults = useMemo(() => {
    if (!articleSearch) return []
    return articleSearch.sections
      .map((s, i) => {
        const title = english ? s.titleEn : s.title
        const rawText = english ? s.textEn : s.textZh
        const fullText =
          i === 0
            ? [
                english ? articleSearch.titleEn : articleSearch.titleZh,
                english ? articleSearch.dekEn : articleSearch.dekZh,
                rawText
              ]
                .filter(Boolean)
                .join(" ")
            : rawText
        const at = fullText.toLowerCase().indexOf(term)
        const matched =
          !term || at >= 0 || title.toLowerCase().includes(term) || s.title.toLowerCase().includes(term)
        if (!matched) return null
        let snippet = ""
        if (term && at >= 0) {
          const radius = english ? 44 : 16
          snippet =
            (at > radius ? "…" : "") + fullText.slice(Math.max(0, at - radius), at + term.length + radius * 2) + "…"
        }
        return { id: s.id, title, snippet }
      })
      .filter((x): x is { id: string; title: string; snippet: string } => x !== null)
  }, [articleSearch, english, term])

  const handleSelectPost = (url: string) => {
    closeSearch()
    navigate(`/${url}`)
  }

  const handleSelectSection = (id: string) => {
    closeSearch()
    const target = document.getElementById(id)
    if (target) {
      window.history.replaceState(null, "", `#${id}`)
      target.scrollIntoView()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="search-title"
      data-od-id="search-dialog"
      onCancel={e => {
        e.preventDefault()
        closeSearch()
      }}
      onClick={e => {
        if (e.target === dialogRef.current) closeSearch()
      }}
    >
      <div className="dialog-head row">
        <h2 id="search-title" data-od-id="search-title">
          {articleSearch ? t("搜索本文", "Search this article") : t("搜索文章", "Search posts")}
        </h2>
        <button
          type="button"
          className="icon"
          id="close"
          aria-label={t("关闭搜索", "Close search")}
          data-od-id="close-search"
          onClick={closeSearch}
        >
          <CloseIcon />
        </button>
      </div>
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={e => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            const firstLink = dialogRef.current?.querySelector<HTMLAnchorElement>("#results a")
            firstLink?.click()
          }
        }}
        placeholder={t("输入关键词", "Enter a keyword")}
        aria-label={t("关键词", "Search term")}
        data-od-id="search-query"
      />
      <div id="results" aria-live="polite" data-od-id="search-results">
        {!articleSearch ? (
          postResults.length > 0 ? (
            postResults.map(post => (
              <a
                key={post.slug}
                href={`/${post.url}`}
                data-od-id={`result-${post.slug}`}
                onClick={e => {
                  e.preventDefault()
                  handleSelectPost(post.url)
                }}
              >
                {t(post.title, post.titleEn)}
                <span className="small">{t(post.description, post.descriptionEn)}</span>
              </a>
            ))
          ) : (
            t("没有匹配的文章，试试其他关键词。", "No posts found. Try a different keyword.")
          )
        ) : sectionResults.length > 0 ? (
          sectionResults.map(item => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-od-id={`result-${item.id}`}
              onClick={e => {
                e.preventDefault()
                handleSelectSection(item.id)
              }}
            >
              {item.title}
              {item.snippet && <span className="small">{item.snippet}</span>}
            </a>
          ))
        ) : (
          t("没有找到匹配的章节，换个关键词试试。", "No matching sections. Try another search.")
        )}
      </div>
    </dialog>
  )
}
