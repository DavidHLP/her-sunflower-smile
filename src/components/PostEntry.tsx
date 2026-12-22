import { Link } from "react-router-dom"
import { site, type PostData } from "../generated/content"
import { useSite } from "../context/SiteContext"

interface PostEntryProps {
  post: PostData
  home?: boolean
}

export function PostEntry({ post, home = false }: PostEntryProps) {
  const { t } = useSite()
  const displayDate = (home ? post.date : post.date.slice(5)).replaceAll("-", ".")

  return (
    <Link
      className="entry"
      to={`/${post.url}`}
      data-od-id={`post-${post.slug}`}
      data-topics={!home ? post.topics.join(" ") : undefined}
    >
      <div>
        <h3 data-od-id={`heading-${post.slug}`}>{t(post.title, post.titleEn)}</h3>
        {home && <p>{t(post.description, post.descriptionEn)}</p>}
      </div>
      <time dateTime={post.date}>{displayDate}</time>
      {!home && post.topics.length > 0 && (
        <span className="entry-topics">
          {post.topics.map((key, idx) => {
            const pair = site.topics[key] || [key, key]
            return (
              <span key={key}>
                {idx > 0 && " · "}
                {t(pair[0], pair[1])}
              </span>
            )
          })}
        </span>
      )}
    </Link>
  )
}
