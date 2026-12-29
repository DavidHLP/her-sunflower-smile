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
  startPct: number
  widthPct: number
  tone: "gold" | "sage" | "ink"
}

export interface StackItem {
  name: string
  icon: "astro" | "ts" | "python" | "java" | "rust" | "vue" | "linux" | "github"
}

export const githubSnapshot = {
  username: "DavidHLP",
  profileUrl: "https://github.com/DavidHLP",
  updatedAt: "2026-12-29",
  publicRepos: 11,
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
      name: "Themis",
      url: "https://github.com/DavidHLP/Themis",
      language: "Python",
      stars: 4,
      pushed: "2026.12.29",
      descZh: "给编程助手制定的权限边界、验证证据与 Git/GitHub 交付规则集。",
      descEn: "User-level guardrails for coding agents: scope, evidence, and Git/GitHub delivery."
    },
    {
      name: "BossAnalyze",
      url: "https://github.com/DavidHLP/BossAnalyze",
      language: "Java",
      stars: 23,
      pushed: "2026.12.12",
      descZh: "SpringAI + Spark + Kafka 全链路岗位与人才匹配推荐系统。",
      descEn: "Full-pipeline job matching engine built with SpringAI, Spark, and Kafka."
    },
    {
      name: "UltiCode",
      url: "https://github.com/DavidHLP/UltiCode",
      language: "Java",
      stars: 2,
      pushed: "2026.12.16",
      descZh: "开箱即用的开源全栈在线评测平台：题库、竞赛、沙箱判题与社区。",
      descEn: "Open-source full-stack online judge with contests, sandboxed judging, and editorials."
    },
    {
      name: "her-sunflower-smile",
      url: "https://github.com/DavidHLP/her-sunflower-smile",
      language: "Astro",
      stars: 0,
      pushed: "2026.12.29",
      descZh: "本站源码：中英文静态博客、黄金角 Canvas 与十字绣编辑风排版。",
      descEn: "This blog: bilingual static site, Golden Angle Canvas, and cross-stitch editorial craft."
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
      badgeZh: "已合并 9 个 PR",
      badgeEn: "9 PRs merged",
      title: "DeusData/codebase-memory-mcp",
      detailZh: "修复 TS/TSX 词法绑定、Java 嵌套接口解析、Swift 声明识别及跨平台 CI。",
      detailEn: "Fixed TS/TSX bindings, Java nested interfaces, Swift declarations, and cross-platform CI.",
      url: "https://github.com/DeusData/codebase-memory-mcp/pulls?q=is%3Apr+author%3ADavidHLP"
    },
    {
      kind: "Repo",
      badgeZh: "持续迭代",
      badgeEn: "Active repo",
      title: "DavidHLP/Themis",
      detailZh: "持续用真实 bug 与回归测试打磨 Codex / AI 编程助手的工作流约束。",
      detailEn: "Continuously tested against real bugs to harden coding-agent workflows and proofs.",
      url: "https://github.com/DavidHLP/Themis"
    }
  ] as ActivityStep[],
  tracks: [
    {
      labelZh: "Themis · 助手规则",
      labelEn: "Themis · Agent Rules",
      span: "11 – 12",
      startPct: 10,
      widthPct: 58,
      tone: "gold"
    },
    {
      labelZh: "UltiCode & BossAnalyze",
      labelEn: "UltiCode & BossAnalyze",
      span: "02 – 12",
      startPct: 24,
      widthPct: 68,
      tone: "sage"
    },
    {
      labelZh: "捧葵含笑 · 博客与视觉",
      labelEn: "Her Sunflower Smile",
      span: "12",
      startPct: 48,
      widthPct: 46,
      tone: "ink"
    }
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
