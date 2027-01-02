---
title: "值得留存的提示词"
date: "2027-01-02"
topics: [ai-tools, testing]
description: "按使用场景收录 18 组给 AI 和编程 Agent 的提示词，附原文、适用时机、注意事项和出处，持续补充。"
titleEn: "Prompts worth keeping"
descriptionEn: "18 groups of prompts for AI and coding agents, organized by situation, with original wording, guidance on when to use them, caveats, and sources. An ongoing collection."
deck: "从性能排查到自主运行：值得留下的提示词，改变的是 AI 着手解决问题的方式。"
deckEn: "From investigating performance to setting limits on autonomous work: the prompts worth keeping change how an AI approaches a problem."
feedId: "urn:uuid:4d72c8a1-6f30-4b95-a8e2-7c19f05d3b86"
toc:
  start: ["总览","Overview"]
  performance: ["性能与根因","Performance"]
  tenfold-performance: ["寻找十倍优化","Tenfold improvements"]
  root-causes: ["硬件上限与根因","Hardware limits"]
  subtraction: ["做减法","Pruning"]
  adversarial-cleanup: ["对抗式代码清理","Defending code"]
  prune-tests: ["筛选有用的测试","Useful tests"]
  executable-rules: ["文字规则转为检查","Executable rules"]
  comment-workarounds: ["注释与临时补丁","Comments & workarounds"]
  reinvented-logic: ["查找重复实现","Repeated implementations"]
  verification: ["实证与验证","Evidence & Verification"]
  history-evals: ["复现历史失败","Historical evals"]
  shift-left: ["重复纠偏就左移","Shifting left"]
  empirical-confidence: ["证据与把握","Evidence & confidence"]
  state-machines: ["状态机建模","State machines"]
  exploration: ["探索与对齐","Exploration & Intent"]
  divergent-prototypes: ["反常规原型","Divergent prototypes"]
  ambitious-goals: ["大胆的目标","Ambitious goals"]
  bold-recommendations: ["更果断的建议","Bolder recommendations"]
  align-intent: ["复述与逐题确认","Aligning intent"]
  autonomy: ["自主运行与审查","Autonomy & Reviews"]
  autonomy-limits: ["权限与停止条件","Permissions & stopping"]
  weekly-review: ["复盘与近况","Reviews & catch-ups"]
  reviews-principles: ["多方审查与原则","Multiple reviewers"]
---

让 AI 做完一件事和让它把一件事做好，差别常常在于你告诉它什么算好。这里先收了 18 组提示词和命令，按照你会用到它们的场景分类，遇到其他值得留下的，也会继续补进来。

下面保留了原作者的英文原话，有的是完整提示词，有的是摘录。以斜杠开头的命令需要对应的技能；每条后面的用法和提醒，是我根据原帖整理的看法。

