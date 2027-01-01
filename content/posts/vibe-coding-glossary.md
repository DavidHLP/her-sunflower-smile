---
title: "专业词汇"
date: "2026-12-31"
topics: [ai-tools]
description: "55 个 Vibe Coding 常用词，涵盖界面设计、交互、工程实践和 3D 渲染，每个词都附一句可以直接交给 AI 的提示词。"
titleEn: "A practical glossary for Vibe Coding"
descriptionEn: "55 useful Vibe Coding terms covering interface design, interaction, engineering practices, and 3D rendering, each with a short prompt you can give to an AI."
deck: "从视觉对齐和渐进式披露说起：记住几个准确的词，下次就能把想要的效果说清楚。"
deckEn: "Starting with optical alignment and progressive disclosure: a few precise words can tell an AI exactly what you have in mind."
feedId: "urn:uuid:6a8e4c31-9d27-4f05-b6a2-31c8e7d50294"
toc:
  start: ["总览","Overview"]
  interface: ["界面与交互","Interface & Motion"]
  visual: ["界面与视觉设计","UI & Visual Craft"]
  layout: ["布局与响应式","Layout & Responsiveness"]
  interaction: ["交互状态与动效","Interaction & Motion"]
  engineering: ["工程架构与工作流","Engineering & Workflow"]
  architecture: ["工程架构与数据边界","Architecture & Boundaries"]
  workflow: ["协作与任务控制","Collaboration & Task Control"]
  verification: ["测试与验收","Testing & Verification"]
  rendering: ["3D 渲染与画面质感","3D Rendering & Visual Craft"]
  3d-geometry: ["几何体","Geometry & Detailing"]
  3d-materials: ["材质","Materials & Surfaces"]
  3d-lighting: ["光照","Lighting & Shading"]
  3d-camera: ["相机与后期","Camera & Post-Processing"]
---

和 AI 一起写界面或 3D 场景时，说一句“再好看一点”，往往要来回改好几轮。这里收了 55 个常用词，分为三个部分；每个词都有一句解释和一段可直接复制、按项目改写的提示词。

