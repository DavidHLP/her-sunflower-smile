---
title: "专业词汇"
date: "2026-12-31"
topics: [ai-tools]
description: "34 个 Vibe Coding 常用词，从视觉对齐和渐进式披露开始，每个词都附一句可以直接交给 AI 的提示词。"
titleEn: "A practical glossary for Vibe Coding"
descriptionEn: "34 useful Vibe Coding terms, starting with optical alignment and progressive disclosure, each with a short prompt you can give to an AI."
deck: "从视觉对齐和渐进式披露说起：记住几个准确的词，下次就能把想要的效果说清楚。"
deckEn: "Starting with optical alignment and progressive disclosure: a few precise words can tell an AI exactly what you have in mind."
feedId: "urn:uuid:6a8e4c31-9d27-4f05-b6a2-31c8e7d50294"
toc:
  visual: ["界面与视觉设计","UI & Visual Craft"]
  layout: ["布局与响应式","Layout & Responsiveness"]
  interaction: ["交互状态与动效","Interaction & Motion"]
  architecture: ["工程架构与数据边界","Architecture & Boundaries"]
  workflow: ["协作与验收","Vibe Coding Workflow & Verification"]
---

和 AI 一起写界面时，说一句“再好看一点”，往往要来回改好几轮。这里收了 34 个常用词，每个词附一句解释，以及一段可直接复制、按项目改写的提示词。

## 界面与视觉设计（UI & Visual Craft） {#visual}

- **视觉对齐（Optical Alignment）**：根据看起来的效果微调位置，而不是只依赖几何中心。<br>
  **对 AI 怎么说：** 给播放按钮做视觉对齐，把三角形图标往感知中心稍移一点，并观察中英文引号和圆形图标的边缘。
- **渐进式披露（Progressive Disclosure）**：先展示完成当前任务所需的内容，再按需展开次要信息和高级选项。<br>
  **对 AI 怎么说：** 用渐进式披露整理这个表单：默认只显示必填项，高级设置放进默认收起、可用键盘展开的面板。
- **视觉层级（Visual Hierarchy）**：通过字号、字重、颜色和位置，引导读者先看哪里、后看哪里。<br>
  **对 AI 怎么说：** 调整这张卡片的视觉层级：标题最醒目，日期和作者降为次要信息，每个区域只保留一个主按钮。
- **负空间与呼吸感（Negative Space）**：利用元素内外的空白区分内容，让页面读起来不拥挤。<br>
  **对 AI 怎么说：** 增加页面的负空间：卡片内部保持紧凑，卡片之间留出更大间距，优先用留白区分内容，少加边框。
- **设计令牌（Design Tokens）**：把颜色、字号、间距等设计决定集中定义为可复用的变量。<br>
  **对 AI 怎么说：** 把这些硬编码的颜色和间距替换为现有的设计令牌，亮色和暗色模式共用同一组语义变量。
- **对比度与无障碍（WCAG AA Contrast）**：确保文字与背景有足够的明暗差异；WCAG AA 要求普通文字至少 4.5:1，大号文字至少 3:1。<br>
  **对 AI 怎么说：** 检查亮色和暗色模式的文字对比度，普通正文达到至少 4.5:1，大号文字达到至少 3:1，并列出修复前后的数值。
- **空状态与骨架屏（Empty State & Skeleton）**：空状态告诉用户没有内容时能做什么，骨架屏用占位形状预示正在加载的布局。<br>
  **对 AI 怎么说：** 为列表补上空状态和骨架屏：加载时显示与最终布局接近的占位，无数据时说明原因并提供创建按钮。
- **等宽数字与行宽（Tabular Numerals & Line Measure）**：等宽数字让变化的数值不再左右跳动，合适的行宽让长文更容易阅读。<br>
  **对 AI 怎么说：** 给价格和计时器设置 `font-variant-numeric: tabular-nums`，并把正文行宽限制在每行约 30 到 40 个汉字。

## 布局与响应式（Layout & Responsiveness） {#layout}

- **栅格与基线对齐（Grid & Baseline）**：栅格统一页面的列和间距，基线对齐让并排的不同字号文字落在同一条底部基准线上。<br>
  **对 AI 怎么说：** 用 12 栏栅格排列这些卡片，桌面端保留统一间距，并让同一行里的标题和日期按文字基线对齐。
