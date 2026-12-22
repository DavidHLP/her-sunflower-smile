import { useEffect, useRef, useState } from "react"
import { useSite } from "../context/SiteContext"
import { CopyIcon } from "./Icons"

interface CodeBlockProps {
  index: number
  lang: string
  labelZh: string
  labelEn: string
  htmlZh: string
  htmlEn: string
  rawZh: string
  rawEn: string
}

export function CodeBlock({ index, lang, labelZh, labelEn, htmlZh, htmlEn, rawZh, rawEn }: CodeBlockProps) {
  const { english, t } = useSite()
  const [wrap, setWrap] = useState(true)
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle")
  const codeRef = useRef<HTMLElement | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current)
  }, [])

  const codeId = `sample-${index}`
  const rawText = english ? rawEn : rawZh
  const highlighted = english ? htmlEn : htmlZh

  const handleCopy = async () => {
    window.clearTimeout(timerRef.current)
    try {
      await navigator.clipboard.writeText(rawText)
      setCopyState("copied")
    } catch {
      const node = codeRef.current
      const selection = window.getSelection()
      let copied = false
      if (node && selection) {
        selection.selectAllChildren(node)
        try {
          copied = document.execCommand("copy")
        } catch {}
        if (copied) selection.removeAllRanges()
      }
      setCopyState(copied ? "copied" : "manual")
    }
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 2800)
  }

  const buttonLabel =
    copyState === "copied"
      ? t("已复制", "Copied")
      : copyState === "manual"
        ? t("已选中，请手动复制", "Selected. Copy manually.")
        : t("复制代码", "Copy code")

  return (
    <div className="codebox" data-od-id={`code-${index}`}>
      <div className="row codebar small">
        <span className="technical">{t(labelZh, labelEn)}</span>
        <label className="wrap-option row" data-od-id={`wrap-label-${index}`}>
          <input
            type="checkbox"
            checked={wrap}
            aria-controls={codeId}
            data-od-id={`wrap-code-${index}`}
            onChange={e => setWrap(e.target.checked)}
          />
          <span>{t("自动换行", "Wrap")}</span>
        </label>
        <button
          type="button"
          aria-controls={codeId}
          className="row minor"
          data-od-id={`copy-code-${index}`}
          onClick={handleCopy}
        >
          <CopyIcon />
          <span aria-live="polite">{buttonLabel}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={t(`代码 ${index}`, `Code ${index}`)}>
        <code
          ref={codeRef}
          id={codeId}
          className={`language-${lang}`}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  )
}
