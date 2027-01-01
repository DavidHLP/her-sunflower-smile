export interface FeaturedRepo {
  name: string
  url: string
  language: string
  stars: number
  pushed: string
  descZh: string
  descEn: string
}

export interface ActivityStep {
  kind: "PR" | "Repo"
  badgeZh: string
  badgeEn: string
  title: string
  detailZh: string
  detailEn: string
  url: string
}

export interface FocusTrack {
  labelZh: string
  labelEn: string
  span: string
  from: string
  to: string
  startPct: number
  widthPct: number
  tone: "gold" | "pink" | "ink"
}

export interface StackItem {
  name: string
  icon: "astro" | "ts" | "python" | "java" | "rust" | "vue" | "linux" | "github"
}

export const githubSnapshot = {
  username: "DavidHLP",
  profileUrl: "https://github.com/DavidHLP",
  updatedAt: "2026-12-29",
  publicRepos: 12,
  totalContributions: 6117,
  totalCommits: 5555,
  totalPRs: 347,
  totalIssues: 203,
  // Real monthly contributions from GitHub GraphQL contributionCalendar (2026-01 .. 2026-12)
  monthlyContributions: [
    { month: "01", count: 272 },
    { month: "02", count: 71 },
    { month: "03", count: 196 },
    { month: "04", count: 736 },
    { month: "05", count: 175 },
    { month: "06", count: 703 },
    { month: "07", count: 787 },
    { month: "08", count: 363 },
    { month: "09", count: 1012 },
    { month: "10", count: 794 },
    { month: "11", count: 668 },
    { month: "12", count: 326 }
  ],
  featuredRepos: [
    {
      name: "omarchy-velvet-dusk",
      url: "https://github.com/DavidHLP/omarchy-velvet-dusk",
      language: "QML",
      stars: 0,
      pushed: "2026.12.28",
      descZh: "Velvet Dusk · Omarchy 暖色深色主题、向日葵壁纸与双屏桌面配置",
      descEn: "Velvet Dusk: a warm dark Omarchy theme with sunflower wallpapers and a dual-monitor desktop."
    },
    {
      name: "Themis",
      url: "https://github.com/DavidHLP/Themis",
      language: "Python",
      stars: 4,
      pushed: "2026.12.29",
      descZh: "给编程助手制定的权限边界、验证证据与 Git/GitHub 交付规则集。",
      descEn: "User-level guardrails for coding agents: scope, evidence, and Git/GitHub delivery."
    }
  ] as FeaturedRepo[],
  trail: [
    {
      kind: "PR",
      badgeZh: "已合并 22 个 PR",
      badgeEn: "22 PRs merged",
      title: "ch6vip/novel-sound",
      detailZh: "搭建 Linux 桌面端：Arch 打包与 CI、朗读与 MPRIS 集成、退出崩溃治理。",
      detailEn: "Built the Linux desktop port: Arch packaging & CI, TTS/MPRIS, and shutdown fixes.",
      url: "https://github.com/ch6vip/novel-sound/pulls?q=is%3Apr+author%3ADavidHLP"
    },
    {
      kind: "PR",
      badgeZh: "已合并 11 个 PR",
      badgeEn: "11 PRs merged",
      title: "DeusData/codebase-memory-mcp",
      detailZh: "修复 TS/TSX 词法绑定、Java 嵌套接口解析、Swift 声明识别及跨平台 CI。",
      detailEn: "Fixed TS/TSX bindings, Java nested interfaces, Swift declarations, and cross-platform CI.",
      url: "https://github.com/DeusData/codebase-memory-mcp/pulls?q=is%3Apr+author%3ADavidHLP"
    },
    {
      kind: "PR",
      badgeZh: "已合并 6 个 PR",
      badgeEn: "6 PRs merged",
      title: "Ludi-Herry/b-end-design-system-skill",
      detailZh: "",
      detailEn: "",
      url: "https://github.com/Ludi-Herry/b-end-design-system-skill/pulls?q=is%3Apr+author%3ADavidHLP"
    }
  ] as ActivityStep[],
  tracks: [
    {
      labelZh: "omarchy-velvet-dusk",
      labelEn: "omarchy-velvet-dusk",
      span: "12.14 – 12.28",
      from: "2026-12-14",
      to: "2026-12-28",
      startPct: 95.1,
      widthPct: 4.1,
      tone: "pink"
    },
    {
      labelZh: "Themis",
      labelEn: "Themis",
      span: "11.25 – 12.29",
      from: "2026-11-25",
      to: "2026-12-29",
      startPct: 89.9,
      widthPct: 9.6,
      tone: "gold"
    },
    {
      labelZh: "开源贡献",
      labelEn: "Upstream contributions",
      span: "08.28 – 12.19",
      from: "2026-08-28",
      to: "2026-12-19",
      startPct: 65.5,
      widthPct: 31.2,
      tone: "gold"
    },
  ] as FocusTrack[],
  stack: [
    { name: "Astro", icon: "astro" },
    { name: "TypeScript", icon: "ts" },
    { name: "Python", icon: "python" },
    { name: "Java", icon: "java" },
    { name: "Rust", icon: "rust" },
    { name: "Vue", icon: "vue" },
    { name: "Linux / Wayland", icon: "linux" },
    { name: "GitHub", icon: "github" }
  ] as StackItem[],
  matrixTiles: [
    { code: "TS", label: "TypeScript", accent: false },
    { code: "PY", label: "Python", accent: false },
    { code: "JV", label: "Java", accent: false },
    { code: "RS", label: "Rust", accent: false },
    { code: "AST", label: "Astro", accent: false },
    { code: "×", label: "Her Sunflower Smile", accent: true },
    { code: "MCP", label: "Model Context Protocol", accent: false },
    { code: "VUE", label: "Vue 3", accent: false },
    { code: "CSS", label: "Editorial CSS", accent: false },
    { code: "AI", label: "Coding Agents", accent: false },
    { code: "GIT", label: "Git / GitHub", accent: false },
    { code: "LNX", label: "Linux Desktop", accent: false }
  ]
} as const