- **流式排版与容器查询（Fluid Layout & Container Queries）**：流式排版让字号和间距随空间平滑变化，容器查询让组件根据自身容器的宽度调整布局。<br>
  **对 AI 怎么说：** 用 `clamp()` 设置标题字号，并通过容器查询让卡片在容器宽度小于 400px 时切换为单列。
- **溢出与防裁切（Overflow & Clipping）**：处理内容超出容器的情况，避免长文字被截断或把整个页面撑出横向滚动。<br>
  **对 AI 怎么说：** 在 375px 下检查溢出，让长标题和长链接自动换行，代码块只在自身区域内横向滚动，不要直接用隐藏溢出掩盖问题。
- **首屏重心（Above the Fold）**：安排用户打开页面、尚未滚动时最先看到的核心内容。<br>
  **对 AI 怎么说：** 调整首屏重心，让用户不滚动就能看清这个产品是做什么的，并找到主要操作按钮。
- **动态视口与安全区（dvh & Safe Area）**：动态视口跟随移动浏览器工具栏的变化，安全区避免内容被刘海或系统手势区域遮挡。<br>
  **对 AI 怎么说：** 用 `100dvh` 设置全屏面板的高度，并给底部固定按钮加上 `padding-bottom: env(safe-area-inset-bottom)`，同时确保 viewport 设置了 `viewport-fit=cover`。

## 交互状态与动效（Interaction & Motion） {#interaction}

- **微交互（Micro-interaction）**：针对单个操作提供简短反馈，让用户知道按钮已响应或动作已完成。<br>
  **对 AI 怎么说：** 给复制按钮加一个微交互：点击后在 2 秒内显示“已复制”，再恢复原文案，并通过 `aria-live` 通知屏幕阅读器。
- **乐观更新（Optimistic UI）**：先在界面上显示预期结果，再等待服务器确认；失败时需要回滚。<br>
  **对 AI 怎么说：** 给点赞按钮做乐观更新：点击后立即改变状态，请求失败时恢复原状态并提示重试。
- **防抖与节流（Debounce & Throttle）**：防抖等操作停止一段时间后再执行，节流限制一段时间内的执行次数。<br>
  **对 AI 怎么说：** 搜索输入停止 300ms 后再请求，滚动位置监听则节流为每 100ms 最多执行一次，并在组件卸载时清理定时器。
- **状态机思维（Finite State Machine）**：列出有限的状态和允许的切换，避免多个布尔值组合出互相矛盾的界面。<br>
  **对 AI 怎么说：** 用状态机管理提交过程，只允许 idle、submitting、success、error 四种状态，并写清触发切换的事件。
- **减少动态降级（`prefers-reduced-motion`）**：尊重用户减少动画的系统偏好，关闭或简化不必要的动态效果。<br>
  **对 AI 怎么说：** 添加 `prefers-reduced-motion` 适配：用户开启减少动态效果时，移除平移动画和自动滚动，保留必要的状态反馈。

## 工程架构与数据边界（Architecture & Boundaries） {#architecture}

- **单一数据源（Single Source of Truth）**：每份数据只在一个地方维护，其他位置从这里读取或派生，避免多份副本不一致。<br>
  **对 AI 怎么说：** 把购物车原始数据作为单一数据源，商品数量和总价都从它计算得出，删除重复保存的状态。
- **关注点分离（Separation of Concerns）**：把不同职责拆到各自的模块，让每一部分更容易修改和测试。<br>
  **对 AI 怎么说：** 把这个组件按关注点分离：请求逻辑放进现有的数据层，业务计算写成纯函数，组件只负责渲染和交互。
- **幂等性（Idempotency）**：同一个操作重复执行多次，最终效果与执行一次相同。<br>
  **对 AI 怎么说：** 让创建订单的接口具备幂等性：客户端为同一笔操作发送相同的幂等键，服务端重复收到时返回原订单。
- **优雅降级（Graceful Degradation）**：部分功能不可用时保留核心功能，并给出可理解的提示。<br>
  **对 AI 怎么说：** 为图片加载失败做优雅降级：显示备用图片和替代文本，不影响文章正文阅读。
- **边界校验与类型契约（Schema & Contract-first）**：先约定数据结构和接口，再在外部数据进入系统时进行运行时校验。<br>
  **对 AI 怎么说：** 先定义这个接口的请求和响应 Schema，前端和后端共用契约，并在接收外部数据时校验字段，拒绝不符合的输入。
- **不变量（Invariants）**：系统在任何合法操作前后都必须始终成立的条件。<br>
  **对 AI 怎么说：** 列出这个转账功能的不变量：转账前后两个账户的余额总和不变，且每个余额都不能为负，并在写入数据前检查这些条件。
