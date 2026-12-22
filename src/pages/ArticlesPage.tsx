import { useEffect, useMemo } from "react"
import { posts, site } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { Cover } from "../components/Cover"
import { PostEntry } from "../components/PostEntry"

export function ArticlesPage() {
  const { english, t, setArticleSearch } = useSite()

  useEffect(() => {
    setArticleSearch(null)
  }, [setArticleSearch])

  useEffect(() => {
    document.title = english ? `Writing · ${site.name}` : `文章 · ${site.nameZh}`
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) {
      meta.content = english
        ? "David’s notes on programming, developer tools, and open source."
        : site.description
    }
  }, [english])

  const groupedByYear = useMemo(() => {
    const groups: Array<{ year: string; items: typeof posts }> = []
    for (const post of posts) {
      const year = post.date.slice(0, 4)
      const last = groups[groups.length - 1]
      if (last && last.year === year) last.items.push(post)
      else groups.push({ year, items: [post] })
    }
    return groups
  }, [])

  return (
    <main className="frame inner archive" data-od-id="archive">
      <div className="column">
        <Cover variant="strip" />
        <h1 data-od-id="archive-title">{t("文章", "Writing")}</h1>
        {groupedByYear.map(group => (
          <div key={group.year}>
            <h2 className="year" data-od-id={`year-${group.year}`}>
              {group.year}
            </h2>
            {group.items.map(post => (
              <PostEntry key={post.slug} post={post} />
            ))}
          </div>
        ))}
      </div>
    </main>
  )
}