- **[界面与交互](#interface)**（18 个）<br>
  [界面与视觉设计](#visual) · [布局与响应式](#layout) · [交互状态与动效](#interaction)
- **[工程架构与工作流](#engineering)**（16 个）<br>
  [工程架构与数据边界](#architecture) · [协作与任务控制](#workflow) · [测试与验收](#verification)
- **[3D 渲染与画面质感](#rendering)**（21 个）<br>
  [几何体](#3d-geometry) · [材质](#3d-materials) · [光照](#3d-lighting) · [相机与后期](#3d-camera)

## 界面与交互 {#interface}

从确定页面的视觉重点开始，再安排布局，最后处理用户操作后的反馈。

### 界面与视觉设计 {#visual}

先统一设计规则和阅读顺序，再调整对齐、文字排版与可读性。

- **设计令牌（Design Tokens）**：把颜色、字号、间距等设计决定集中定义为可复用的变量。<br>
  **对 AI 怎么说：** 把这些硬编码的颜色和间距替换为现有的设计令牌，亮色和暗色模式共用同一组语义变量。
- **视觉层级（Visual Hierarchy）**：通过字号、字重、颜色和位置，引导读者先看哪里、后看哪里。<br>
  **对 AI 怎么说：** 调整这张卡片的视觉层级：标题最醒目，日期和作者降为次要信息，每个区域只保留一个主按钮。
- **负空间与呼吸感（Negative Space）**：利用元素内外的空白区分内容，让页面读起来不拥挤。<br>
  **对 AI 怎么说：** 增加页面的负空间：卡片内部保持紧凑，卡片之间留出更大间距，优先用留白区分内容，少加边框。
- **视觉对齐（Optical Alignment）**：根据看起来的效果微调位置，而不是只依赖几何中心。<br>
  **对 AI 怎么说：** 给播放按钮做视觉对齐，把三角形图标往感知中心稍移一点，并观察中英文引号和圆形图标的边缘。
- **等宽数字与行宽（Tabular Numerals & Line Measure）**：等宽数字让变化的数值不再左右跳动，合适的行宽让长文更容易阅读。<br>
  **对 AI 怎么说：** 给价格和计时器设置 `font-variant-numeric: tabular-nums`，并把正文行宽限制在每行约 30 到 40 个汉字。
- **对比度与无障碍（WCAG AA Contrast）**：确保文字与背景有足够的明暗差异；WCAG AA 要求普通文字至少 4.5:1，大号文字至少 3:1。<br>
  **对 AI 怎么说：** 检查亮色和暗色模式的文字对比度，普通正文达到至少 4.5:1，大号文字达到至少 3:1，并列出修复前后的数值。

### 布局与响应式 {#layout}

先确定页面首先展示什么，再让布局适应不同的容器和设备。

- **首屏重心（Above the Fold）**：安排用户打开页面、尚未滚动时最先看到的核心内容。<br>
  **对 AI 怎么说：** 调整首屏重心，让用户不滚动就能看清这个产品是做什么的，并找到主要操作按钮。
- **栅格与基线对齐（Grid & Baseline）**：栅格统一页面的列和间距，基线对齐让并排的不同字号文字落在同一条底部基准线上。<br>
  **对 AI 怎么说：** 用 12 栏栅格排列这些卡片，桌面端保留统一间距，并让同一行里的标题和日期按文字基线对齐。
- **流式排版与容器查询（Fluid Layout & Container Queries）**：流式排版让字号和间距随空间平滑变化，容器查询让组件根据自身容器的宽度调整布局。<br>
  **对 AI 怎么说：** 用 `clamp()` 设置标题字号，并通过容器查询让卡片在容器宽度小于 400px 时切换为单列。
- **溢出与防裁切（Overflow & Clipping）**：处理内容超出容器的情况，避免长文字被截断或把整个页面撑出横向滚动。<br>
  **对 AI 怎么说：** 在 375px 下检查溢出，让长标题和长链接自动换行，代码块只在自身区域内横向滚动，不要直接用隐藏溢出掩盖问题。
- **动态视口与安全区（dvh & Safe Area）**：动态视口跟随移动浏览器工具栏的变化，安全区避免内容被刘海或系统手势区域遮挡。<br>
  **对 AI 怎么说：** 用 `100dvh` 设置全屏面板的高度，并给底部固定按钮加上 `padding-bottom: env(safe-area-inset-bottom)`，同时确保 viewport 设置了 `viewport-fit=cover`。

### 交互状态与动效 {#interaction}

先定义界面能处于哪些状态，再处理用户操作、异步反馈和动效偏好。

- **状态机思维（Finite State Machine）**：列出有限的状态和允许的切换，避免多个布尔值组合出互相矛盾的界面。<br>
  **对 AI 怎么说：** 用状态机管理提交过程，只允许 idle、submitting、success、error 四种状态，并写清触发切换的事件。
- **渐进式披露（Progressive Disclosure）**：先展示完成当前任务所需的内容，再按需展开次要信息和高级选项。<br>
  **对 AI 怎么说：** 用渐进式披露整理这个表单：默认只显示必填项，高级设置放进默认收起、可用键盘展开的面板。
- **空状态与骨架屏（Empty State & Skeleton）**：空状态告诉用户没有内容时能做什么，骨架屏用占位形状预示正在加载的布局。<br>
  **对 AI 怎么说：** 为列表补上空状态和骨架屏：加载时显示与最终布局接近的占位，无数据时说明原因并提供创建按钮。
- **微交互（Micro-interaction）**：针对单个操作提供简短反馈，让用户知道按钮已响应或动作已完成。<br>
  **对 AI 怎么说：** 给复制按钮加一个微交互：点击后在 2 秒内显示“已复制”，再恢复原文案，并通过 `aria-live` 通知屏幕阅读器。
- **乐观更新（Optimistic UI）**：先在界面上显示预期结果，再等待服务器确认；失败时需要回滚。<br>
  **对 AI 怎么说：** 给点赞按钮做乐观更新：点击后立即改变状态，请求失败时恢复原状态并提示重试。
- **防抖与节流（Debounce & Throttle）**：防抖等操作停止一段时间后再执行，节流限制一段时间内的执行次数。<br>
  **对 AI 怎么说：** 搜索输入停止 300ms 后再请求，滚动位置监听则节流为每 100ms 最多执行一次，并在组件卸载时清理定时器。
- **减少动态降级（`prefers-reduced-motion`）**：尊重用户减少动画的系统偏好，关闭或简化不必要的动态效果。<br>
  **对 AI 怎么说：** 添加 `prefers-reduced-motion` 适配：用户开启减少动态效果时，移除平移动画和自动滚动，保留必要的状态反馈。

## 工程架构与工作流 {#engineering}

这些词帮助你描述系统应如何组织，以及如何与 AI 协作完成和检查改动。

### 工程架构与数据边界 {#architecture}

先划分模块和数据的职责，再明确数据进入系统、发生变化或请求失败时的规则。

- **关注点分离（Separation of Concerns）**：把不同职责拆到各自的模块，让每一部分更容易修改和测试。<br>
  **对 AI 怎么说：** 把这个组件按关注点分离：请求逻辑放进现有的数据层，业务计算写成纯函数，组件只负责渲染和交互。
- **单一数据源（Single Source of Truth）**：每份数据只在一个地方维护，其他位置从这里读取或派生，避免多份副本不一致。<br>
  **对 AI 怎么说：** 把购物车原始数据作为单一数据源，商品数量和总价都从它计算得出，删除重复保存的状态。
- **边界校验与类型契约（Schema & Contract-first）**：先约定数据结构和接口，再在外部数据进入系统时进行运行时校验。<br>
  **对 AI 怎么说：** 先定义这个接口的请求和响应 Schema，前端和后端共用契约，并在接收外部数据时校验字段，拒绝不符合的输入。
- **不变量（Invariants）**：系统在任何合法操作前后都必须始终成立的条件。<br>
  **对 AI 怎么说：** 列出这个转账功能的不变量：转账前后两个账户的余额总和不变，且每个余额都不能为负，并在写入数据前检查这些条件。
- **幂等性（Idempotency）**：同一个操作重复执行多次，最终效果与执行一次相同。<br>
  **对 AI 怎么说：** 让创建订单的接口具备幂等性：客户端为同一笔操作发送相同的幂等键，服务端重复收到时返回原订单。
- **优雅降级（Graceful Degradation）**：部分功能不可用时保留核心功能，并给出可理解的提示。<br>
  **对 AI 怎么说：** 为图片加载失败做优雅降级：显示备用图片和替代文本，不影响文章正文阅读。

### 协作与任务控制 {#workflow}

开始前对齐目标，修改时控制范围，遇到问题时缩小排查范围。

- **上下文卫生（Context Hygiene）**：只给 AI 提供当前任务需要的资料，及时移除过时或无关的信息。<br>
  **对 AI 怎么说：** 这次只参考这个登录模块、下面的报错和项目现有的编码规范；旧方案已经废弃，请不要采用。
- **复述对齐（In-Your-Own-Words / Alignment Check）**：动手前让 AI 用自己的话复述任务目标、边界和验收标准，以便及时发现理解偏差。<br>
  **对 AI 怎么说：** 开始修改前，请用你自己的话复述这次任务的目标、会影响的范围和验收标准，并列出不确定的地方，等我确认后再动手。
- **防范围蔓延（Scope Containment）**：明确本次任务的边界，把额外需求留到之后处理。<br>
  **对 AI 怎么说：** 本次只完成文章搜索，不添加筛选和历史记录；如果你发现其他值得做的改进，单独列出来等我决定。
- **手术刀式改动（Surgical Diff）**：只修改解决问题所必需的代码，便于审阅和回退。<br>
  **对 AI 怎么说：** 这次只修复日期显示的时区问题，不做顺手重构、重命名或依赖升级，完成后列出改动文件。
- **最小可复现（Minimal Repro）**：用最少的代码和步骤稳定重现问题，帮助定位原因。<br>
  **对 AI 怎么说：** 先给我一个最小可复现案例，写清输入、操作步骤、实际结果和预期结果，再开始修复。

### 测试与验收 {#verification}

尽早安排检查，并根据问题选择合适的方式验证结果。

- **左移（Shift Left）**：把检查和反馈提前到开发流程的早期，尽早发现并修正问题。<br>
  **对 AI 怎么说：** 把这个接口的检查左移：先写好契约测试，再实现接口，并在本地提交前运行类型检查和相关测试，不要等到部署后才发现问题。
- **属性测试（Property-based Testing）**：自动生成大量输入，检验程序是否始终满足一组通用性质，失败时尽量给出更小的反例。<br>
  **对 AI 怎么说：** 给编码和解码函数写属性测试：生成各种字符串，验证解码结果与原始字符串相同，并在失败时输出缩小后的反例和随机种子。
- **实证验证（Empirical Verification）**：用实际运行得到的数据或观察结果来判断结论，而不是只凭推测或阅读代码。<br>
  **对 AI 怎么说：** 对你提出的性能优化做实证验证：在相同环境下分别多次测量修改前后的耗时，报告测量结果和波动，再判断是否真的变快了。
- **消融评测（Ablation Eval）**：逐一移除系统中的某个组件，在相同条件下比较效果，判断各组件的贡献。<br>
  **对 AI 怎么说：** 对这套提示词做消融评测：每次只删除一段规则，用同一组测试任务重复运行，记录成功率并报告哪些规则确实有用。
- **视觉回归与端到端验收（Visual Verification）**：用截图检查界面是否意外变化，再用真实操作验证整条用户流程。<br>
  **对 AI 怎么说：** 验收时对比桌面端和移动端、亮色和暗色模式的截图，并实际跑一遍登录、搜索和退出流程，报告通过项和未验证项。

## 3D 渲染与画面质感 {#rendering}

按照制作一个 3D 画面的常见顺序，从建立几何体开始，逐步处理材质、光照，最后调整相机与后期。

### 几何体 {#3d-geometry}

先塑造容易辨认的整体轮廓，再补充局部结构和场景中的小物件。

- **剪影细节（Silhouette Details）**：调整物体的外部轮廓，让观众即使只看到纯色剪影也能辨认主体。<br>
  **对 AI 怎么说：** 增强这个角色的剪影细节：加大帽檐的倾斜角度，把水壶挂在背包外侧，并检查从正面和侧面看时轮廓是否容易辨认。
- **面板接缝（Panel Seams）**：用细缝表示几个面板拼接的位置，交代物体由哪些部件组成。<br>
  **对 AI 怎么说：** 给这台机器人的躯干添加面板接缝，沿合理的装配位置划分面板，接缝保持细窄且深浅一致，不要随机切割表面。
- **微小倒角（Micro-bevels）**：把极锋利的几何边缘修成很窄的斜面或圆角，让边缘能接住细长的高光。<br>
  **对 AI 怎么说：** 在 Blender 中给这个金属外壳添加微小倒角，宽度设为 0.5 毫米、分 2 段，并开启硬化法线，保留整体轮廓。
- **程序化杂物（Procedural Clutter）**：按照规则和随机范围批量生成小物件，让场景显得有人使用过。<br>
  **对 AI 怎么说：** 在 Blender 中用几何节点沿工作台边缘散布螺丝、垫片和木屑，使用固定随机种子，并避开中央正在维修的区域。

### 材质 {#3d-materials}

先定义物体的基础材质，再叠加表面细节、使用痕迹和局部图案。

- **PBR 材质（Physically Based Rendering Materials）**：根据基础色、金属度和粗糙度等参数，模拟材质在不同光照下反射光线的方式。<br>
  **对 AI 怎么说：** 在 Three.js 中用 `MeshStandardMaterial` 制作这只黄铜壶：金属度设为 1，粗糙度设为 0.35，并提供基础色和粗糙度贴图。
- **法线贴图（Normal Mapping）**：用贴图改变表面的光照方向，在不增加几何面数的情况下表现凹凸细节。<br>
  **对 AI 怎么说：** 把这张皮革法线贴图连接到 R3F 的 `meshStandardMaterial`，设为非颜色数据，法线强度调到 0.6，并匹配模型的 UV。
- **表面瑕疵（Surface Imperfections）**：用细小划痕、指纹或污渍打破过于均匀的表面，让物体不像刚出厂的塑料。<br>
  **对 AI 怎么说：** 给这把金属椅子加上轻微的表面瑕疵：扶手上留几道细划痕，座面边缘有淡淡的指纹，主要通过粗糙度变化来表现。
- **边缘磨损（Edge Wear）**：在经常被触碰或摩擦的棱角上表现涂层脱落，露出下面的材料。<br>
  **对 AI 怎么说：** 在 Blender 中用曲率遮罩给这个漆面工具箱做边缘磨损，只让凸起的边角露出少量底层金属，保持分布不规则。
- **风化效果（Weathering）**：表现物体长期受日晒、雨水和氧化影响后留下的褪色、锈迹或积尘。<br>
  **对 AI 怎么说：** 给这座户外铁栏杆添加风化效果：朝上的表面略微褪色，底部积累灰尘，接缝处让锈迹顺着水流方向向下延伸。
- **贴花（Decals）**：把标签、涂鸦或裂纹等局部图案投影到物体表面，无须为此重建整个模型。<br>
  **对 AI 怎么说：** 在 Three.js 中用 `DecalGeometry` 把编号标签贴到箱子侧面，沿表面法线轻微偏移以避免闪烁，并让贴花边缘透明。

### 光照 {#3d-lighting}

先设置整体照明和主要光线，再调整阴影以及光线与材质、空气的相互作用。

- **HDRI 光照（HDRI Lighting）**：使用高动态范围的全景图为整个场景提供环境照明和真实的环境反射。<br>
  **对 AI 怎么说：** 在 R3F 中加载这张黄昏 HDRI 作为环境光照，旋转到暖光从左后方进入的位置，并单独控制它是否显示为背景。
- **反弹光（Bounce Light）**：光线打到物体表面后再次反射，照亮附近区域，并可能带上原表面的颜色。<br>
  **对 AI 怎么说：** 生成一幅室内插画：午后阳光照在红色地毯上，让柔和的反弹光把附近白色墙面的下半部分染上一层淡红色。
- **轮廓光（Rim Lighting）**：从物体侧后方打光，沿边缘形成亮线，把主体与背景分开。<br>
  **对 AI 怎么说：** 给这个角色添加轮廓光：在右后方放一盏柔和的暖色灯，只勾亮头发和肩膀的边缘，不要照亮整个正面。
- **环境光遮蔽（Ambient Occlusion）**：减弱缝隙、角落和物体交界处接收到的环境光，增强这些位置的层次感。<br>
  **对 AI 怎么说：** 给这个 Three.js 室内场景添加 SSAO，只加深墙角、家具接缝和物体交界处，避免大面积画面变脏或出现黑边。
- **接触阴影（Contact Shadows）**：在物体与支撑面接触或非常接近的地方形成的细小、较深的阴影，让物体看起来稳稳落地。<br>
  **对 AI 怎么说：** 在 R3F 场景的茶杯下方添加 `ContactShadows`，让阴影只在杯底附近较深，向外快速变淡，不要覆盖整张桌子。
- **次表面散射（Subsurface Scattering）**：光线进入半透明物体内部，经过散射后从附近位置射出，常用于皮肤、蜡和玉石。<br>
  **对 AI 怎么说：** 在 Blender 的 Principled BSDF 中给这根蜡烛启用次表面散射，让蜡质边缘透出柔和的暖光，散射半径保持较小。
- **体积光（Volumetric Lighting）**：光线穿过雾、烟或灰尘时形成可见光束，表现空气中的介质。<br>
  **对 AI 怎么说：** 生成一幅森林画面：清晨的阳光穿过树冠，在薄雾中形成几道柔和的体积光，光束之间保留自然的暗部。

### 相机与后期 {#3d-camera}

先确定镜头对焦和远近层次，再调整最终画面的色调与光晕。

- **景深（Depth of Field）**：通过控制相机的对焦范围，让主体保持清晰，并使焦点前后的物体逐渐模糊。<br>
  **对 AI 怎么说：** 在 Blender 中启用景深，把焦点放在前景的花朵上，使用 85 毫米镜头和 f/2.8 光圈，让背景柔和虚化但花朵保持清晰。
- **景深雾效（Depth Fog）**：让远处物体逐渐融入接近背景的雾色并降低对比度，从而表现空间的远近。<br>
  **对 AI 怎么说：** 在这个 Three.js 山谷场景中使用 `Fog`，从 20 米处开始逐渐出现薄雾，到 150 米处与背景颜色融合，保持前景清晰。
- **ACES 色调映射（ACES Tone Mapping）**：把高动态范围的渲染结果转换到显示器可显示的范围，并压缩过亮区域的高光。<br>
  **对 AI 怎么说：** 将 Three.js 渲染器的色调映射设为 `ACESFilmicToneMapping`，曝光从 1 开始调整，既保留窗户外的高光细节，也不要让暗部完全变黑。
- **微妙的辉光（Subtle Bloom）**：让明亮区域周围产生轻微的光晕，增强发光感，同时保留画面细节。<br>
  **对 AI 怎么说：** 给夜景中的霓虹灯添加微妙的辉光：提高泛光阈值，只让灯牌和亮部产生低强度光晕，不要让整个画面发白。

<!-- English -->

When building an interface or a 3D scene with AI, saying “make it look a little better” can lead to several rounds of revisions. Here are 55 useful terms in three parts, each with a definition and a prompt you can copy and adapt to your project.

- **[Interface & Motion](#interface)** (18 terms)<br>
  [UI & Visual Craft](#visual) · [Layout & Responsiveness](#layout) · [Interaction & Motion](#interaction)
- **[Engineering & Workflow](#engineering)** (16 terms)<br>
  [Architecture & Boundaries](#architecture) · [Collaboration & Task Control](#workflow) · [Testing & Verification](#verification)
- **[3D Rendering & Visual Craft](#rendering)** (21 terms)<br>
  [Geometry & Detailing](#3d-geometry) · [Materials & Surfaces](#3d-materials) · [Lighting & Shading](#3d-lighting) · [Camera & Post-Processing](#3d-camera)

## Interface & Motion {#interface}

Start with the visual priorities of a page, arrange its layout, and then define how it responds to the user.

### UI & Visual Craft {#visual}

Establish consistent design rules and reading order, then refine alignment, typography, and readability.

- **Design Tokens（设计令牌）**: Define design decisions such as colors, font sizes, and spacing once as reusable variables.<br>
  **What to tell the AI:** Replace these hard-coded colors and spacing values with the existing design tokens, using the same semantic variables for light and dark mode.
- **Visual Hierarchy（视觉层级）**: Use size, weight, color, and position to guide readers through a page in the intended order.<br>
  **What to tell the AI:** Adjust the visual hierarchy of this card so the title stands out, the date and author recede, and each area has only one primary button.
- **Negative Space（负空间与呼吸感）**: Use empty space within and between elements to separate content and keep a page from feeling crowded.<br>
  **What to tell the AI:** Increase negative space: keep each card's contents compact, widen the gaps between cards, and use whitespace instead of extra borders to separate content.
- **Optical Alignment（视觉对齐）**: Adjust elements slightly so they look balanced, even when their coordinates are not perfectly centered.<br>
  **What to tell the AI:** Optically align the play icon by nudging the triangle toward the visual center, and check the edges of quotation marks and circular icons.
- **Tabular Numerals & Line Measure（等宽数字与行宽）**: Tabular numerals keep changing numbers from shifting sideways, and a moderate line length makes long passages easier to read.<br>
  **What to tell the AI:** Set `font-variant-numeric: tabular-nums` on prices and timers, and limit the Chinese body text to roughly 30–40 characters per line.
- **WCAG AA Contrast（对比度与无障碍）**: Maintain enough contrast between text and its background: WCAG AA requires at least 4.5:1 for normal text and 3:1 for large text.<br>
  **What to tell the AI:** Check text contrast in light and dark mode, make normal text at least 4.5:1 and large text at least 3:1, and report the before and after ratios.

### Layout & Responsiveness {#layout}

Decide what the page should show first, then adapt the layout to different containers and devices.

- **Above the Fold（首屏重心）**: Arrange the most important content so users see it as soon as the page opens, before scrolling.<br>
  **What to tell the AI:** Rearrange the first screen so users can immediately understand what this product does and find the primary action without scrolling.
- **Grid & Baseline（栅格与基线对齐）**: A grid standardizes columns and spacing; baseline alignment places adjacent text of different sizes on the same baseline.<br>
  **What to tell the AI:** Arrange these cards on a 12-column grid with consistent spacing on desktop, and align the title and date in each row by their text baselines.
- **Fluid Layout & Container Queries（流式排版与容器查询）**: Fluid typography scales sizes and spacing smoothly with available space; container queries adapt a component to the width of its container.<br>
  **What to tell the AI:** Use `clamp()` for the heading size, and add a container query that switches the card to a single column when its container is narrower than 400px.
- **Overflow & Clipping（溢出与防裁切）**: Handle content that exceeds its container so text is not cut off and the whole page does not scroll horizontally.<br>
  **What to tell the AI:** Check overflow at 375px, wrap long titles and links, allow code blocks to scroll only within their own area, and don't hide overflow just to mask the problem.
- **dvh & Safe Area（动态视口与安全区）**: Dynamic viewport units follow changes in mobile browser toolbars; safe areas keep content clear of notches and system gesture areas.<br>
  **What to tell the AI:** Set the full-screen panel to `100dvh`, add `padding-bottom: env(safe-area-inset-bottom)` to the fixed bottom buttons, and make sure the viewport meta tag includes `viewport-fit=cover`.

### Interaction & Motion {#interaction}

Define the possible interface states, then handle user actions, asynchronous feedback, and motion preferences.

- **Finite State Machine（状态机思维）**: Define a finite set of states and allowed transitions so that combinations of boolean flags cannot produce contradictory interfaces.<br>
  **What to tell the AI:** Manage submission as a state machine with only idle, submitting, success, and error states, and specify which events trigger each transition.
- **Progressive Disclosure（渐进式披露）**: Show what is needed for the current task first, and reveal secondary information and advanced options on demand.<br>
  **What to tell the AI:** Apply progressive disclosure to this form: show required fields by default and put advanced settings in a collapsed panel that works with the keyboard.
- **Empty State & Skeleton（空状态与骨架屏）**: An empty state tells users what to do when there is no content; a skeleton previews the layout while content loads.<br>
  **What to tell the AI:** Add an empty state and a skeleton screen to the list: match the final layout while loading, and when there is no data explain why and offer a create button.
- **Micro-interaction（微交互）**: Give brief feedback for a single action so users know that a control responded or the action finished.<br>
  **What to tell the AI:** Add a micro-interaction to the copy button: show “Copied” for two seconds, then restore the original label, and announce the change to screen readers with `aria-live`.
- **Optimistic UI（乐观更新）**: Show the expected result immediately while waiting for the server, and roll back if the request fails.<br>
  **What to tell the AI:** Use optimistic updates for the like button: change its state immediately on click, and restore the previous state and offer a retry if the request fails.
- **Debounce & Throttle（防抖与节流）**: Debouncing waits until activity stops before running; throttling limits how often an action runs within a time period.<br>
  **What to tell the AI:** Search only after the user stops typing for 300ms, throttle the scroll listener to at most once every 100ms, and clear timers when the component unmounts.
- **`prefers-reduced-motion`（减少动态降级）**: Respect the user's system preference for reduced motion by removing or simplifying unnecessary animation.<br>
  **What to tell the AI:** Support `prefers-reduced-motion`: when the user prefers reduced motion, remove translation animations and automatic scrolling while keeping essential state feedback.

## Engineering & Workflow {#engineering}

Use these terms to describe how a system should be organized and how to work with AI to make and verify changes.

### Architecture & Boundaries {#architecture}

Divide responsibilities for modules and data, then define the rules for incoming data, changes, and failures.

- **Separation of Concerns（关注点分离）**: Split different responsibilities into separate modules so each part is easier to change and test.<br>
  **What to tell the AI:** Separate concerns in this component: put requests in the existing data layer, write business calculations as pure functions, and leave the component responsible only for rendering and interaction.
- **Single Source of Truth（单一数据源）**: Maintain each piece of data in one place and derive everything else from it, avoiding inconsistent copies.<br>
  **What to tell the AI:** Make the cart's raw data the single source of truth, derive item counts and totals from it, and remove duplicated stored state.
- **Schema & Contract-first（边界校验与类型契约）**: Agree on data structures and interfaces first, then validate external data at runtime when it enters the system.<br>
  **What to tell the AI:** Define the request and response schemas for this endpoint first, share the contract between frontend and backend, and validate external data on receipt, rejecting invalid input.
- **Invariants（不变量）**: A condition that must remain true before and after every valid operation in a system.<br>
  **What to tell the AI:** List the invariants for this transfer feature: the combined balance of the two accounts stays the same and neither balance becomes negative, and check these conditions before writing data.
- **Idempotency（幂等性）**: Repeating the same operation has the same final effect as performing it once.<br>
  **What to tell the AI:** Make order creation idempotent: send the same idempotency key for retries of one operation, and have the server return the original order when it receives that key again.
- **Graceful Degradation（优雅降级）**: Keep core functionality working and give users a clear message when some features fail.<br>
  **What to tell the AI:** Add graceful degradation for failed images: show a fallback image with alternative text, and keep the article itself readable.

### Collaboration & Task Control {#workflow}

Align on the goal before starting, control the scope during changes, and narrow down the investigation when something goes wrong.

- **Context Hygiene（上下文卫生）**: Give the AI only the information needed for the current task, and remove outdated or irrelevant material.<br>
  **What to tell the AI:** For this task, refer only to this login module, the error below, and the project's existing coding conventions; the old proposal is obsolete, so don't use it.
- **In-Your-Own-Words / Alignment Check（复述对齐）**: Before starting, have the AI restate the task's goal, boundaries, and acceptance criteria in its own words so misunderstandings can be caught early.<br>
  **What to tell the AI:** Before making changes, restate this task's goal, affected scope, and acceptance criteria in your own words, list anything you're unsure about, and wait for my confirmation before starting.
- **Scope Containment（防范围蔓延）**: Define the boundaries of the current task and leave additional requests for later.<br>
  **What to tell the AI:** This task covers article search only; don't add filters or search history, and list any other useful improvements separately for me to decide.
- **Surgical Diff（手术刀式改动）**: Change only the code necessary to solve the problem, making the result easier to review and revert.<br>
  **What to tell the AI:** Only fix the time zone in the date display; don't refactor, rename things, or upgrade dependencies along the way, and list the changed files when you're done.
- **Minimal Repro（最小可复现）**: Reproduce a problem reliably with the least code and the fewest steps to help locate its cause.<br>
  **What to tell the AI:** First give me a minimal reproduction showing the input, steps, actual result, and expected result, then start fixing it.

### Testing & Verification {#verification}

Plan checks early and choose the appropriate method to verify the result.

- **Shift Left（左移）**: Move checks and feedback earlier in the development process so problems are found and fixed sooner.<br>
  **What to tell the AI:** Shift left on checking this API: write the contract tests before implementing it, and run type checks and related tests locally before committing instead of waiting until after deployment.
- **Property-based Testing（属性测试）**: Automatically generate many inputs to check whether a program always satisfies general properties, and try to reduce any failure to a smaller counterexample.<br>
  **What to tell the AI:** Write property-based tests for the encoding and decoding functions: generate a variety of strings, verify that decoding restores the original string, and report a minimized counterexample and the random seed on failure.
- **Empirical Verification（实证验证）**: Judge a claim using data or observations from actually running something, rather than relying only on assumptions or reading code.<br>
  **What to tell the AI:** Empirically verify your proposed performance optimization: measure the execution time several times before and after the change in the same environment, and report the results and their variation before deciding whether it is actually faster.
- **Ablation Eval（消融评测）**: Remove one component of a system at a time and compare results under the same conditions to measure that component's contribution.<br>
  **What to tell the AI:** Run an ablation eval on this prompt: remove only one rule at a time, repeat the same set of test tasks, record the success rates, and report which rules actually help.
- **Visual Verification（视觉回归与端到端验收）**: Use screenshots to catch unintended visual changes, and perform real user actions to verify an entire flow.<br>
  **What to tell the AI:** For acceptance, compare screenshots on desktop and mobile in light and dark mode, run through login, search, and logout, and report what passed and what remains unverified.

## 3D Rendering & Visual Craft {#rendering}

Follow the usual order of creating a 3D image: build the geometry, define materials and lighting, then adjust the camera and post-processing.

### Geometry & Detailing {#3d-geometry}

Establish a recognizable overall shape, then add local structures and smaller objects to the scene.

- **Silhouette Details（剪影细节）**: Shape an object's outer contour so the subject remains recognizable even as a solid silhouette.<br>
  **What to tell the AI:** Strengthen this character's silhouette details: increase the tilt of the hat brim, hang the water bottle on the outside of the backpack, and check that the contour is recognizable from the front and side.
- **Panel Seams（面板接缝）**: Fine gaps that show where panels meet and explain how an object's components fit together.<br>
  **What to tell the AI:** Add panel seams to this robot's torso, dividing panels along plausible assembly lines and keeping the gaps thin and consistent in depth rather than cutting the surface randomly.
- **Micro-bevels（微小倒角）**: Replace perfectly sharp geometric edges with very narrow chamfers or rounded edges that catch thin highlights.<br>
  **What to tell the AI:** In Blender, add micro-bevels to this metal casing with a width of 0.5 mm and 2 segments, and enable hardened normals while preserving the overall shape.
- **Procedural Clutter（程序化杂物）**: Generate many small objects according to rules and controlled randomness to make a scene feel lived in.<br>
  **What to tell the AI:** In Blender, use Geometry Nodes to scatter screws, washers, and wood shavings along the edges of the workbench with a fixed random seed, keeping the central repair area clear.

### Materials & Surfaces {#3d-materials}

Define the base material, then layer on surface details, signs of use, and local patterns.

- **Physically Based Rendering Materials（PBR 材质）**: Materials that use parameters such as base color, metalness, and roughness to simulate how surfaces reflect light under different lighting.<br>
  **What to tell the AI:** In Three.js, make this brass teapot with `MeshStandardMaterial`: set metalness to 1 and roughness to 0.35, and use base color and roughness maps.
- **Normal Mapping（法线贴图）**: A texture that changes the directions used for lighting, creating the appearance of bumps and grooves without adding geometry.<br>
  **What to tell the AI:** Connect this leather normal map to the R3F `meshStandardMaterial`, treat it as non-color data, set the normal strength to 0.6, and match it to the model's UVs.
- **Surface Imperfections（表面瑕疵）**: Small scratches, fingerprints, or smudges that break up an overly uniform surface and make an object feel less factory-new.<br>
  **What to tell the AI:** Add subtle surface imperfections to this metal chair: a few fine scratches on the armrests and faint fingerprints near the edge of the seat, expressed mainly through variations in roughness.
- **Edge Wear（边缘磨损）**: Loss of a surface coating on corners and edges that are frequently touched or rubbed, revealing the material underneath.<br>
  **What to tell the AI:** In Blender, use a curvature mask to add edge wear to this painted toolbox, exposing small amounts of underlying metal only on convex corners and keeping the distribution irregular.
- **Weathering（风化效果）**: Fading, rust, or accumulated dust caused by prolonged exposure to sunlight, rain, and oxidation.<br>
  **What to tell the AI:** Add weathering to this outdoor iron railing: slightly fade the upward-facing surfaces, accumulate dust at the bottom, and let rust streaks run downward from the joints.
- **Decals（贴花）**: A local detail such as a label, graffiti, or a crack projected onto a surface without rebuilding the entire model.<br>
  **What to tell the AI:** In Three.js, use `DecalGeometry` to place the numbered label on the side of the crate, offset it slightly along the surface normal to prevent flickering, and make the decal edges transparent.

### Lighting & Shading {#3d-lighting}

Set up the overall illumination and main lights, then refine shadows and the interaction of light with materials and air.

- **HDRI Lighting（HDRI 光照）**: Use a high-dynamic-range panoramic image to provide environment lighting and realistic reflections throughout a scene.<br>
  **What to tell the AI:** In R3F, load this dusk HDRI as environment lighting, rotate it so the warm light comes from the back left, and provide a separate control for whether it appears as the background.
- **Bounce Light（反弹光）**: Light that reflects off one surface and illuminates nearby areas, sometimes picking up the color of that surface.<br>
  **What to tell the AI:** Generate an interior illustration: afternoon sunlight falls on a red carpet, and soft bounce light gives the lower part of the nearby white wall a faint red tint.
- **Rim Lighting（轮廓光）**: Light coming from the side or behind an object to create bright edges that separate the subject from the background.<br>
  **What to tell the AI:** Add rim lighting to this character: place a soft warm light behind and to the right, highlighting only the edges of the hair and shoulders without lighting the whole front.
- **Ambient Occlusion（环境光遮蔽）**: Reduce ambient light in crevices, corners, and junctions between objects to give those areas more depth.<br>
  **What to tell the AI:** Add SSAO to this Three.js interior scene, darkening only wall corners, furniture seams, and object intersections, and avoid making large areas look dirty or creating black halos.
- **Contact Shadows（接触阴影）**: Small, darker shadows where an object touches or nearly touches a supporting surface, making it look grounded.<br>
  **What to tell the AI:** Add R3F `ContactShadows` beneath the teacup so the shadow is darkest near the base and fades quickly outward, without covering the entire table.
- **Subsurface Scattering（次表面散射）**: Light that enters a translucent material, scatters inside it, and exits nearby, commonly used for skin, wax, and jade.<br>
  **What to tell the AI:** Enable subsurface scattering in Blender's Principled BSDF for this candle so the waxy edges glow with soft warm light, and keep the scattering radius small.
- **Volumetric Lighting（体积光）**: Visible beams formed when light passes through fog, smoke, or dust, revealing the medium in the air.<br>
  **What to tell the AI:** Generate a forest scene: early morning sunlight passes through the canopy to form several soft volumetric light beams in thin mist, retaining natural shadows between the beams.

### Camera & Post-Processing {#3d-camera}

Set the camera focus and sense of depth, then adjust the final image's tones and glow.

- **Depth of Field（景深）**: Control the camera's range of focus to keep the subject sharp while gradually blurring objects in front of and behind the focal plane.<br>
  **What to tell the AI:** Enable depth of field in Blender, focus on the flower in the foreground, and use an 85 mm lens at f/2.8 so the background is softly blurred while the flower remains sharp.
- **Depth Fog（景深雾效）**: Gradually blend distant objects into a fog color close to the background and reduce their contrast to convey depth.<br>
  **What to tell the AI:** Use `Fog` in this Three.js valley scene, starting a thin haze at 20 meters that blends into the background color by 150 meters, while keeping the foreground clear.
- **ACES Tone Mapping（ACES 色调映射）**: Convert a high-dynamic-range render into the range a display can show, compressing overly bright highlights.<br>
  **What to tell the AI:** Set the Three.js renderer's tone mapping to `ACESFilmicToneMapping` and start adjusting exposure from 1, preserving highlight detail outside the window without making dark areas completely black.
- **Subtle Bloom（微妙的辉光）**: A faint halo around bright areas that enhances the sense of emitted light while preserving detail.<br>
  **What to tell the AI:** Add subtle bloom to the neon lights in this night scene: raise the bloom threshold so only the signs and bright areas produce a low-intensity halo, without washing out the whole image.
