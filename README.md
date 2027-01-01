# 捧葵含笑 · Her Sunflower Smile

> 暮色落在花瓣上，笑意藏在指尖。

David 的个人技术博客，基于 **React + Vite + TypeScript** 构建。写作只改 Markdown，页面支持中英文切换、深浅色模式、站内与全文搜索、代码高亮与复制、交互式黄金角实验以及 Atom 订阅与站点地图。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `content/site.config.mjs` | 站点元数据、标签定义与 Giscus 评论配置 |
| `content/posts/*.md` | 博客文章（支持 `<!-- English -->` 双语对照与校验；`##` 和带 `{#id}` 的 `###` 会显示在目录中） |
| `scripts/sync-content.mjs` | 构建前解析 Markdown、语法高亮并生成 `src/generated/content.ts` |
| `scripts/generate-feeds.mjs` | 构建后生成 `dist/feed.xml` 与 `dist/sitemap.xml` |
| `scripts/verify.mjs` | 页面、文章锚点与渲染内容、Atom 订阅链接和站点地图校验 |
| `src/` | React 页面、组件、主题上下文与黄金角 Canvas 绘制 |
| `cover/` | 仅用于本地预览的桌面壁纸（已在 `.gitignore` 中排除） |

## 常用命令

```sh
# 安装依赖
npm ci

# 启动开发服务器
npm run dev

# 生产构建（含 Astro 类型生成）+ 类型检查 + 生成 feed.xml / sitemap.xml
npm run build

# 预览构建产物
npm run preview

# 构建并运行校验脚本
npm run verify
```

### 拦截过回归的检查（good tests）

- `npm run verify` 包含 `tsc --noEmit`。它曾在同一次构建中发现未定义的变量和未使用的参数。
- 改动搜索时，打开搜索框并输入文字，按一次 Escape 后应能直接点击主题按钮。此项需在浏览器中检查。
- 改动标题或引句时，注意字体文件存在也可能缺字，例如「耐」。`npm run verify` 会自动检查构建页面中的标题、编辑引句和文章导航，并报告缺少的字符。

## 插画与字体说明

- **封面插画**：本地 `cover/2-sunflower-field.jpg`（EB十《Sunflower Girl》）公开转载许可尚未确认，**已通过 `.gitignore` 排除，不会提交到 Git 仓库**。在无本地壁纸的环境下（如 CI 或公开部署），站点会自动回退到 JavaScript 程序绘制的向日葵。
- **字体**：`DuskSerif` 是 Noto Serif CJK SC Medium 的字形子集，SIL Open Font License 1.1 原文保留在 `src/styles/site.css`。

## 评论（Giscus）

未配置 `GISCUS_CONFIG` 时，本地预览显示未连接提示；构建时传入包含 `repo`、`repoId`、`category`、`categoryId` 的 JSON 字符串环境变量 `GISCUS_CONFIG` 即可启用评论（讨论标识保持 `DuskNotes / <slug>`）。