- **左移（Shift Left）**：把检查和反馈提前到开发流程的早期，尽早发现并修正问题。<br>
  **对 AI 怎么说：** 把这个接口的检查左移：先写好契约测试，再实现接口，并在本地提交前运行类型检查和相关测试，不要等到部署后才发现问题。
- **属性测试（Property-based Testing）**：自动生成大量输入，检验程序是否始终满足一组通用性质，失败时尽量给出更小的反例。<br>
  **对 AI 怎么说：** 给编码和解码函数写属性测试：生成各种字符串，验证解码结果与原始字符串相同，并在失败时输出缩小后的反例和随机种子。

## Vibe Coding 协作与验收（Workflow & Verification） {#workflow}

- **上下文卫生（Context Hygiene）**：只给 AI 提供当前任务需要的资料，及时移除过时或无关的信息。<br>
  **对 AI 怎么说：** 这次只参考这个登录模块、下面的报错和项目现有的编码规范；旧方案已经废弃，请不要采用。
- **手术刀式改动（Surgical Diff）**：只修改解决问题所必需的代码，便于审阅和回退。<br>
  **对 AI 怎么说：** 这次只修复日期显示的时区问题，不做顺手重构、重命名或依赖升级，完成后列出改动文件。
- **最小可复现（Minimal Repro）**：用最少的代码和步骤稳定重现问题，帮助定位原因。<br>
  **对 AI 怎么说：** 先给我一个最小可复现案例，写清输入、操作步骤、实际结果和预期结果，再开始修复。
- **防范围蔓延（Scope Containment）**：明确本次任务的边界，把额外需求留到之后处理。<br>
  **对 AI 怎么说：** 本次只完成文章搜索，不添加筛选和历史记录；如果你发现其他值得做的改进，单独列出来等我决定。
- **视觉回归与端到端验收（Visual Verification）**：用截图检查界面是否意外变化，再用真实操作验证整条用户流程。<br>
  **对 AI 怎么说：** 验收时对比桌面端和移动端、亮色和暗色模式的截图，并实际跑一遍登录、搜索和退出流程，报告通过项和未验证项。
- **实证验证（Empirical Verification）**：用实际运行得到的数据或观察结果来判断结论，而不是只凭推测或阅读代码。<br>
  **对 AI 怎么说：** 对你提出的性能优化做实证验证：在相同环境下分别多次测量修改前后的耗时，报告测量结果和波动，再判断是否真的变快了。
- **消融评测（Ablation Eval）**：逐一移除系统中的某个组件，在相同条件下比较效果，判断各组件的贡献。<br>
  **对 AI 怎么说：** 对这套提示词做消融评测：每次只删除一段规则，用同一组测试任务重复运行，记录成功率并报告哪些规则确实有用。
- **复述对齐（In-Your-Own-Words / Alignment Check）**：动手前让 AI 用自己的话复述任务目标、边界和验收标准，以便及时发现理解偏差。<br>
  **对 AI 怎么说：** 开始修改前，请用你自己的话复述这次任务的目标、会影响的范围和验收标准，并列出不确定的地方，等我确认后再动手。

<!-- English -->

When building an interface with AI, saying “make it look a little better” can lead to several rounds of revisions. Here are 34 useful terms for those conversations, each with a definition and a short prompt you can copy and adapt to your project.

## UI & Visual Craft {#visual}

- **Optical Alignment（视觉对齐）**: Adjust elements slightly so they look balanced, even when their coordinates are not perfectly centered.<br>
  **What to tell the AI:** Optically align the play icon by nudging the triangle toward the visual center, and check the edges of quotation marks and circular icons.
- **Progressive Disclosure（渐进式披露）**: Show what is needed for the current task first, and reveal secondary information and advanced options on demand.<br>
  **What to tell the AI:** Apply progressive disclosure to this form: show required fields by default and put advanced settings in a collapsed panel that works with the keyboard.
- **Visual Hierarchy（视觉层级）**: Use size, weight, color, and position to guide readers through a page in the intended order.<br>
  **What to tell the AI:** Adjust the visual hierarchy of this card so the title stands out, the date and author recede, and each area has only one primary button.
- **Negative Space（负空间与呼吸感）**: Use empty space within and between elements to separate content and keep a page from feeling crowded.<br>
  **What to tell the AI:** Increase negative space: keep each card's contents compact, widen the gaps between cards, and use whitespace instead of extra borders to separate content.
