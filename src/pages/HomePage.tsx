import { useEffect } from "react"
import { Link } from "react-router-dom"
import { posts, site } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { Cover } from "../components/Cover"
import { PostEntry } from "../components/PostEntry"
import { ArrowRightIcon, ArrowUpRightIcon, RssIcon } from "../components/Icons"

export function HomePage() {
  const { english, t, setArticleSearch } = useSite()

  useEffect(() => {
    setArticleSearch(null)
  }, [setArticleSearch])

  useEffect(() => {
    document.title = english ? `${site.name} · David’s blog` : `${site.nameZh} · David 的技术博客`
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) {
      meta.content = english
        ? "David’s notes on programming, developer tools, and open source."
        : site.description
    }
  }, [english])

  return (
    <main className="frame landing" data-od-id="home">
      <Cover variant="home" />
      <div className="column">
        <section className="profile" data-od-id="profile">
          <div>
            <h1 data-od-id="hello">
              {english ? (
                <>
                  Hi, I’m <i>David</i>.
                </>
              ) : (
                <>
                  你好，我是 <i>David</i>。
                </>
              )}
            </h1>
            <p>
              {t(
                "我写代码，也写些关于开发工具、AI 编程和计算机图形的笔记。",
                "I write about developer tools, coding agents, and computer graphics."
              )}
            </p>
          </div>
          <div className="links">
            <a href="https://github.com/DavidHLP" data-od-id="github">
              <span>{t("GitHub", "GitHub")}</span>
              <ArrowUpRightIcon />
            </a>
            <a href="/feed.xml" data-od-id="subscribe" type="application/atom+xml">
              <span>{t("订阅 RSS", "RSS feed")}</span>
              <RssIcon />
            </a>
          </div>
        </section>
        <section data-od-id="latest">
          <div className="list-head">
            <h2 data-od-id="recent-title">{t("最新文章", "Recent posts")}</h2>
            <Link className="more" data-od-id="view-archive" to="/articles.html">
              <span>{t("全部文章", "All posts")}</span>
              <ArrowRightIcon />
            </Link>
          </div>
          {posts.slice(0, 5).map(post => (
            <PostEntry key={post.slug} post={post} home />
          ))}
        </section>
      </div>
    </main>
  )
}
