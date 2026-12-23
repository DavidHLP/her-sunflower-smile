import { existsSync } from "node:fs"

const defaultGiscus = {
  repo: "DavidHLP/her-sunflower-smile",
  repoId: "R_kgDOWdbuhg",
  category: "Announcements",
  categoryId: "DIC_kwDOWdbuhs4DOG9h"
}

const giscus = process.env.GISCUS_CONFIG ? JSON.parse(process.env.GISCUS_CONFIG) : defaultGiscus
if (giscus && (!/^[\w-]+\/[\w.-]+$/.test(giscus.repo) ||
    !["repoId", "category", "categoryId"].every(key => typeof giscus[key] === "string" && giscus[key].trim()))) {
  throw Error("GISCUS_CONFIG 需要公开仓库名、仓库 ID、分类名和分类 ID")
}

export default {
  giscus,
  preview: !process.env.SITE_URL && !process.env.GITHUB_ACTIONS,
  author: "David",
  name: "Her Sunflower Smile",
  nameZh: "捧葵含笑",
  shortName: "Sunflower Smile",
  topics: {
    javascript: ["JavaScript", "JavaScript"],
    canvas: ["Canvas", "Canvas"],
    "ai-tools": ["AI 工具", "AI tools"],
    testing: ["自动化测试", "Automated testing"]
  },
  description: "David 的编程随笔、开发工具与开源项目。",
  url: (process.env.SITE_URL || "http://localhost:8080").replace(/\/+$/, ""),
  year: new Date().getFullYear(),
  wallpaper: existsSync("cover/2-sunflower-field.jpg")
}
