import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import type { SectionMeta } from "../generated/content"

export type Language = "zh-CN" | "en"
export type Theme = "light" | "dark"

export interface ArticleSearchContext {
  slug: string
  sections: SectionMeta[]
  titleZh: string
  titleEn: string
  dekZh: string
  dekEn: string
}

interface SiteContextValue {
  lang: Language
  english: boolean
  theme: Theme
  t: (zh: string, en: string) => string
  setLanguage: (next: Language) => void
  toggleTheme: () => void
  searchOpen: boolean
  openSearch: () => void
  closeSearch: () => void
  articleSearch: ArticleSearchContext | null
  setArticleSearch: (ctx: ArticleSearchContext | null) => void
  notice: string
  showNotice: (msg: string) => void
}

const SiteContext = createContext<SiteContextValue | null>(null)

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem("dusknotes.language")
    if (saved === "zh-CN" || saved === "en") return saved
  } catch {}
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
  const match = langs.find(tag => /^(zh|en)(-|$)/i.test(tag))
  return match && /^en/i.test(match) ? "en" : "zh-CN"
}

function initialTheme(): Theme {
  if (document.documentElement.hasAttribute("data-night")) return "dark"
  try {
    if (localStorage.getItem("dusknotes.theme") === "dark") return "dark"
  } catch {}
  return "light"
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(initialLanguage)
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [searchOpen, setSearchOpen] = useState(false)
  const [articleSearch, setArticleSearch] = useState<ArticleSearchContext | null>(null)
  const [notice, setNotice] = useState("")
  const noticeTimerRef = useRef<number | undefined>(undefined)

  const english = lang === "en"
  const t = useCallback((zh: string, en: string) => (english ? en : zh), [english])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    document.documentElement.toggleAttribute("data-night", theme === "dark")
    try {
      localStorage.setItem("dusknotes.theme", theme)
    } catch {}
  }, [theme])

  const setLanguage = useCallback((next: Language) => {
    try {
      localStorage.setItem("dusknotes.language", next)
    } catch {}
    if (next === lang) return
    const anchor =
      window.scrollY > 0
        ? Array.from(document.querySelectorAll(".prose > *")).find(el => el.getBoundingClientRect().bottom > 0)
        : undefined
    const offset = anchor?.getBoundingClientRect().top
    setLangState(next)
    if (anchor && offset !== undefined) {
      requestAnimationFrame(() => {
        window.scrollBy({ top: anchor.getBoundingClientRect().top - offset, behavior: "instant" as ScrollBehavior })
      })
    }
  }, [lang])

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"))
  }, [])

  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  const showNotice = useCallback((msg: string) => {
    setNotice(msg)
    window.clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = window.setTimeout(() => setNotice(""), 2100)
  }, [])

  useEffect(() => {
    return () => window.clearTimeout(noticeTimerRef.current)
  }, [])

  const value = useMemo<SiteContextValue>(
    () => ({
      lang,
      english,
      theme,
      t,
      setLanguage,
      toggleTheme,
      searchOpen,
      openSearch,
      closeSearch,
      articleSearch,
      setArticleSearch,
      notice,
      showNotice
    }),
    [lang, english, theme, t, setLanguage, toggleTheme, searchOpen, openSearch, closeSearch, articleSearch, notice, showNotice]
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error("useSite must be used inside SiteProvider")
  return ctx
}
