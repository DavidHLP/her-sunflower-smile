import { useEffect } from "react"
import { Link } from "react-router-dom"
import { site } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { Cover } from "../components/Cover"
import { ArrowUpRightIcon, RssIcon } from "../components/Icons"

export function AboutPage() {
  const { english, t, setArticleSearch } = useSite()

  useEffect(() => {
    setArticleSearch(null)
  }, [setArticleSearch])

  useEffect(() => {
    document.title = english ? `About · ${site.name}` : `关于 · ${site.nameZh}`
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) {
      meta.content = english
        ? "David’s notes on programming, developer tools, and open source."
        : site.description
    }
  }, [english])

  return (
    <main className="frame inner" data-od-id="about">
      <div className="column about">
        <h1 data-od-id="about-title">{t("我是 David。", "I’m David.")}</h1>
        <p>
          {t(
            "我写软件，最近花了不少时间给编程助手出题。比如，把文档里的两条链接互换，测试还能发现错误吗？我把过程和第一次失败的补丁一起记在这里。",
            "I write software. Lately I’ve been setting little traps for coding agents. If I swap two links in the docs, will the tests catch it? I keep the first failed patch around and write up what happened."
          )}
        </p>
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
        <h2 id="desktop" data-od-id="desktop-title">
          {t("桌面上的向日葵", "The sunflowers on my desktop")}
        </h2>
        <p>
          {english
            ? `When I’m coding, my editor hides the whole field. Close the last window and there she is, holding a sunflower and hiding a smile behind her hand. That’s where the name ${site.name} comes from.${site.wallpaper ? " I brought the wallpaper from my Velvet Dusk desktop over to the home page." : ""}`
            : `写代码的时候，编辑器挡住了整片花田。关掉最后一个窗口，才又看见那个戴草帽的少女。她一手捧着向日葵，一手掩着嘴笑。「${site.nameZh}」这个名字就来自这一幕。${site.wallpaper ? "我把这张 Velvet Dusk 壁纸也放在了博客首页。" : ""}`}
        </p>
        <Cover variant="about" />
        <p>
          {english ? (
            <>
              One day I tried drawing those spirals in JavaScript. You can{" "}
              <Link to="/golden-angle.html#experiment" data-od-id="lab-link">
                play with the angle
              </Link>{" "}
              to see how the curves emerge.
            </>
          ) : (
            <>
              有一天，我试着用几行 JavaScript 把花盘里的螺旋画出来。你可以在
              <Link to="/golden-angle.html#experiment" data-od-id="lab-link">
                这篇随笔
              </Link>
              里转一转角度，看看那些曲线是怎么出现的。
            </>
          )}
        </p>
      </div>
    </main>
  )
}