- **[性能与根因排查](#performance)**（2 组）<br>
  [先假定还能快十倍](#tenfold-performance) · [从硬件上限倒推根因](#root-causes)
- **[做减法：清理代码、测试与规则](#subtraction)**（5 组）<br>
  [让另一个 Agent 为代码辩护](#adversarial-cleanup) · [按拦截过的错误筛选测试](#prune-tests) · [把文字规则变成可执行检查](#executable-rules) · [清理注释，盘点临时补丁](#comment-workarounds) · [查一查同一段逻辑重写了几次](#reinvented-logic)
- **[实证、左移与强约束](#verification)**（4 组）<br>
  [先复现历史失败，再改进 Agent](#history-evals) · [重复纠偏时，改变出错的环境](#shift-left) · [追问证据与把握](#empirical-confidence) · [画出关键流程的状态变化](#state-machines)
- **[跳出默认解与意图对齐](#exploration)**（4 组）<br>
  [跳过常见做法，做几个一次性原型](#divergent-prototypes) · [给一个听起来有点离谱的目标](#ambitious-goals) · [让分析和建议再往前走一步](#bold-recommendations) · [动手前复述，自动化前逐题确认](#align-intent)
- **[自主运行边界、复盘与会审](#autonomy)**（3 组）<br>
  [预先约定权限和停止条件](#autonomy-limits) · [每周复盘流程，快速了解近况](#weekly-review) · [引入多方审查，先定下判断标准](#reviews-principles)

## 性能与根因排查 {#performance}

程序能跑，但比预期慢，或者修好了一个症状又冒出另一个时，先让 Agent 找出真正的原因。

### 先假定还能快十倍 {#tenfold-performance}

```text
My friend looked at this app and said there's a 10x+ performance win hiding in the runtime. Find it.

Use lots of subagents to hunt everywhere it could be: startup, rendering, network, database, memory, background work. Measure what happens today before you propose anything. No number, no theory.
```

如果它过早停下，可以追问：

```text
these are all impressive wins, but my friend said none of them are the one they found. Keep hunting.
```

- **适用场景**：应用已经能运行，常规优化做完后却仍觉得慢，而且有时间做一轮更彻底的排查。
- **为什么有用**：一个夸张的目标会让 Agent 跳出局部小修小改，而事先测量则给它的设想加上了约束。没有数字，再动听的解释也只是猜测。
- **注意**：十倍提升只是用来扩大搜索的假设，不保证存在。给搜索设一个时间或用量上限，只保留前后实测确实有效的改动。

出处：[@theo · 2026-12-25](https://x.com/theo/status/2136193758953976207)

### 从硬件上限倒推根因 {#root-causes}

```text
Do the hard, right thing. Reject workarounds, embrace the pain, and fix root causes. Caching, timeouts, limits, caps are a crutch until the code is fast.

Push to the limits of physics. On hot paths and scale, never accept the first working result. Compute hardware limits in bandwidth, cycles, cores, or frame time, iterate hard until near them, and keep only measured gains. Leave cold bugfixes simple.
```

- **适用场景**：热路径上反复出现靠加缓存、延长超时来掩盖的性能问题。
- **为什么有用**：带宽、核心数和帧时间提供了一个独立于当前实现的参照。知道离硬件能做到的程度还有多远，才能判断该继续改，还是可以停下。
- **注意**：线上故障需要先恢复服务时，临时措施仍然有用，事后再回头处理根因。缓存、超时和限制本身也有合理用途，很少运行的代码不必为此重写。

出处：[@poteto · 2027-01-02](https://x.com/poteto/status/2139142978375463208)

## 做减法：清理代码、测试与规则 {#subtraction}

代码写得越快，越需要定期回头看看哪些东西还值得留下。这一组先找证据，再决定删什么。

### 让另一个 Agent 为代码辩护 {#adversarial-cleanup}

```text
Give every finding to a second agent whose job is to prove the code is needed. Imports aren't the only callers. Check config, entry points, build scripts, dynamic loading and anything other people install or fork.
```

```text
Don't change any code yet. Come back with the types of slop, where they are, how many lines can go, how risky each group is and any real bugs you found along the way.
```

- **适用场景**：仓库里累积了大量重复封装、冗余注释和疑似废弃的代码，想清理又怕误删。
- **为什么有用**：提出删除的一方和反对删除的一方目标不同。配置文件、构建脚本和外部使用者，都可能以导入语句之外的方式依赖一段代码，因此需要专门去查。
- **注意**：把第一轮限定为报告。审查者同样可能不知道仓库之外的用法，所以公开接口和兼容性相关的代码，仍要由熟悉项目的人确认。

出处：[@theo · 2026-12-25](https://x.com/theo/status/2136193762397438207)

### 按拦截过的错误筛选测试 {#prune-tests}

```text
Find tests that actually caught mistakes or prevented regressions. Flag those as "good tests"
```

- **适用场景**：测试越来越慢、经常不稳定，想缩减套件之前，需要先找出必须保留的部分。
- **为什么有用**：原帖先建立耗时和不稳定用例的基线，再从真实失败记录中找出有用的测试。这让清理有了依据，而不是单凭测试数量或代码覆盖率做决定。
- **注意**：从未失败过，不等于没有价值：保护支付或罕见故障的测试，可能好几年才拦住一次问题。删之前还要看它保护的行为是否依然重要。

出处：[@theo · 2026-12-25](https://x.com/theo/status/2136193767246094538)

### 把文字规则变成可执行检查 {#executable-rules}

```text
Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.
```

```text
Turn any recurring failure modes into tests or lints, not new prose.
```

- **适用场景**：每次 Agent 犯错就补一条规则，结果说明文档已经长到彼此矛盾。
- **为什么有用**：类型和自动检查会对每一次改动生效，不依赖 Agent 恰好读到某一段文字。原帖还要求先定好取舍标准，再比较保留与移除规则后的结果，并用不知道哪组结果对应哪套规则的评审来打分。
- **注意**：先让新的自动检查生效，再删对应的文字。设计取舍背后的原因未必能写成检查；少量实验没看出差别，也不代表那条规则在其他任务里毫无用处。

出处：[@poteto · 2026-12-04](https://x.com/poteto/status/2128595523787431957)

### 清理注释，盘点临时补丁 {#comment-workarounds}

```text
/no-comments
```

```text
come back with a high level plan of which of these workarounds would be best solved by refactoring and which we can straight up delete
```

- **适用场景**：代码里到处是解释临时方案的注释，而且新代码还在照着这些方案写。
- **为什么有用**：Agent 会模仿已有代码。注释删掉了，写法还在，补丁仍可能继续传播；把注释背后的补丁一起盘点，才能分清哪些该重构、哪些能删除。
- **注意**：`/no-comments` 是 pstack 中的技能，需要先安装。保留解释浏览器特殊行为、许可证和设计原因的注释，并确认删除文档注释不会影响自动生成的文档。

出处：[@poteto · 2026-10-14](https://x.com/poteto/status/2110149626133438732)

### 查一查同一段逻辑重写了几次 {#reinvented-logic}

```text
How many times was the "babysitting" logic re-invented?
```

- **适用场景**：感觉某类工作做过很多遍，每次却又从头开始。可以把引号里的内容换成自己项目中的任务，并让 Agent 查阅以往的会话和提交。
- **为什么有用**：Theo 借这个问题查了监视 PR 的历史记录，之前的 Agent 写过两百多个有问题的相关脚本。重复实现分散在不同会话里，只看当前仓库的文件，往往发现不了。
- **注意**：相似不总是重复，不同场景可能确实需要不同实现。审计历史记录时限定范围，避免把其中的凭据和私人信息带进报告；Token 和费用的估算也只能当参考。

出处：[@theo · 2026-10-07](https://x.com/theo/status/2107765823637168287)

## 实证、左移与强约束 {#verification}

当 AI 给出一个看似完整的结论，或者同类错误一再出现，就把注意力转到能验证的事实上。

### 先复现历史失败，再改进 Agent {#history-evals}

```text
Once you have stripped these use cases out and turned them into an eval, confirm that they still fail the way they did in my real-world usage. Once you have succeeded in this, I want to make them better. We should start iterating on those system prompts, on the skills, on the tools, in order to take a bad score in our own eval up to be as high as possible.
```

- **适用场景**：把以往出错的任务整理成评测，准备据此修改技能、工具或系统提示词时。
- **为什么有用**：从真实记录里提取案例，难免丢掉一部分上下文。如果简化后的案例一开始就不会以同样的方式失败，之后分数再高，也未必说明原来的问题解决了。
- **注意**：评测里先去掉敏感信息。一直对同一批评测调优，可能只让 Agent 更适应这些题；留一些没参与调整的真实任务来复查。

出处：[@theo · 2026-12-25](https://x.com/theo/status/2136193760891724100)

### 重复纠偏时，改变出错的环境 {#shift-left}

```text
shift left
```

使用 pstack 时，也可以调用：

```text
/correct
```

- **适用场景**：发现自己已经不止一次提醒 Agent 同一个问题。
- **为什么有用**：改好眼前这一处，只能结束这一次的错误。左移是更早地发现问题，比如通过架构、类型或检查，让错误的写法从一开始就难以出现。
- **注意**：偶尔出现、代价又低的错误，口头纠正就够了。为每一种情况都加限制，会让后来合理的新需求也变得难以实现。

出处：[@poteto · 2026-12-20](https://x.com/poteto/status/2134680206749352047) · [@poteto · 2026-10-04](https://x.com/poteto/status/2106542593656111276)

### 追问证据与把握 {#empirical-confidence}

```text
be empirical
```

```text
prove empirically
```

需要对重要建议再追问一层时：

```text
do you have high conviction in your recommendations? would you be willing to risk your life for these decisions?
```

- **适用场景**：第一条和第二条可以加在任何需要判断的请求里；第三条适合在采纳一条影响较大的建议之前使用。
- **为什么有用**：前两句要求 Agent 用测量或实验支持说法。后一句让它重新审视自己的信心，有时会暴露出原先没提的不确定性。
- **注意**：Agent 自称有把握，并不能证明建议正确。仍然要看它拿出了什么证据；只是问一个简单事实时，也没必要每次都展开一轮实验。

出处：[@poteto · 2026-11-30](https://x.com/poteto/status/2127183911050690606) · [@poteto · 2026-12-31](https://x.com/poteto/status/2138460115108057535)

### 画出关键流程的状态变化 {#state-machines}

```text
use /create-formal-verification-skill to model these state machines, one skill per subsystem. and use /statechart to visualize my most important user flows
```

- **适用场景**：功能涉及多个会互相切换的状态，比如支付、登录、上传，或者重试与取消同时发生的流程。
- **为什么有用**：把状态和转换画出来，容易看出哪些路径漏了，哪些状态进得去却出不来。逐个读文件时，这类问题往往分散在不同地方。
- **注意**：这两个技能来自 pstack。证明只对所建立的模型有效，模型若漏掉真实行为，结论再严谨也覆盖不到；静态页面或简单的增删改查通常不值得这样做。

出处：[@poteto · 2026-11-09](https://x.com/poteto/status/2119521036660314339)

## 跳出默认解与意图对齐 {#exploration}

刚开始做一个东西时，有两个方向相反、却同样重要的需要：先看到更多不同的可能，再确认彼此理解的是同一个目标。

### 跳过常见做法，做几个一次性原型 {#divergent-prototypes}

```text
list the 10 most common ways people design [X] and ignore all of them. Build 5 rough throwaway prototypes as far from those defaults and from each other as possible, behind one switcher, so I can mine the weird ones and refine what works.
```

- **适用场景**：设计界面、架构或其他需要创意的东西，AI 给出的几个方案却只是同一思路的变体。使用前把 `[X]` 换成具体对象。
- **为什么有用**：先列出常见做法，再明确排除，并把多个原型放在一起切换比较，可以让差异更明显。粗糙也是有意的：原型的用途是提供可以继续发展的片段，而不是直接交付。
- **注意**：常见做法有时之所以常见，是因为用户熟悉它们。登录、表单和无障碍交互不要为了新奇而放弃已有习惯，原型也不要未经整理就带进生产环境。

出处：[@poteto · 2026-12-16](https://x.com/poteto/status/2132991639727849748)

### 给一个听起来有点离谱的目标 {#ambitious-goals}

```text
delete half the codebase without breaking anything
```

```text
turn every bug we've ever fixed into a property test
```

```text
find all implicit invariants, formally prove them or find counterexamples
```

- **适用场景**：想知道一个项目最多能简化到什么程度，或想重新审视长期积累的代码时，从中选一条。
- **为什么有用**：逐步提出小目标，得到的往往是局部修改。目标一下子放大，Agent 才会去考虑整个模块是否必要、整类错误是否有共同规律。
- **注意**：把它们当作探索方向，先要计划或实验结果。字面上执行「删掉一半」会让数字本身变成目标，可能牺牲项目真正需要的功能。

出处：[@poteto · 2026-11-29](https://x.com/poteto/status/2126754224843473374)

### 让分析和建议再往前走一步 {#bold-recommendations}

```text
Be thorough in your analysis and bold in your recommendations
```

- **适用场景**：模型的回答面面俱到，却始终不肯明确推荐一个方案。把它附在请求末尾即可。
- **为什么有用**：前半句要求把情况查全，后半句要求在此基础上表明取舍。两者放在一起，比单说「给我一个建议」更不容易只得到一份罗列选项的清单。
- **注意**：语气更果断，不等于依据更充分。涉及资金、安全或不可逆操作时，还是要单独确认风险，不宜让它直接据此执行。

出处：[@theo · 2026-11-07](https://x.com/theo/status/2118830837840183628)

### 动手前复述，自动化前逐题确认 {#align-intent}

```text
/in-your-own-words
```

没有安装 pstack 时，可以直接说：

```text
restate this in your own words
```

准备把一项重复工作交给 AI 自动完成时：

```text
Ask one question at a time, then walk me through a few examples so I can give you feedback before we automate this.
```

- **适用场景**：一次交代了很多零散想法，或者准备把依赖个人判断的工作变成自动流程时。
- **为什么有用**：「明白了」无法说明对方理解了什么。用自己的话复述，会暴露理解上的偏差；逐个问题和示例，则能问出你自己平时没意识到、却一直在使用的判断标准。
- **注意**：简单明确的小任务不必每次都复述。检查复述时要看具体的目标和限制，只换了几个同义词的回答，并不能保证双方已经一致。

出处：[@poteto · 2026-10-14](https://x.com/poteto/status/2110047236369547621) · [@poteto · 2026-11-01](https://x.com/poteto/status/2116576229319233596) · [@poteto · 2026-11-19](https://x.com/poteto/status/2123159537016533493)

## 自主运行边界、复盘与会审 {#autonomy}

把更长的任务交给 Agent 之后，需要提前说清它能做到哪一步、什么时候停下，以及谁来检查它的结果。

### 预先约定权限和停止条件 {#autonomy-limits}

```text
Merge the easy wins with no downside yourself. Anything that touches billing, auth, migrations or deleting data waits for me.
```

同帖结尾的停止条件：

```text
Stop when two rounds in a row find nothing worth shipping.
```

- **适用场景**：让 Agent 在无人持续盯着的情况下做多轮优化或清理。
- **为什么有用**：它同时回答了两个问题：哪些决定可以自己做，以及什么时候算做完。没有停止条件，Agent 容易在越来越小的收益上继续消耗时间。
- **注意**：一句提示词不能代替实际的权限设置。结合项目补充需要人工确认的范围，并加上时间或预算上限；连续两轮没找到新东西，也不代表任务一定达成了最初的目标。

出处：[@theo · 2026-12-25](https://x.com/theo/status/2136193763924226372)

### 每周复盘流程，快速了解近况 {#weekly-review}

每周回顾工作方式：

```text
audit all the things we did last week, look for holes in your process and things that we got stuck on
```

回到同时运行的多个项目时：

```text
/bro catch me up on everything since my last message, and if there are any action items for me give me enough context (exec summary) to make a call
```

- **适用场景**：第一句适合定期回顾，第二句适合离开一段时间后，需要迅速决定接下来做什么。
- **为什么有用**：一句回看过程，找出总让工作卡住的地方；另一句只从进展里挑出需要人决定的事。两次都不是要求再做一遍任务，而是帮助人把注意力放在更值得处理的问题上。
- **注意**：复盘的质量取决于 Agent 能读到哪些记录。`/bro` 依赖原作者使用的命令；做重要决定前，仍要回到对应的改动或讨论，确认摘要没有遗漏关键限制。

出处：[@theo · 2026-10-29](https://x.com/theo/status/2115764785291927797) · [@poteto · 2026-10-11](https://x.com/poteto/status/2109024196760305861)

### 引入多方审查，先定下判断标准 {#reviews-principles}

已配置多模型审查技能时：

```text
Consult council to make sure this is safe. Merge it once they're happy.
```

开始一个新项目时，原帖分别使用了下面三个技能：

```text
/design-principles
```

```text
/project-goals
```

```text
/empirical-research
```

- **适用场景**：合并前希望从不同角度检查一次改动，或者新项目希望 Agent 在后续工作中做出前后一致的判断。
- **为什么有用**：不同模型可以各自寻找问题。Theo 后来补充，会审是让模型按自己的方式审查，而指定角色则是让它专门检查某几件事。三个基础技能分别记录设计原则、衡量成功的方式和如何用实验研究新想法，为这种判断提供共同依据。
- **注意**：第一句会授予合并权限，只在确实希望它合并时使用。多个模型可能有相同的盲点，一致同意不等于安全；这些名称对应作者自己的技能，换一个环境需要先建立或安装相应技能。

出处：[@theo · 2026-10-23](https://x.com/theo/status/2113565349300015227) · [@theo · 2026-12-11](https://x.com/theo/status/2131150672427094062) · [@poteto · 2026-12-29](https://x.com/poteto/status/2137630422595231887)

再收进一条新提示词时，我会看它是否改变了 AI 做事的方式：是先测量、先复述，还是在动手删除之前先找反对意见。能说清这一点，换一个项目也还用得上。

<!-- English -->

The difference between getting an AI to finish a task and getting it to do the task well often comes down to telling it what good means. This collection starts with 18 groups of prompts and commands, organized by the situations in which you would use them. I will keep adding others worth keeping, wherever they come from.

The prompts preserve the authors' original English, either as complete prompts or as excerpts. Commands beginning with a slash require the corresponding skills. The notes on usage and limitations after each entry are my own interpretation of the original posts.

- **[Performance & Root Causes](#performance)** (2)<br>
  [Assume a tenfold improvement exists](#tenfold-performance) · [Work back from hardware limits](#root-causes)
- **[Subtraction: Pruning Code, Tests & Rules](#subtraction)** (5)<br>
  [Have a second agent defend the code](#adversarial-cleanup) · [Identify tests by the mistakes they caught](#prune-tests) · [Turn written rules into executable checks](#executable-rules) · [Review comments and temporary workarounds](#comment-workarounds) · [Count how often the same logic was reinvented](#reinvented-logic)
- **[Evidence, Shifting Left & Verification](#verification)** (4)<br>
  [Reproduce past failures before improving the agent](#history-evals) · [Change the environment behind repeated corrections](#shift-left) · [Ask for evidence and probe confidence](#empirical-confidence) · [Model and visualize important state changes](#state-machines)
- **[Breaking Defaults & Aligning Intent](#exploration)** (4)<br>
  [Skip common patterns and build throwaway prototypes](#divergent-prototypes) · [Set a goal that sounds a little unrealistic](#ambitious-goals) · [Push analysis and recommendations further](#bold-recommendations) · [Restate the goal before acting or automating](#align-intent)
- **[Autonomy, Audits & Reviews](#autonomy)** (3)<br>
  [Set permissions and stopping conditions in advance](#autonomy-limits) · [Review the process and catch up on recent work](#weekly-review) · [Bring in multiple reviewers and establish criteria](#reviews-principles)

## Performance & Root Causes {#performance}

When something works but feels slow, or fixing one symptom brings up another, start by asking the agent to find the underlying cause.

### Assume a tenfold improvement exists {#tenfold-performance}

```text
My friend looked at this app and said there's a 10x+ performance win hiding in the runtime. Find it.

Use lots of subagents to hunt everywhere it could be: startup, rendering, network, database, memory, background work. Measure what happens today before you propose anything. No number, no theory.
```

If it stops too early, follow up with:

```text
these are all impressive wins, but my friend said none of them are the one they found. Keep hunting.
```

- **When to use it:** When an application works but still feels slow after the obvious optimizations, and you have time for a deeper investigation.
- **Why it helps:** An ambitious target pushes the agent beyond small local tweaks, while measuring first keeps its ideas in check. Without measurements, even a convincing explanation is only a guess.
- **Keep in mind:** A tenfold gain is a premise for broadening the search, not a guarantee. Set a time or usage limit, and keep only changes that before-and-after measurements support.

Source: [@theo · 2026-12-25](https://x.com/theo/status/2136193758953976207)

### Work back from hardware limits {#root-causes}

```text
Do the hard, right thing. Reject workarounds, embrace the pain, and fix root causes. Caching, timeouts, limits, caps are a crutch until the code is fast.

Push to the limits of physics. On hot paths and scale, never accept the first working result. Compute hardware limits in bandwidth, cycles, cores, or frame time, iterate hard until near them, and keep only measured gains. Leave cold bugfixes simple.
```

- **When to use it:** When repeated attempts to fix a slow hot path rely on more caching or longer timeouts.
- **Why it helps:** Bandwidth, core count, and frame time give you a reference independent of the current implementation. Knowing how far you are from what the hardware can do helps you decide whether to keep working or stop.
- **Keep in mind:** During an outage, a temporary measure can still help restore service; return to the root cause afterward. Caches, timeouts, and limits have legitimate uses, and rarely executed code does not need this level of optimization.

Source: [@poteto · 2027-01-02](https://x.com/poteto/status/2139142978375463208)

## Subtraction: Pruning Code, Tests & Rules {#subtraction}

The faster code gets written, the more important it becomes to revisit what deserves to stay. These prompts gather evidence before deciding what to remove.

### Have a second agent defend the code {#adversarial-cleanup}

```text
Give every finding to a second agent whose job is to prove the code is needed. Imports aren't the only callers. Check config, entry points, build scripts, dynamic loading and anything other people install or fork.
```

```text
Don't change any code yet. Come back with the types of slop, where they are, how many lines can go, how risky each group is and any real bugs you found along the way.
```

- **When to use it:** When a repository has accumulated redundant wrappers, unnecessary comments, and apparently abandoned code, and you worry about deleting the wrong things.
- **Why it helps:** The agent proposing deletion and the agent defending the code have different goals. Configuration, build scripts, and external users can all depend on code without importing it directly.
- **Keep in mind:** Keep the first pass limited to a report. The reviewing agent may also be unaware of uses outside the repository, so someone familiar with the project should still check public interfaces and compatibility code.

Source: [@theo · 2026-12-25](https://x.com/theo/status/2136193762397438207)

### Identify tests by the mistakes they caught {#prune-tests}

```text
Find tests that actually caught mistakes or prevented regressions. Flag those as "good tests"
```

- **When to use it:** Before reducing a test suite that has become slow or flaky, when you need to identify what must be preserved.
- **Why it helps:** The original post first establishes a baseline for runtime and flakiness, then looks for useful tests in actual failures. This grounds the cleanup in history rather than relying only on test counts or coverage.
- **Keep in mind:** A test that has never failed is not necessarily useless. A test protecting payments or handling rare failures may catch a problem only once in years. Check whether the behavior it protects still matters before deleting it.

Source: [@theo · 2026-12-25](https://x.com/theo/status/2136193767246094538)

### Turn written rules into executable checks {#executable-rules}

```text
Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.
```

```text
Turn any recurring failure modes into tests or lints, not new prose.
```

- **When to use it:** When every agent mistake has led to another rule, until the instructions have grown long enough to contradict one another.
- **Why it helps:** Types and automated checks apply to every change without depending on the agent having read a particular paragraph. The original post also asks you to define the pruning criteria in advance, compare results with and without instructions, and have the outputs judged without revealing which instructions produced them.
- **Keep in mind:** Make the new automated checks work before deleting the corresponding prose. The reasons behind design decisions may not be expressible as checks, and seeing no difference in a few experiments does not mean a rule is useless for other tasks.

Source: [@poteto · 2026-12-04](https://x.com/poteto/status/2128595523787431957)

### Review comments and temporary workarounds {#comment-workarounds}

```text
/no-comments
```

```text
come back with a high level plan of which of these workarounds would be best solved by refactoring and which we can straight up delete
```

- **When to use it:** When the codebase is full of comments explaining temporary fixes, and new code keeps following those same fixes.
- **Why it helps:** Agents imitate existing code. Removing a comment while leaving the workaround intact can allow that workaround to spread. Reviewing the underlying code separates what needs refactoring from what can be deleted.
- **Keep in mind:** `/no-comments` is a skill from pstack and needs to be installed. Keep comments that explain browser quirks, licenses, or design decisions, and check whether removing documentation comments would affect generated docs.

Source: [@poteto · 2026-10-14](https://x.com/poteto/status/2110149626133438732)

### Count how often the same logic was reinvented {#reinvented-logic}

```text
How many times was the "babysitting" logic re-invented?
```

- **When to use it:** When a kind of work feels familiar but keeps starting from scratch. Replace the quoted subject with a task from your own project, and ask the agent to examine previous conversations and commits.
- **Why it helps:** Theo used this approach to examine previous work on watching pull requests, where agents had written more than 200 poor scripts. Repeated implementations are scattered across conversations, so looking only at the current repository can miss them.
- **Keep in mind:** Similar implementations are not always redundant; different situations may need different solutions. Limit the history being audited and keep credentials and private information out of the report. Treat estimates of tokens and cost as approximations.

Source: [@theo · 2026-10-07](https://x.com/theo/status/2107765823637168287)

## Evidence, Shifting Left & Verification {#verification}

When an AI gives an apparently complete answer, or the same mistakes keep recurring, turn the conversation toward facts you can verify.

### Reproduce past failures before improving the agent {#history-evals}

```text
Once you have stripped these use cases out and turned them into an eval, confirm that they still fail the way they did in my real-world usage. Once you have succeeded in this, I want to make them better. We should start iterating on those system prompts, on the skills, on the tools, in order to take a bad score in our own eval up to be as high as possible.
```

- **When to use it:** When turning past failures into an evaluation and preparing to change skills, tools, or system prompts based on it.
- **Why it helps:** Extracting a case from a real history inevitably loses some context. If the simplified case does not initially fail in the same way, a higher score later may not mean the original problem is solved.
- **Keep in mind:** Remove sensitive information from the evaluation data. Repeatedly tuning against the same cases can make the agent better only at those cases, so keep some real tasks aside for a separate check.

Source: [@theo · 2026-12-25](https://x.com/theo/status/2136193760891724100)

### Change the environment behind repeated corrections {#shift-left}

```text
shift left
```

With pstack, you can also use:

```text
/correct
```

- **When to use it:** When you notice that you have corrected the agent about the same thing more than once.
- **Why it helps:** Fixing the immediate error only ends that instance. Shifting left means catching the problem earlier, for example through architecture, types, or checks that make incorrect code difficult to write in the first place.
- **Keep in mind:** A rare, low-cost mistake may only need a quick correction. Adding a restriction for every case can make reasonable future changes harder too.

Source: [@poteto · 2026-12-20](https://x.com/poteto/status/2134680206749352047) · [@poteto · 2026-10-04](https://x.com/poteto/status/2106542593656111276)

### Ask for evidence and probe confidence {#empirical-confidence}

```text
be empirical
```

```text
prove empirically
```

To press further on an important recommendation:

```text
do you have high conviction in your recommendations? would you be willing to risk your life for these decisions?
```

- **When to use it:** Add either of the first two phrases to a request that involves a judgment. Use the third before acting on a recommendation with significant consequences.
- **Why it helps:** The first two ask the agent to support its claims with measurements or experiments. The third asks it to reconsider its confidence and may reveal uncertainty that it previously left unstated.
- **Keep in mind:** An agent's stated confidence does not prove that its recommendation is correct. Check the evidence itself. A question about a simple fact also does not always need a full experiment.

Source: [@poteto · 2026-11-30](https://x.com/poteto/status/2127183911050690606) · [@poteto · 2026-12-31](https://x.com/poteto/status/2138460115108057535)

### Model and visualize important state changes {#state-machines}

```text
use /create-formal-verification-skill to model these state machines, one skill per subsystem. and use /statechart to visualize my most important user flows
```

- **When to use it:** When a feature moves through several states, such as payments, sign-in, uploads, or flows where retries and cancellations can overlap.
- **Why it helps:** Laying out states and transitions makes it easier to spot missing paths and states that can be entered but not left. When reading file by file, these problems are often scattered across different places.
- **Keep in mind:** Both skills come from pstack. A proof applies only to the model being checked; if the model omits real behavior, even a rigorous result will miss it. Static pages and simple create, read, update, and delete features rarely justify this effort.

Source: [@poteto · 2026-11-09](https://x.com/poteto/status/2119521036660314339)

## Breaking Defaults & Aligning Intent {#exploration}

At the beginning of a project, two different needs matter equally: seeing a wider range of possibilities, and making sure you and the agent understand the goal in the same way.

### Skip common patterns and build throwaway prototypes {#divergent-prototypes}

```text
list the 10 most common ways people design [X] and ignore all of them. Build 5 rough throwaway prototypes as far from those defaults and from each other as possible, behind one switcher, so I can mine the weird ones and refine what works.
```

- **When to use it:** When designing an interface, an architecture, or anything else that calls for new ideas, and the AI's suggestions are variations on one approach. Replace `[X]` with the thing you are designing.
- **Why it helps:** Naming the common approaches and then excluding them, while putting several prototypes behind one switcher, makes the differences easier to see. The roughness is intentional: each prototype is a source of ideas to develop, not a finished deliverable.
- **Keep in mind:** Some approaches are common because users already understand them. Do not abandon familiar patterns in sign-in, forms, or accessible interactions just for novelty, and do not bring prototypes into production without reworking them.

Source: [@poteto · 2026-12-16](https://x.com/poteto/status/2132991639727849748)

### Set a goal that sounds a little unrealistic {#ambitious-goals}

```text
delete half the codebase without breaking anything
```

```text
turn every bug we've ever fixed into a property test
```

```text
find all implicit invariants, formally prove them or find counterexamples
```

- **When to use it:** Choose one when you want to see how far a project could be simplified, or to reexamine code that has accumulated over time.
- **Why it helps:** A series of small goals tends to produce local changes. Making the goal much larger encourages the agent to consider whether an entire module is necessary or whether a whole class of errors shares a pattern.
- **Keep in mind:** Treat these as directions for exploration and ask for a plan or an experiment first. Taking a target such as deleting half the code literally turns the number into the goal and can sacrifice functionality the project needs.

Source: [@poteto · 2026-11-29](https://x.com/poteto/status/2126754224843473374)

### Push analysis and recommendations further {#bold-recommendations}

```text
Be thorough in your analysis and bold in your recommendations
```

- **When to use it:** When a model's answer covers every side but avoids recommending a clear course of action. Append it to the end of your request.
- **Why it helps:** The first half asks for a complete investigation; the second asks for a choice based on that investigation. Together, they help move the answer beyond a list of possible options.
- **Keep in mind:** A more decisive tone does not mean stronger evidence. For anything involving money, security, or irreversible actions, check the risks separately rather than letting the agent act on this alone.

Source: [@theo · 2026-11-07](https://x.com/theo/status/2118830837840183628)

### Restate the goal before acting or automating {#align-intent}

```text
/in-your-own-words
```

Without pstack installed, simply say:

```text
restate this in your own words
```

Before automating a recurring task:

```text
Ask one question at a time, then walk me through a few examples so I can give you feedback before we automate this.
```

- **When to use it:** When you have shared a lot of loosely organized thoughts, or want to automate work that depends on your personal judgment.
- **Why it helps:** Saying "understood" does not reveal what was understood. A restatement exposes differences in interpretation, while individual questions and examples bring out judgment criteria you use without consciously noticing them.
- **Keep in mind:** Skip restatement for small, unambiguous tasks. Check the restatement against your specific goals and constraints; an answer that merely swaps in synonyms does not guarantee agreement.

Source: [@poteto · 2026-10-14](https://x.com/poteto/status/2110047236369547621) · [@poteto · 2026-11-01](https://x.com/poteto/status/2116576229319233596) · [@poteto · 2026-11-19](https://x.com/poteto/status/2123159537016533493)

## Autonomy, Audits & Reviews {#autonomy}

When giving an agent longer tasks, decide in advance how far it may go, when it should stop, and who will check its work.

### Set permissions and stopping conditions in advance {#autonomy-limits}

```text
Merge the easy wins with no downside yourself. Anything that touches billing, auth, migrations or deleting data waits for me.
```

The stopping condition at the end of the same post:

```text
Stop when two rounds in a row find nothing worth shipping.
```

- **When to use it:** When an agent will run multiple rounds of optimization or cleanup without continuous supervision.
- **Why it helps:** This answers two questions at once: which decisions the agent can make itself, and when the work is finished. Without a stopping condition, an agent can keep spending time on diminishing returns.
- **Keep in mind:** A prompt does not replace actual permission settings. Adapt the list of actions requiring approval to your project and add a time or budget limit. Two rounds without new findings do not necessarily mean the original goal was achieved.

Source: [@theo · 2026-12-25](https://x.com/theo/status/2136193763924226372)

### Review the process and catch up on recent work {#weekly-review}

For a weekly review of how the work went:

```text
audit all the things we did last week, look for holes in your process and things that we got stuck on
```

When returning to several projects running in parallel:

```text
/bro catch me up on everything since my last message, and if there are any action items for me give me enough context (exec summary) to make a call
```

- **When to use it:** The first is suited to regular reviews. The second helps when returning after a break and needing to decide quickly what to do next.
- **Why it helps:** One looks back at the process to find recurring obstacles. The other extracts the decisions that need a person from the overall progress. Neither asks for the work to be done again; both help focus attention on what deserves attention.
- **Keep in mind:** A review is only as good as the records the agent can read. `/bro` depends on the command used by the original author. Before making an important decision, return to the relevant changes or discussion to check that the summary has not omitted a key constraint.

Source: [@theo · 2026-10-29](https://x.com/theo/status/2115764785291927797) · [@poteto · 2026-10-11](https://x.com/poteto/status/2109024196760305861)

### Bring in multiple reviewers and establish criteria {#reviews-principles}

When a multi-model review skill is configured:

```text
Consult council to make sure this is safe. Merge it once they're happy.
```

When starting a new project, the original post uses the following three skills separately:

```text
/design-principles
```

```text
/project-goals
```

```text
/empirical-research
```

- **When to use it:** When you want a change examined from several perspectives before merging, or want an agent to make consistent decisions throughout a new project.
- **Why it helps:** Different models can look for problems independently. Theo later clarified that a council lets models review in their own way, whereas assigning a role directs a model to check specific things. The three skills record design principles, measures of success, and how to investigate new ideas empirically, giving those decisions a shared basis.
- **Keep in mind:** The first prompt grants permission to merge, so use it only when you actually want that to happen. Several models can share the same blind spots, and agreement does not guarantee safety. These names refer to the authors' own skills; in another environment, create or install the corresponding skills first.

Source: [@theo · 2026-10-23](https://x.com/theo/status/2113565349300015227) · [@theo · 2026-12-11](https://x.com/theo/status/2131150672427094062) · [@poteto · 2026-12-29](https://x.com/poteto/status/2137630422595231887)

When deciding whether to add another prompt, I will look at whether it changes how the AI approaches the work: measuring first, restating the goal, or seeking objections before deleting anything. If that change is clear, the same idea should remain useful in another project.
