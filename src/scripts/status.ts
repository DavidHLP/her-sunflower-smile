type Tone = "loading" | "ok" | "warn" | "error" | "muted"

interface StatusEntry {
  tone: Tone
  valueZh: string
  valueEn: string
  tipZh: string
  tipEn: string
}

interface StatuspageSummary {
  status?: { indicator?: string; description?: string }
  components?: Array<{ name: string; status: string }>
  incidents?: Array<{ name: string; status: string }>
}

interface GoogleIncident {
  begin?: string
  end?: string
  service_name?: string
  external_desc?: string
  affected_products?: Array<{ title?: string }>
}

interface TiboForecast {
  probabilities?: { rounded_24h?: number; rounded_48h?: number }
  last_reset_at?: string
  age_days?: number
  official_signal?: string | null
  tease_signal?: string | null
  context?: { state?: string }
  context_copy?: { zh?: string; en?: string }
}

const GOOGLE_MATCH = /\b(ai studio|gemini|makersuite|generativelanguage|vertex ai)\b/i
const REFRESH_MS = 5 * 60 * 1000

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const controller = new AbortController()
  const onAbort = () => controller.abort()
  signal.addEventListener("abort", onAbort, { once: true })
  const timer = window.setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as T
  } finally {
    window.clearTimeout(timer)
    signal.removeEventListener("abort", onAbort)
  }
}

function formatUtcDate(iso: string, lang: "zh" | "en"): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  if (lang === "zh") return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 UTC`
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })} UTC`
}

function mapIndicator(indicator?: string, description?: string) {
  switch (indicator) {
    case "none":
      return { tone: "ok" as Tone, shortZh: "", shortEn: "", fullZh: "全部正常", fullEn: description || "All Systems Operational" }
    case "minor":
      return { tone: "warn" as Tone, shortZh: "异常", shortEn: "Minor", fullZh: "轻微异常", fullEn: description || "Minor Service Outage" }
    case "major":
      return { tone: "error" as Tone, shortZh: "故障", shortEn: "Major", fullZh: "部分故障", fullEn: description || "Major Service Outage" }
    case "critical":
      return { tone: "error" as Tone, shortZh: "中断", shortEn: "Critical", fullZh: "严重故障", fullEn: description || "Critical Outage" }
    case "maintenance":
      return { tone: "warn" as Tone, shortZh: "维护", shortEn: "Maint.", fullZh: "维护中", fullEn: description || "Under Maintenance" }
    default:
      return { tone: "muted" as Tone, shortZh: "?", shortEn: "?", fullZh: description || "状态未知", fullEn: description || "Unknown" }
  }
}

function parseStatuspage(label: string, data: StatuspageSummary, healthyZh: string, healthyEn: string): StatusEntry {
  const mapped = mapIndicator(data.status?.indicator, data.status?.description)
  const affected = Array.from(
    new Set((data.components || []).filter(c => c.status && c.status !== "operational").map(c => c.name))
  )
  const activeIncidents = (data.incidents || []).map(i => i.name).filter(Boolean)
  const detailZh = activeIncidents.length
    ? activeIncidents.slice(0, 2).join(" · ")
    : affected.length
      ? `受影响：${affected.slice(0, 4).join(" · ")}`
      : healthyZh
  const detailEn = activeIncidents.length
    ? activeIncidents.slice(0, 2).join(" · ")
    : affected.length
      ? `Affected: ${affected.slice(0, 4).join(" · ")}`
      : healthyEn
  const hasIssue = activeIncidents.length > 0 || affected.length > 0

  return {
    tone: hasIssue && mapped.tone === "ok" ? "warn" : mapped.tone,
    valueZh: mapped.shortZh || (hasIssue ? "异常" : ""),
    valueEn: mapped.shortEn || (hasIssue ? "Issue" : ""),
    tipZh: `${label}：${mapped.fullZh} — ${detailZh}`,
    tipEn: `${label}: ${mapped.fullEn} — ${detailEn}`
  }
}

function parseGoogle(items: GoogleIncident[]): StatusEntry {
  const related = items.filter(item => {
    const hay = [
      item.service_name,
      item.external_desc,
      ...(item.affected_products || []).map(p => p.title)
    ]
      .filter(Boolean)
      .join(" ")
    return GOOGLE_MATCH.test(hay)
  })
  const active = related.filter(item => !item.end)
  if (active.length > 0) {
    const desc = active[0].external_desc || "Active incident reported."
    return {
      tone: "warn",
      valueZh: `${active.length} 事件`,
      valueEn: `${active.length} active`,
      tipZh: `Google AI Studio：${active.length} 起进行中事件 — ${desc}（来源：Google Cloud incidents.json）`,
      tipEn: `Google AI Studio: ${active.length} active incident(s) — ${desc} (Source: Google Cloud incidents.json)`
    }
  }
  const latest = related[0]
  return {
    tone: "ok",
    valueZh: "",
    valueEn: "",
    tipZh: latest?.begin
      ? `Google AI Studio：暂无已知故障（最近相关记录：${formatUtcDate(latest.begin, "zh")}，已恢复；来源：Google Cloud incidents.json）`
      : "Google AI Studio：暂无已知故障（来源：Google Cloud incidents.json）",
    tipEn: latest?.begin
      ? `Google AI Studio: No active incidents (last related: ${formatUtcDate(latest.begin, "en")}, resolved; source: Google Cloud incidents.json)`
      : "Google AI Studio: No active incidents (source: Google Cloud incidents.json)"
  }
}