- **Design Tokens（设计令牌）**: Define design decisions such as colors, font sizes, and spacing once as reusable variables.<br>
  **What to tell the AI:** Replace these hard-coded colors and spacing values with the existing design tokens, using the same semantic variables for light and dark mode.
- **WCAG AA Contrast（对比度与无障碍）**: Maintain enough contrast between text and its background: WCAG AA requires at least 4.5:1 for normal text and 3:1 for large text.<br>
  **What to tell the AI:** Check text contrast in light and dark mode, make normal text at least 4.5:1 and large text at least 3:1, and report the before and after ratios.
- **Empty State & Skeleton（空状态与骨架屏）**: An empty state tells users what to do when there is no content; a skeleton previews the layout while content loads.<br>
  **What to tell the AI:** Add an empty state and a skeleton screen to the list: match the final layout while loading, and when there is no data explain why and offer a create button.
- **Tabular Numerals & Line Measure（等宽数字与行宽）**: Tabular numerals keep changing numbers from shifting sideways, and a moderate line length makes long passages easier to read.<br>
  **What to tell the AI:** Set `font-variant-numeric: tabular-nums` on prices and timers, and limit the Chinese body text to roughly 30–40 characters per line.

## Layout & Responsiveness {#layout}

- **Grid & Baseline（栅格与基线对齐）**: A grid standardizes columns and spacing; baseline alignment places adjacent text of different sizes on the same baseline.<br>
  **What to tell the AI:** Arrange these cards on a 12-column grid with consistent spacing on desktop, and align the title and date in each row by their text baselines.
- **Fluid Layout & Container Queries（流式排版与容器查询）**: Fluid typography scales sizes and spacing smoothly with available space; container queries adapt a component to the width of its container.<br>
  **What to tell the AI:** Use `clamp()` for the heading size, and add a container query that switches the card to a single column when its container is narrower than 400px.
- **Overflow & Clipping（溢出与防裁切）**: Handle content that exceeds its container so text is not cut off and the whole page does not scroll horizontally.<br>
  **What to tell the AI:** Check overflow at 375px, wrap long titles and links, allow code blocks to scroll only within their own area, and don't hide overflow just to mask the problem.
- **Above the Fold（首屏重心）**: Arrange the most important content so users see it as soon as the page opens, before scrolling.<br>
  **What to tell the AI:** Rearrange the first screen so users can immediately understand what this product does and find the primary action without scrolling.
- **dvh & Safe Area（动态视口与安全区）**: Dynamic viewport units follow changes in mobile browser toolbars; safe areas keep content clear of notches and system gesture areas.<br>
  **What to tell the AI:** Set the full-screen panel to `100dvh`, add `padding-bottom: env(safe-area-inset-bottom)` to the fixed bottom buttons, and make sure the viewport meta tag includes `viewport-fit=cover`.

## Interaction & Motion {#interaction}

- **Micro-interaction（微交互）**: Give brief feedback for a single action so users know that a control responded or the action finished.<br>
  **What to tell the AI:** Add a micro-interaction to the copy button: show “Copied” for two seconds, then restore the original label, and announce the change to screen readers with `aria-live`.
- **Optimistic UI（乐观更新）**: Show the expected result immediately while waiting for the server, and roll back if the request fails.<br>
  **What to tell the AI:** Use optimistic updates for the like button: change its state immediately on click, and restore the previous state and offer a retry if the request fails.
- **Debounce & Throttle（防抖与节流）**: Debouncing waits until activity stops before running; throttling limits how often an action runs within a time period.<br>
  **What to tell the AI:** Search only after the user stops typing for 300ms, throttle the scroll listener to at most once every 100ms, and clear timers when the component unmounts.
- **Finite State Machine（状态机思维）**: Define a finite set of states and allowed transitions so that combinations of boolean flags cannot produce contradictory interfaces.<br>
  **What to tell the AI:** Manage submission as a state machine with only idle, submitting, success, and error states, and specify which events trigger each transition.
- **`prefers-reduced-motion`（减少动态降级）**: Respect the user's system preference for reduced motion by removing or simplifying unnecessary animation.<br>
  **What to tell the AI:** Support `prefers-reduced-motion`: when the user prefers reduced motion, remove translation animations and automatic scrolling while keeping essential state feedback.

## Architecture & Boundaries {#architecture}

