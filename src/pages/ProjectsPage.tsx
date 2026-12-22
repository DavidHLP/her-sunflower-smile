import { useEffect } from "react"
import { Link } from "react-router-dom"
import { site } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { Cover } from "../components/Cover"
import { ArrowRightIcon, ArrowUpRightIcon } from "../components/Icons"

export function ProjectsPage() {
  const { english, t, setArticleSearch } = useSite()

  useEffect(() => {
    setArticleSearch(null)
  }, [setArticleSearch])

  useEffect(() => {
    document.title = english ? `Projects · ${site.name}` : `项目 · ${site.nameZh}`
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) {
      meta.content = english
        ? "David’s notes on programming, developer tools, and open source."
        : site.description
    }
  }, [english])

  return (
    <main className="frame inner" data-od-id="projects">
      <div className="column">
        <Cover variant="strip" />
        <h1 data-od-id="projects-title">{t("项目", "Projects")}</h1>
        <section className="project" data-od-id="themis">
          <div>
            <h2 data-od-id="themis-title">Themis</h2>
            <p>
              {t(
                "我给编程助手写的一组规则。它们规定动手前要确认哪些权限，改完代码后要交出哪些测试证据。",
                "The instructions I give coding agents cover what they can change, when they need permission, and how to show that a fix works."
              )}
            </p>
            <div className="links">
              <a href="https://github.com/DavidHLP/Themis" data-od-id="themis-source">
                <span>{t("源代码", "Source")}</span>
                <ArrowUpRightIcon />
              </a>
              <Link to="/sunflower.html" data-od-id="themis-notes">
                <span>{t("我怎样测试这些规则", "Testing the rules")}</span>
                <ArrowRightIcon />
              </Link>
            </div>
          </div>
          <small>Python · Markdown</small>
        </section>
        <section className="project" data-od-id="ulticode">
          <div>
            <h2 data-od-id="ulticode-title">UltiCode</h2>
            <p>
              {t(
                "在线编程评测平台。可以在题库里练习、参加算法竞赛，提交的代码交给沙箱运行和判题。",
                "An online judge with a problem library and programming contests. Submissions run in a sandbox."
              )}
            </p>
            <div className="links">
              <a href="https://github.com/DavidHLP/UltiCode" data-od-id="ulticode-source">
                <span>{t("源代码", "Source")}</span>
                <ArrowUpRightIcon />
              </a>
            </div>
          </div>
          <small>Java</small>
        </section>
        <section className="project" data-od-id="dusk">
          <div>
            <h2 data-od-id="dusk-title">Velvet Dusk</h2>
            <p>
              {t(
                "我的 Omarchy 桌面主题。花田里的金黄留给高亮，背景用入夜后接近深棕的颜色。",
                "My Omarchy desktop theme pairs the gold of a sunflower field with the deep browns of dusk."
              )}
            </p>
            <div className="links">
              <Link to="/about.html#desktop" data-od-id="dusk-notes">
                <span>{t("桌面上的向日葵", "The wallpaper")}</span>
                <ArrowRightIcon />
              </Link>
            </div>
          </div>
          <small>Omarchy · TOML</small>
        </section>
      </div>
    </main>
  )
}