function parseTibo(data: TiboForecast): StatusEntry {
  const p24 = data.probabilities?.rounded_24h
  const p48 = data.probabilities?.rounded_48h
  const state = data.context?.state || ""
  const hasSignal = Boolean(data.official_signal || data.tease_signal || (state && state !== "QUIET"))
  const val = typeof p24 === "number" ? `${p24}%` : "—"
  const lastZh = data.last_reset_at
    ? `上次重置 ${formatUtcDate(data.last_reset_at, "zh")}${typeof data.age_days === "number" ? `（${data.age_days.toFixed(1)} 天前）` : ""}`
    : ""
  const lastEn = data.last_reset_at
    ? `Last reset ${formatUtcDate(data.last_reset_at, "en")}${typeof data.age_days === "number" ? ` (${data.age_days.toFixed(1)}d ago)` : ""}`
    : ""
  const oddsZh = typeof p24 === "number" && typeof p48 === "number" ? `24h ${p24}% · 48h ${p48}%` : "暂无概率"
  const oddsEn = typeof p24 === "number" && typeof p48 === "number" ? `24h ${p24}% · 48h ${p48}%` : "No odds"
  return {
    tone: hasSignal ? "warn" : "ok",
    valueZh: `24h ${val}`,
    valueEn: `24h ${val}`,
    tipZh: [`Tibo Reset：${oddsZh}`, data.context_copy?.zh, lastZh, "Data: codex-reset.com"].filter(Boolean).join(" · "),
    tipEn: [`Tibo Reset: ${oddsEn}`, data.context_copy?.en, lastEn, "Data: codex-reset.com"].filter(Boolean).join(" · ")
  }
}

export function initFooterStatus(): void {
  const root = document.querySelector<HTMLElement>("[data-od-id='ai-status']")
  if (!root) return

  const cache: Record<string, StatusEntry> = {}

  const applyItem = (key: string, entry: StatusEntry) => {
    cache[key] = entry
    const el = root.querySelector<HTMLAnchorElement>(`[data-status-key="${key}"]`)
    if (!el) return
    const english = document.documentElement.lang === "en"
    el.dataset.tone = entry.tone
    const tip = english ? entry.tipEn : entry.tipZh
    el.title = tip
    el.setAttribute("aria-label", tip)
    let em = el.querySelector<HTMLElement>("em")
    const val = english ? entry.valueEn : entry.valueZh
    if (val) {
      if (!em) {
        em = document.createElement("em")
        em.setAttribute("lang", "en")
        el.appendChild(em)
      }
      em.textContent = val
    } else if (em) {
      em.remove()
    }
  }

  let abortController: AbortController | null = null

  const loadAll = async () => {
    abortController?.abort()
    const controller = new AbortController()
    abortController = controller

    const [openaiRes, claudeRes, googleRes, tiboRes] = await Promise.allSettled([
      fetchJson<StatuspageSummary>("https://status.openai.com/api/v2/summary.json", controller.signal),
      fetchJson<StatuspageSummary>("https://status.claude.com/api/v2/summary.json", controller.signal),
      fetchJson<GoogleIncident[]>("https://status.cloud.google.com/incidents.json", controller.signal),
      fetchJson<TiboForecast>("https://codex-reset.com/api/forecast", controller.signal)
    ])

    if (controller.signal.aborted) return

    applyItem(
      "openai",
      openaiRes.status === "fulfilled"
        ? parseStatuspage("OpenAI", openaiRes.value, "Codex、ChatGPT 与 API 均正常", "Codex, ChatGPT, and API operational")
        : { tone: "muted", valueZh: "—", valueEn: "—", tipZh: "OpenAI：暂时无法获取 status.openai.com", tipEn: "OpenAI: Unable to reach status.openai.com" }
    )
    applyItem(
      "claude",
      claudeRes.status === "fulfilled"
        ? parseStatuspage("Claude", claudeRes.value, "Claude Code、API 与 claude.ai 均正常", "Claude Code, API, and claude.ai operational")
        : { tone: "muted", valueZh: "—", valueEn: "—", tipZh: "Claude：暂时无法获取 status.claude.com", tipEn: "Claude: Unable to reach status.claude.com" }
    )
    applyItem(
      "aistudio",
      googleRes.status === "fulfilled" && Array.isArray(googleRes.value)
        ? parseGoogle(googleRes.value)
        : { tone: "muted", valueZh: "—", valueEn: "—", tipZh: "Google AI Studio：暂时无法获取 Google Cloud 状态源", tipEn: "Google AI Studio: Unable to reach Google Cloud status feed" }
    )
    applyItem(
      "tibo",
      tiboRes.status === "fulfilled"
        ? parseTibo(tiboRes.value)
        : { tone: "muted", valueZh: "—", valueEn: "—", tipZh: "Tibo Reset：暂时无法获取 codex-reset.com", tipEn: "Tibo Reset: Unable to reach codex-reset.com" }
    )
  }

  window.addEventListener("dusknotes:lang", () => {
    for (const [k, entry] of Object.entries(cache)) applyItem(k, entry)
  })

  let observer: IntersectionObserver | undefined
  let started = false
  const start = () => {
    if (started) return
    started = true
    observer?.disconnect()
    loadAll()
    window.setInterval(() => {
      if (document.visibilityState === "visible") loadAll()
    }, REFRESH_MS)
  }

  if (typeof window.IntersectionObserver !== "function") {
    start()
    return
  }

  observer = new window.IntersectionObserver(
    entries => {
      if (entries.some(entry => entry.isIntersecting)) start()
    },
    { rootMargin: "480px 0px" }
  )
  observer.observe(root)
  root.addEventListener("focusin", start, { once: true })
}
