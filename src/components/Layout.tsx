import { useEffect, useRef, useState } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { site } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { MenuIcon, MoonIcon, SearchIcon, SunIcon } from "./Icons"
import { SearchDialog } from "./SearchDialog"

export function Layout() {
  const { lang, theme, t, setLanguage, toggleTheme, openSearch, articleSearch, notice } = useSite()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  const path = location.pathname
  const isArticles = path.startsWith("/articles") || Boolean(articleSearch)
  const isProjects = path.startsWith("/projects")
  const isAbout = path.startsWith("/about")
  const searchLabel = articleSearch ? t("搜索本文", "Search this article") : t("搜索文章", "Search posts")
  const themeLabel =
    theme === "dark" ? t("切换至浅色", "Switch to light mode") : t("切换至深色", "Switch to dark mode")

  return (
    <>
      <header className="mast" data-od-id="masthead">
        <div className="frame row">
          <Link className="logo row" to="/" data-od-id="wordmark">
            <span>{t(site.nameZh, site.name)}</span>
            <i lang="en">{site.shortName}</i>
          </Link>
          <nav
            className={`row${menuOpen ? " open" : ""}`}
            id="navigation"
            aria-label={t("站内导航", "Site navigation")}
            data-od-id="navigation"
            onClick={() => setMenuOpen(false)}
          >
            <Link to="/articles.html" aria-current={isArticles ? "page" : undefined} data-od-id="nav-articles">
              {t("文章", "Writing")}
            </Link>
            <Link to="/projects.html" aria-current={isProjects ? "page" : undefined} data-od-id="nav-projects">
              {t("项目", "Projects")}
            </Link>
            <Link to="/about.html" aria-current={isAbout ? "page" : undefined} data-od-id="nav-about">
              {t("关于", "About")}
            </Link>
          </nav>
          <div className="row tools">
            <div id="language" role="group" aria-label={t("阅读语言", "Reading language")} data-od-id="switch-language">
              <button
                type="button"
                lang="zh-CN"
                aria-pressed={lang === "zh-CN"}
                data-od-id="language-zh"
                onClick={() => setLanguage("zh-CN")}
              >
                中文
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                lang="en"
                aria-pressed={lang === "en"}
                data-od-id="language-en"
                onClick={() => setLanguage("en")}
              >
                English
              </button>
            </div>
            <button
              type="button"
              className="icon"
              id="search"
              data-od-id="open-search"
              aria-label={searchLabel}
              title={searchLabel}
              aria-haspopup="dialog"
              onClick={() => {
                setMenuOpen(false)
                openSearch()
              }}
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              className="icon"
              id="theme"
              data-od-id="toggle-theme"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={toggleTheme}
            >
              <SunIcon />
              <MoonIcon />
            </button>
            <button
              ref={menuBtnRef}
              type="button"
              className="icon"
              id="menu"
              data-od-id="mobile-menu"
              aria-label={t("导航菜单", "Navigation menu")}
              aria-controls="navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(open => !open)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="foot small" data-od-id="footer">
        <div className="row frame">
          <span>
            © {site.year} <span lang="en">{site.name}</span>
          </span>
          <a
            href="#top"
            data-od-id="back-top"
            onClick={e => {
              e.preventDefault()
              window.scrollTo({ top: 0 })
            }}
          >
            {t("回到顶部 ↑", "Back to top ↑")}
          </a>
        </div>
      </footer>
      <SearchDialog />
      {notice && (
        <div id="notice" role="status" aria-live="polite">
          {notice}
        </div>
      )}
    </>
  )
}
