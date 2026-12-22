import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { site } from "../generated/content"
import { useSite } from "../context/SiteContext"
import { SunflowerCanvas } from "./SunflowerCanvas"

interface CoverProps {
  variant: "home" | "about" | "strip"
}

export function Cover({ variant }: CoverProps) {
  const { t } = useSite()
  const mediaRef = useRef<HTMLDivElement | HTMLAnchorElement | null>(null)

  useEffect(() => {
    const container = mediaRef.current
    if (!container || !window.matchMedia) return
    const motion = window.matchMedia("screen and (prefers-reduced-motion: no-preference)")
    const getMedia = () => container.querySelector<HTMLElement>("img, canvas")

    const parallax = () => {
      const el = getMedia()
      if (!el) return
      const { top, height } = container.getBoundingClientRect()
      const start = Math.min(window.innerHeight, top + window.scrollY)
      const travel = Math.max(1, start + height)
      const shift = 4 * Math.min(1, Math.max(0, (start - top) / travel))
      el.style.transform = `translateY(${shift}%) scale(1.04)`
    }

    const syncMotion = () => {
      const el = getMedia()
      if (motion.matches) {
        parallax()
        window.addEventListener("scroll", parallax, { passive: true })
        window.addEventListener("resize", parallax)
      } else {
        window.removeEventListener("scroll", parallax)
        window.removeEventListener("resize", parallax)
        el?.style.removeProperty("transform")
      }
    }

    motion.addEventListener("change", syncMotion)
    syncMotion()
    return () => {
      motion.removeEventListener("change", syncMotion)
      window.removeEventListener("scroll", parallax)
      window.removeEventListener("resize", parallax)
    }
  }, [variant])

  const motto =
    variant === "home" ? (
      <span className="motto" data-od-id="tagline">
        {t("暮色落在花瓣上，笑意藏在指尖。", "Dusk settles on the petals. A smile hides behind her fingertips.")}
      </span>
    ) : null

  if (site.wallpaper) {
    if (variant === "home" || variant === "about") {
      return (
        <figure className={variant === "home" ? "plate" : "wallpaper"} data-od-id="hero">
          <div className="field-window" data-od-id="sunset-field" ref={el => { mediaRef.current = el }}>
            <img
              src={`${import.meta.env.BASE_URL}assets/2-sunflower-field.jpg`}
              width={2560}
              height={1440}
              fetchPriority="high"
              alt={t(
                "夕阳下，戴草帽的少女手捧向日葵，掩嘴微笑。",
                "At sunset, a girl in a straw hat holds a sunflower and covers her smile with one hand."
              )}
            />
          </div>
          <figcaption data-od-id="cover-credit">
            {motto}
            <span>
              <span>{t("插画\u3000", "Art by ")}</span>
              <a href="https://www.pixiv.net/users/2345928" target="_blank" rel="noopener noreferrer">
                EB十
              </a>
            </span>
          </figcaption>
        </figure>
      )
    }

    return (
      <Link
        className="field-window field-strip"
        data-od-id="sunflower-girl"
        to="/about.html#desktop"
        ref={el => { mediaRef.current = el }}
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/2-sunflower-field.jpg`}
          width={2560}
          height={1440}
          alt={t(
            "少女手捧向日葵，掩嘴微笑。插画 EB十。查看原图与介绍",
            "A girl holding a sunflower and hiding a smile, by EB十. View the full illustration and its story."
          )}
        />
      </Link>
    )
  }

  // Fallback when local preview wallpaper is absent: reuse procedural JS sunflower.
  const botanicalLink = (
    <Link
      className={`field-window botanical${variant === "strip" ? " field-strip" : ""}`}
      to="/golden-angle.html#experiment"
      data-od-id="sunflower-study"
      aria-label={t("试试黄金角实验", "Try the golden angle experiment")}
      ref={el => { mediaRef.current = el }}
    >
      <SunflowerCanvas id="cover-bloom" ariaHidden />
    </Link>
  )

  if (variant === "strip") return botanicalLink

  return (
    <figure className={variant === "home" ? "plate" : "wallpaper"} data-od-id="hero">
      {botanicalLink}
      <figcaption>
        {motto}
        <Link to="/golden-angle.html#finish">{t("向日葵 · 用 JavaScript 绘制", "Sunflower · Drawn with JavaScript")}</Link>
      </figcaption>
    </figure>
  )
}