- **Single Source of Truth（单一数据源）**: Maintain each piece of data in one place and derive everything else from it, avoiding inconsistent copies.<br>
  **What to tell the AI:** Make the cart's raw data the single source of truth, derive item counts and totals from it, and remove duplicated stored state.
- **Separation of Concerns（关注点分离）**: Split different responsibilities into separate modules so each part is easier to change and test.<br>
  **What to tell the AI:** Separate concerns in this component: put requests in the existing data layer, write business calculations as pure functions, and leave the component responsible only for rendering and interaction.
- **Idempotency（幂等性）**: Repeating the same operation has the same final effect as performing it once.<br>
  **What to tell the AI:** Make order creation idempotent: send the same idempotency key for retries of one operation, and have the server return the original order when it receives that key again.
- **Graceful Degradation（优雅降级）**: Keep core functionality working and give users a clear message when some features fail.<br>
  **What to tell the AI:** Add graceful degradation for failed images: show a fallback image with alternative text, and keep the article itself readable.
- **Schema & Contract-first（边界校验与类型契约）**: Agree on data structures and interfaces first, then validate external data at runtime when it enters the system.<br>
  **What to tell the AI:** Define the request and response schemas for this endpoint first, share the contract between frontend and backend, and validate external data on receipt, rejecting invalid input.
- **Invariants（不变量）**: A condition that must remain true before and after every valid operation in a system.<br>
  **What to tell the AI:** List the invariants for this transfer feature: the combined balance of the two accounts stays the same and neither balance becomes negative, and check these conditions before writing data.
- **Shift Left（左移）**: Move checks and feedback earlier in the development process so problems are found and fixed sooner.<br>
  **What to tell the AI:** Shift left on checking this API: write the contract tests before implementing it, and run type checks and related tests locally before committing instead of waiting until after deployment.
- **Property-based Testing（属性测试）**: Automatically generate many inputs to check whether a program always satisfies general properties, and try to reduce any failure to a smaller counterexample.<br>
  **What to tell the AI:** Write property-based tests for the encoding and decoding functions: generate a variety of strings, verify that decoding restores the original string, and report a minimized counterexample and the random seed on failure.

## Vibe Coding Workflow & Verification {#workflow}

- **Context Hygiene（上下文卫生）**: Give the AI only the information needed for the current task, and remove outdated or irrelevant material.<br>
  **What to tell the AI:** For this task, refer only to this login module, the error below, and the project's existing coding conventions; the old proposal is obsolete, so don't use it.
- **Surgical Diff（手术刀式改动）**: Change only the code necessary to solve the problem, making the result easier to review and revert.<br>
  **What to tell the AI:** Only fix the time zone in the date display; don't refactor, rename things, or upgrade dependencies along the way, and list the changed files when you're done.
- **Minimal Repro（最小可复现）**: Reproduce a problem reliably with the least code and the fewest steps to help locate its cause.<br>
  **What to tell the AI:** First give me a minimal reproduction showing the input, steps, actual result, and expected result, then start fixing it.
- **Scope Containment（防范围蔓延）**: Define the boundaries of the current task and leave additional requests for later.<br>
  **What to tell the AI:** This task covers article search only; don't add filters or search history, and list any other useful improvements separately for me to decide.
- **Visual Verification（视觉回归与端到端验收）**: Use screenshots to catch unintended visual changes, and perform real user actions to verify an entire flow.<br>
  **What to tell the AI:** For acceptance, compare screenshots on desktop and mobile in light and dark mode, run through login, search, and logout, and report what passed and what remains unverified.
- **Empirical Verification（实证验证）**: Judge a claim using data or observations from actually running something, rather than relying only on assumptions or reading code.<br>
  **What to tell the AI:** Empirically verify your proposed performance optimization: measure the execution time several times before and after the change in the same environment, and report the results and their variation before deciding whether it is actually faster.
- **Ablation Eval（消融评测）**: Remove one component of a system at a time and compare results under the same conditions to measure that component's contribution.<br>
  **What to tell the AI:** Run an ablation eval on this prompt: remove only one rule at a time, repeat the same set of test tasks, record the success rates, and report which rules actually help.
- **In-Your-Own-Words / Alignment Check（复述对齐）**: Before starting, have the AI restate the task's goal, boundaries, and acceptance criteria in its own words so misunderstandings can be caught early.<br>
  **What to tell the AI:** Before making changes, restate this task's goal, affected scope, and acceptance criteria in your own words, list anything you're unsure about, and wait for my confirmation before starting.
