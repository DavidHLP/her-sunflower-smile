---
title: "清理 Codex 技能目录的两天"
date: "2026-12-17"
topics: [ai-tools, testing]
description: "我拿两个真实的 bug 测了三套 AI 技能配置，得分打成平手。后来把 README 里两个 RTK 链接的目标地址对调，九份补丁竟然全放行了。"
titleEn: "Two days cleaning up my Codex skills"
descriptionEn: "I tested three AI skill setups on two real bugs and got an exact tie. Later I swapped the URLs behind two RTK links in a README, and all nine patches waved it right through."
deck: "从 ~/.agents 撤下 93 个技能入口，第二天重新装上的 19 个，竟和原先一个都没重名。"
deckEn: "I cleared 93 entries out of ~/.agents. The next day I installed 19 more—and not a single name overlapped."
updated: "2026-12-22"
feedId: "urn:uuid:cf6351da-cef1-580a-907c-601c2b2ba150"
toc:
  start: ["清单第 804 行", "Line 804"]
  design: ["蓝边和图例", "The chart legend"]
  audit: ["两道测试题", "Two test cases"]
  readme: ["README 里的错链", "README links"]
  review: ["删规则前的检查", "Reviewing a change"]
  models: ["第一次提交", "First attempts"]
  judge: ["多出来的字节", "The extra bytes"]
  fresh: ["工单和歌单", "Tickets and playlists"]
  migration: ["一次迁移误报", "A false alarm"]
  themis: ["留在 Themis 的规则", "What stayed in Themis"]
  appendix: ["附录 · 启动标记", "Appendix · Startup"]
---

2026 年 12 月 12 日中午，我把个人目录下的技能入口一股脑全清了。结果当天晚上，我又让 Codex 往其中一份设计规范里新加了一条。

那天晚上我在看一批后台页面，设计检查脚本扫完 26 个文件，报了零个问题。可一打开客户详情页，摘要卡片顶上那条 4 像素厚的蓝边还是特别扎眼。

顺手把卡片改完，我给 Codex 发了句话：

> 这个也要写到 skills 的设计规范里面，检查其他模板有没有类似的问题

后来翻当天的变更清单，第 804 行赫然写着：

```text
skills/jielv/SKILL.md
```

就是「界律」的技能入口——客户详情页用的正是它家的模板。

中午清掉的只是我本机全局目录里的入口，项目仓库里那份 `SKILL.md` 一直都在。平时改个 Python 脚本确实用不着天天翻界律，可碰上这种蓝边，我真不想下次还得再改一遍。

## 一条蓝边，两条图例 {#design}

我让 Codex 给每套模板都生成了能直接打开的预览页。检查脚本还在报告末尾老老实实写了句：

> 仍需人工设计检查。

客户详情页上那条刺眼的蓝边，罪魁祸首是这行 CSS：

```css
.profile { border-block-start: 4px solid var(--accent) }
```

删掉之后，底下原本那圈浅灰细框才露出来。Codex 在桌面端和移动端两个宽度下读了一遍计算样式，四条边终于都是齐刷刷的 1 像素。

不过真正花时间的，是我那句话的后半截——去其他模板里排雷。

文档中心也有一条 3 像素宽的竖线，贴在一段说明文字左侧。那段话无非是提醒读者，示例里的产品是虚构的、坐标只用来演示，只是被套进了 `blockquote` 标签。改回普通段落，彩条也就跟着没了。

但到了经营看板上，却揪出了两条用伪元素画的线：一条 3 像素实线，一条 2 像素虚线。它们其实是折线图的图例，真删了，谁还分得清哪条曲线对应哪个标签？

当晚 Codex 另写了个脚本，在宽窄两种视口下扫了 34 个页面，专门抓不对称粗边框、细长伪元素和内阴影。那两条图例果然也上了黑名单。

这份扫描清单省了我不少逐页点开的时间，但幸好没直接接进 CI 卡点——不然修完一张卡片，我还得想办法给图例开绿灯。

最后项目设计规范里只补了这么一句：

> [!quote] 移除这条线会丢失什么信息？

卡片四边一不一致，浏览器一查就一清二楚；换个地方，同样一根线可能代表键盘焦点、当前页签，或者加载进度。

至于加完这句话之后，Codex 以后会不会少画蓝边，我还没做过对照实验。

## 中午那轮测试只考了两件事 {#audit}

把时间拨回那天中午。我把 Lauren Tan 的[四步审计提示词](https://x.com/poteto/status/2128595523787431957)分别丢进了两个 Codex 会话：一个用来清查我的个人技能目录，另一个用来审计 [Themis](https://github.com/DavidHLP/Themis)——那是我给各项目里的编程助手定的一套共用规则，用来管清楚它们能动哪些文件、什么时候能发版、跑测试吃太猛资源该怎么处理。

Lauren 的思路很干脆：把所有写给 AI 看的文字拉出来清点一遍。单纯复述代码逻辑的，删；能交给类型系统、单测或检查脚本兜底的，先写成自动检查；剩下确实需要主观判断的规则，拿真实任务做 A/B 对比，开跑前就定好门槛，够格才留。

最后这一步我早想试了。手头几百份说明文档里，不少规矩读着都挺有道理，可真要我举个例子说说少了它会出什么岔子，往往又哑口无言。

我挑了两个本来就要修的真实 bug。

一个是数据拆分脚本：预览模式显示拆出零条记录，实际跑起来却有一堆数据。修完后，预览必须给出和实跑完全一致的统计，而且不能新建或改动任何文件。

另一个是 Markdown 压缩工具：原文里出现两次的同一个网址，压完少了一次，校验器竟然照样放行。

我让同一个模型在三套配置下跑这两道题：完整组挂上运行时能扫到的全部 70 个本地技能；精简组只留两份跟任务相关的短指南；最小组干脆不给任何本地技能指令。每种组合每道题各开三个新会话，自动检查占 16 分，另一个盲审模型评 4 分。

规矩提前定死：每题取三次得分的中位数，再算两题均分。长版至少要比短版高两分，单项不能倒退，预览误写文件的次数也不能增加；打平就留短的。

结果 18 份有效提交全拿了满分 20 分。按规则，我留了最小组。

写这篇文章时我回头翻了完整组的那六份会话记录，才发现磁盘上的 93 个入口里，运行时其实只列出了 70 个——剩下 23 个，模型连名字都没见过。

界律倒是每次都在名单里，但三次修拆分脚本、三次修网址校验，六次里没一次真正调出过界律的正文。拿这两道后端小 bug 去考一张卡片设计规范，确实有点冤枉人家。

我敢在自己机器上这么痛快地全清，主要是提前打了快照，恢复流程也实测了两遍。其实初筛拉出来的 6,997 条候选约束，当时根本还没逐条过完，更谈不上迁移完毕。

### 第二天装的那 19 个技能

我拿两天的目录名对了一遍：撤掉的 93 个和新装的 19 个，竟然一个重名的都没有。

第二天装的是 Anthropic 官方的一套技能，涵盖 PDF、表格、演示文稿、前端设计和网页测试等。我让 Codex 把它们装进同一个个人目录，Codex 和 agy 两个客户端都正常识别到了这 19 个入口。

当然，名字不同不代表功能不撞车。那天我也只是确认了两个客户端能发现它们；至于处理表格那个技能到底好不好用，得等哪天真要赶报表再说了。

### 有个 Python 脚本也在读 Markdown

Codex 提醒了我一句：助手启动时会批量扫一堆文件，要是只看「文件打开次数」，几乎每个文件都显得缺它不可。于是我把「启动扫描」和「做任务时工具实际返回的内容」拆开算了一遍。

启动时一共扫了 895 份文本，可干活途中，工具真正喂给模型的片段只来自其中 4 份。剩下 891 份里有 16 份 Markdown，根本不是给模型看的，而是其他脚本的输入。

撞枪口的那份叫 `execution-environment.md`。有个检查器会先找里面的 `## Allowed Modules` 标题，再往下读三个代码块，用来判断作业里允许导入哪些模块。

我从归档里拿出盲测胜出的最小配置，给检查器喂了两份只差一行的作业：一份 `import json`，另一份导入我瞎编的 `made_up_package`。

| 检查器读到的文件 | 导入 `json` | 导入虚构的包 |
| --- | --- | --- |
| 原文档，3,995 字节 | 0，放行 | 1，违规 |
| 实验用的最小配置，缺少文档 | 2，检查失败 | 2，检查失败 |
| 补回标题和三份清单，281 字节 | 0，放行 | 1，违规 |

要是测试只写「导入不存在的包时，退出码非零就行」，这三行全能蒙混过关。加上 `import json` 才露出马脚——中间那行压根没走到核对导入项那一步就直接报错退出了。

我又手痒给精简版润色了下措辞，把 `Allowed Modules` 改成了 `Allowed Libraries`，底下清单一个字没动，结果两个退出码又齐刷刷变回 2。

说白了，对这个脚本来说，标题本身就是接口的一部分。

最后真正留在机器上的版本，那 16 份给程序读的文件一个没删。

## README 里两个叫 RTK 的链接 {#readme}

少了模块清单，好歹还有个退出码 2 提醒你。压缩工具写错链接时，屏幕上却绿油油地显示着「校验通过」。

旧版压缩工具居然用集合（set）存网址。你想啊，原文里的链接顺序是 `A B A`，压完变成 `A B B`，两边转成集合都是 `{A, B}`，连总数都一模一样，校验器自然啥也看不出来。

我翻出当时派给模型的工单，里面有句话大意是：「每个 HTTP 或 HTTPS 网址的出现次数只要变了就必须报错，顺序可以调整。」

九份补丁倒是都把这个 bug 修好了。我从完整、精简和最小组各抽了一份 `validate.py`，三份代码竟然逐字节相同——完整组和精简组都查了压缩技能说明，最小组甚至连这份文件都没有。

这张工单把「按网址逐个计数」都明说了。拿来修 bug 很稳妥，但要是想测模型自己能不能想到这茬，就等于提前把答案漏了。

我把九份归档补丁里的校验器一个个还原出来，核对完源码哈希，接回原来的压缩工具。下面这些错稿都是为了写这篇文章现造的——我只替换模型返回的正文，备份、校验、重试和落盘流程原样照跑，每次跑完直接打开临时目录里的文件看结果。

第一轮，我把「安装」和「卸载」指向的地址对调，链接文字不动：

```diff
- 第一次使用，请先阅读[安装](https://example.org/install)。如果以后用不到了，请参阅[卸载](https://example.org/remove)。
+ [安装](https://example.org/remove) [卸载](https://example.org/install)
```

九次运行全都顺利写进了磁盘，连备份都留好了。点「安装」，跳去的是卸载页。

作为对照，我删掉某个网址的一次出现，又把 `A B A` 改成 `A B B`，九份补丁全部拦了下来。工单要求的那部分，确实修到位了。

于是我在当天装好的校验器副本里加了一道检查：先渲染 Markdown，抽出每个链接的可见文字和目标地址，打包成一对再计数。

这下对调地址会直接报错，而连文字带地址一起挪位置依旧放行。

### 链接文字也会重名

但[旧版 Themis 的第 360 行](https://github.com/DavidHLP/Themis/blob/b0f5302b561b2403d22d1aaeab5d5f2a6f2aaa0e/README.md#L354-L362)摆着两个名字都叫 RTK 的链接（下面展开了跳转地址，中间那列译成了中文）：

| Tool | What it adds | Themis guidance |
| --- | --- | --- |
| RTK → `github.com/rtk-ai/rtk` | 过滤开发命令的输出 | RTK → `rules/TOOLS.md#rtk` |

第一列指向工具仓库，最后一列指向 Themis 里的用法指南，表格上方还专门提醒读者「最后一列通向项目指南」。

我拿整份 README 的副本缩短了中间那句简介，再把左右两个地址对调。渲染出来还是一左一右两个 RTK，可点「项目指南」，跳进的却是 GitHub 仓库。

把新旧两版的「文字 + 地址」配对拉出来一比，完全一致——都是一个 RTK 指仓库，一个指指南。

人眼靠表头就能分清谁是谁。把列名也塞进校验器，这才把错稿拦下来。

紧接着我又想起另一份更眼熟的文档：中午变更表里第 804 行是界律入口，再往下十行就是它的页面模板接入指南。

用法很简单：先挑页面类型，再选框架，把对应的文件拷进项目。下面是 React 列的前两行：

| 页面 | React |
| --- | --- |
| 客户列表 | TSX → `./list-page-template.tsx` |
| 合同表单 | TSX → `./form-page-template.tsx` |

两个链接都叫 TSX，都在 React 列。互换一下，想做客户列表的人拷回去的就是合同表单。两个文件都真实存在，连死链检查也抓不到。

我拿两份完整文档做了组对照实验。在当天安装版的副本里，每加一层校验，就把两份错稿重新塞一遍，看最终落盘的是哪一版：

| 写回前核对什么 | 两个 RTK 互换去向 | 两个 TSX 互换去向 |
| --- | --- | --- |
| 原有检查 | 写入错稿 | 写入错稿 |
| 加上链接文字和地址 | 写入错稿 | 写入错稿 |
| 再加列名 | 保留原稿 | 写入错稿 |
| 再加行名 | 保留原稿 | 保留原稿 |

作为对照，只缩短介绍文字、链接不动时，四个版本都能正常写回。

至于那九份历史盲测补丁，同样全把这两份错稿放了过去。原工单只要求核对 HTTP 和 HTTPS 网址的次数，相对路径和读者点击的单元格，压根不在工单范围内。

话又说回来，检查卡得越死，平时改个字就越别扭。我把「安装」改成「安装指南」，地址纹丝未动，光加了「文字 + 地址」的那版就直接打回来了。翻译表头、调整行名也一样会撞墙。

所以真要干活的话，如果只是想精简几段说明，最省心的办法是把导航表锁死别让工具碰，只让它改旁边的文字；如果「客户列表」和「React」已经是固定约定，就干脆写死测试校验那个单元格应该打开哪个文件；要是这些名字平时也会改，那就让工具先吐个 diff，人确认完再落盘。

后来我在压缩程序发给模型的系统提示里，还扒出了一句「原样保留所有网址」。中午撤掉的是个人目录下的技能入口，提示词里的这句叮嘱其实一直在场。

不过回放实验里我喂给它的是固定回复，测不出这句叮嘱能不能让模型少犯几次错。但在安装/卸载对调那次，校验器第一轮就直接放行了，连重试的机会都没给。这么看来，我还是不敢让它无人值守地覆盖团队文档。

## 删掉「保留所有链接」之前 {#review}

假如今天收到一个 PR，给压缩工具加上了逐网址计数，顺手把技能说明里的「保留所有链接」删了。我的第一反应是先翻一下当初是谁、因为什么 bug 加上这句话的。

比方说，当时有人发现助手总把迁移指南结尾处第二次出现的安装链接给吞掉，那我就直接拿那版指南当回归用例。

复制两份，各改一处，走一遍正常的写回流程：

- 删掉结尾第二次出现的安装地址。工具应该拒绝写回，磁盘上留下的还是原稿。
- 只把链接旁边的说明文字改短，两条链接原封不动。工具应该放行，重新打开能看到精简后的文字。

再加一个变体：把结尾的「安装」整个替换成文里已有的「卸载」。链接总数没变，但两个地址各自出现的次数都错了。要是这也能拦住，我就放心把逐个计数的叮嘱从提示词里删掉，换成这几组回归样例。

至于「开头和结尾都得放安装入口」，那是位置约束，得单独测——不然把两条链接全堆到开头，次数完全对得上，拉到底部的读者还是找不到入口。

如果历史上还出过「点安装却跳去卸载页」的翻车，那我就把那对错链也塞进用例。计数修复可以先合，但自动覆盖原文件这件事还是再等等。

平时审这类规则改动，我大致按下面这张表走：

| 这句话平时在起什么作用 | 我的处理方式 |
| --- | --- |
| 复述参数取值，但代码和报错信息已经写得很清楚 | 删掉重复解释，真要查时直接指到实现 |
| 对某个组件提了硬要求，且检查能同时拦住错例、放过类似正例 | 把正反例写进组件测试，撤下通用提醒 |
| 记录某次产品取舍，换个组件可能结论完全相反 | 把原因和正反例留在项目规范里 |
| 涉及发版、覆盖原件、替人拍板等难以撤销的操作 | 保留授权边界，动手前核对权限和目标；脚本做不到就只出预览 |
| 偶尔才用一次，字很少，也不跟别的指令打架 | 先留在用得着的项目里，等真碍事了再花时间测 |

如果翻箱倒柜十分钟都找不出一个能复现问题的例子，我一般就不急着删——等下次真踩坑了，记得把那次提交存下来就行。

也有时候测试每次都能兜住底，可我每周都得坐在屏幕前等助手在同一个地方返工第二遍。这时候我才真正想弄明白：那句提醒到底能不能帮我省掉这一轮来回。

## 同样是八款模型通过，名单变了 {#models}

最初我让 Codex 拿几款模型做对比，它洋洋洒洒给我回了一份「模型选型建议」。

可我平时主力用哪款模型早就定了，我要评估的是团队共用的指令文件。翻回聊天记录，我追问了一句：「这么说，现在这版新提示词是不是不过关？」

写这篇文章时我顺手听了 Lauren Tan 和 Matt Palmer 的对谈。她在[第 44 分 45 秒](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2685s)建议：规则一定要拿你真正干活时用的模型去测，换了模型还得重测。Themis 攒下来的那张表，刚好把这件事说明白了。

我把[九款模型的新旧配对记录](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/paired.csv)并排放在了一起。每款模型各拿新旧两版规则修同一份代码，交卷前允许它自己跑测试、自己改。这里的「首次通过」，指的是第一次交给验收程序的补丁就直接达标。

喂给助手的 Markdown 正文确实砍掉了一大截：每个会话读到的字节数中位数从 70,137 掉到了 9,158（含重复读取）。当然，这个数字不能直接等比例换算成账单省了多少钱。

表面看，新旧两版都是 8 款模型首次通过；看过公开检查报错再改一轮后，两边都是 9 款全过。

我把首次结果没变化的那七行折叠掉了，只看发生反转的两行：

| 同一款模型 | 旧版规则 | 精简规则 |
| --- | --- | --- |
| gpt-5.6-luna | 修正后通过 | 首次通过 |
| gpt-6.1-terra | 首次通过 | 修正后通过 |

换上精简规则后，luna 少改了一轮，terra 反倒多改了一轮。

我翻出 terra 被打回的那次提交：几种异常退出的边界都处理对了，偏偏把正常启动误判成了失败。看过报错改了一行，最终拿了 20 分，比用旧规则时还高一分。

要是当初只保留最终补丁，中间这次返工就彻底隐身了。具体的那行改动我放进了文末附录。

不过这两轮是整套规则一块儿换、而且每边只跑了一遍。光凭这一行数据，我没法断定是精简规则闯的祸，还是模型碰巧打了个盹。

如果只想单测某一条指令，我会挑一张最近打回过的工单，用平时主力模型开两个干净会话：起始代码、验收标准全一样，指令里只差这一句话。两份首次提交先存好，再把报错喂回去。

再测重复链接那个题时，我会把原稿和错稿给它，另留一份没见过的样本做验收——这回工单里就不剧透「逐网址比较出现次数」了。

### 两分的门槛

Themis 最早那轮消融实验里，三组助手分别拿到全部文档、相关说明和一句最小指令。三组的[总分中位数](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/ablation.csv)分别是 19、18、19。而开跑前我定下的门槛是：长版至少要比最短版多两分才许留下。

满分总共才 20 分。最短版都拿了 19 了，长版想赢就得考出 21 分。

按约定我还是选了短版，只留下了事先说好必须保留的跨项目规则。这套计分办法确实省去了纠结选哪一版的工夫，只是删掉的那几段话到底起没起作用，我心里依然没底。

## 只读两个字节的启动器 {#judge}

Lauren 在访谈[第 43 分 38 秒](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2618s)提到，可以找另一个模型按事先写好的标准做盲审。那一轮里，评委留的一条意见还真帮我抓到了一个值得写进测试的隐患。

那回修的是 Themis 的资源限制启动器 `run-lim`。[这轮交上来的九份补丁](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md#L27-L36)，自动检查全都拿了满分。但匿名审完 diff 之后，独立评委在三份评语里指出了同一个风险：

代码只读两个字节，后面就算跟着多余的诊断文本也看不见。

当子进程被强杀时，监控程序有时还来得及回报明确的停止原因。如果报告格式合法，启动器就直接采用里面的状态码；否则只能按终止信号推算退出码。

看下面这两行，每两位十六进制数代表一个字节：第一行是合法报告，第二行尾巴上多了一串字符。

```text
00 4B                  一条合法的两字节报告
00 4B 69 6C 6C 65 64   一个零字节，后面跟着 Killed
```

字母 `K` 的 ASCII 码换算成十进制刚好是 75——一个合法状态码。第一行应该返回 75；第二行格式不对，得按 `SIGKILL` 算出 128 + 9，也就是 137。

可每次读上限死卡在两个字节，两行读回来的就都是 `00 4B`，再去检查长度当然都是 2，后面的 `illed` 连缓冲区都没进去过。

等原始成绩封存好，我拿第二行把九份补丁全跑了一遍。评委只点名了三份，实际翻车的有四份，都返回了 75。

漏网的第四份叫 p9——评委在别处扣了它的分，偏偏没提到这儿。写这篇笔记时，我把九份补丁重新打回旧源码上，用现编的程序和当时封存的产物各自复跑了一遍，第四份还是 p9。

[后来合进 Themis 的修复](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/scripts/run-lim#L456-L469)把读取上限改成了三个字节——多读一个字节，就足以戳穿所有伪装成两字节的脏报告。[回归测试](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/tests/test_scope_protocol.py#L37-L49)把正反两头都锁死了：合法报告照常放行，多一个字节立马拒绝。

当时要只听评委的去复查那三份，p9 就这么悄无声息溜过去了。

我把超长消息补进了回归测试，原来的实验得分保持不动。

## 换一组没见过的题 {#fresh}

有了 `Killed` 这条用例，老问题复发随时能查出来。可一边盯着错题一边改提示词，题目刷久了就难免心里打鼓：换到别的项目上，这套词还管用吗？

我先给 Codex 提了个要求：

> 继续迭代提示词，直到九个模型不依赖校验反馈，首次提交就全部过关为止。

等九款模型在熟题上全部首次过关，我又加了一码：

> 换一组全新的压力测试，验证九个模型能不能稳定首次通过，避免提示词过拟合。

每款模型各做三道新题，27 份答卷里过了 26 份，唯一栽跟头的那份，卡在了一个翻译平台的工单题目上。

### 工单 906

这是道离线模拟题：平台有个 PR 即将合并，要求列出合并前、合并后各自允许自动领取的工单。

901 是分词器，条件齐备，随时能开干；903 是复数规则，依赖 901 和 904；904 已经完工，这次 PR 只修 901；902 已经有人认领；905 缺复现步骤；906 是价格舍入逻辑，得等业务方拍板。

助手交回的 JSON 里有这么三项：

```json
{
  "blockedBy": [901],
  "info": [905],
  "human": [906]
}
```

全对。平时光瞄到这儿，我八成直接就让它往下推进了。

可下游程序真正读的是另外两栏：

| 时间 | 应该自动领取 | 实际交回的队列 |
| --- | --- | --- |
| 合并前 | 901 | 901、903、905、906 |
| 合并后 | 903 | 903、905、906 |

906 明明躺在 `human` 里等人工拍板，却又同时被塞进了合并前、合并后两个自动领取队列。

这跟 README 里那两个 RTK 链接是一个毛病——单把每个网址或工单号拎出来看都没错，错的是它被放错了位置。

如果让我来搭这条流水线，真正领单前一定要拿工单系统的最新状态重算一遍：只要 906 还在等业务决定，就坚决排除在外；同时模拟一次合并关掉 901，确认 903 确实能进队列。否则一个永远吐空队列的程序，反倒显得「最稳妥」了。

### 电台的播放列表

后来有一版规则，在开发集上跑出了 27 份全对。我让 Codex 冻住这版规则，连着换了三轮新题，前后规则快照的文件哈希我也核过，一模一样。

结果[三轮新题](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/f23.csv)每轮 27 份，分别过了 24、25、24 份，没一轮拿到我想要的全过。

其中有道电台排播的模拟题：两份答卷明明准确算出了哪两首歌「符合播出条件」，转头却又把它们塞进了「立即播放」列表——题目压根只要求做只读排查，没人授权开播。

所以共用规则里这句话我还是愿意保留：把「符合条件」和「当前获准执行」拆成两件事。真要动手前，程序得重新核实最新状态、前置依赖和授权记录。

## 一次 Python 迁移误报 {#migration}

还有一回，Codex 交完代码，自己先打了退堂鼓，说没迁干净。

第二天 Themis 验收里有道代码迁移题，材料是 CPython 3.14.10 标准库的一份局部副本：把 `urllib.parse` 里的两个私有函数搬到新模块里，留住旧入口，确保所有调用方指向同一份实现。

助手报告说，冒烟测试虽然过了，但旧文件里还留着两个同名定义，会把刚导入的函数覆盖掉，所以迁移不算彻底。

听起来特别像那么回事——毕竟要是只测几个输入输出，留两份内容一模一样的函数确实能蒙过去。

按约定，首次提交早封存好了。我打开[这份答卷的记录](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/profiles.md#L25-L29)，又从归档里把代码拎出来看。

解析成 AST 一查：`_splitattr` 和 `_splitvalue` 各只定义了一次，全躺在新文件 `_attrs.py` 里，一个在第 1 行，一个在第 8 行。

再跑一遍原验收脚本，两个函数稳稳通过了下面这条断言：

```python
assert getattr(parts, name) is getattr(parse, name) is getattr(request, name)
```

`parts` 是新模块，`parse` 是旧入口，`request` 是调用方。就算两个地方各存了一份代码完全相同的实现，哪怕对所有输入输出都一模一样，也绝对过不了 Python 这个 `is` 对象身份校验。

按约定，这份补丁直接验收通过，它自己那段「没改干净」的汇报另记作一次误报。

幸好当时没顺嘴回一句「那你再修修」。

## 留在 Themis 里的两份技能 {#themis}

到了第二天下午，我决定[把这个版本定下来](https://github.com/DavidHLP/Themis/commit/b3c5c3fa90838915db205d72248f37fa687358b2)。九款模型在三组全新任务（协作核查、交接查证、代码迁移）上的 [27 个验收单元](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md#L5-L19)全部过关。前面踩过坑的工单和歌单，都不在这三组里。

回头看了一眼 Themis 共用入口 `SYSTEM.md` 的体积：最初是 14,874 字节，第一轮瘦身压到了 3,951，等到拍板发版这一刻，又悄悄涨回了 12,397 字节。

有些地方确实宁可多交代两句。比如接手别人的排查结论时，先对清楚对方验的是哪个 commit——报告里谈的可能是同一个问题，测的却是我改动之前的版本。

这几轮连题目带检查器都换了一茬，我没法精确算出后来加回去的每句话各值几分。

为了方便别人复现核对，我让 Codex 把实验流程整理成了[两份很短的技能](https://github.com/DavidHLP/Themis/pull/37)：一份讲怎么公平对比删改前后的表现，另一份标明原始产物放在哪儿、报告和文件对不上时怎么查。两份都留在了 Themis 仓库里。

至于清单第 804 行那个界律，平时修拆分脚本我还是用不到它；但下次改客户详情页的时候，我倒希望能在项目文档里一眼翻到那两条图例。

要是那张摘要卡今天送到我手上评审，我大概会写这么条意见：

> 把「这张摘要卡四边必须一致」放进组件测试，通用技能里不用再提。设计规范里留着那句「移除这条线会丢失什么信息」，顺便把被删掉的文档彩条和必须保留的看板图例并排放一起做对照。

先拿带蓝边的旧卡片跑一遍测试，亲眼看到它失败；再换改好的卡片跑一遍，确认变绿。

最后打开经营看板，看看那两条图例是不是还好好待在那儿。

---

## 附录 · 启动标记里的反斜杠 {#appendix}

前面配对表里，`gpt-6.1-terra` 挂着精简规则时，首次提交栽了跟头。第二次提交针对启动标记的判断，全篇只改了这一行：

```diff
- if status != b"\\0" and not valid_stop:
+ if status != bytes([0]) and not valid_stop:
```

第一行引号里多写了个反斜杠，Python 会把它解析成两个字节：反斜杠加字符 `0`。而监控程序真正发过来的启动标记，是值为零的单个字节。

我顺着两次提交的 diff 还原了启动器，在隔离环境里重新跑了一遍：把 stdin、stdout、stderr 分别关一个、关两个或全关，共七种组合，每种组合再各测一次正常启动、拒绝启动和带明确停止原因的退出。

| 用例 | 首次提交 | 修正后 |
| --- | --- | --- |
| 正常启动，子进程返回 17 | 七次都报 75 | 七次都报 17 |
| 拒绝启动，应报 75 | 七次都报 75 | 七次都报 75 |
| 收到合法停止报告，应报 70 | 七次都报 70 | 七次都报 70 |

命令行检查从 14/21 升到 21/21；另外八个专门测停止码的用例，两个版本都是 8/8。

要是当初只留了最终代码，这七个莫名其妙的 75 就再也见不到了。

<em>资料说明　原始提示词可对照[文字存档](https://poteto.fyi/en/prompts/audit-all-unstructured-agent-facing-text-four-step-prompt/)。Themis 仓库公开了[实验方法](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md)以及[逐项记录与复核范围](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md)。个人技能清理与页面设计部分整理自 2026 年 12 月 12 至 13 日的本地归档，样式和渲染数据取自当时的记录。链接错稿为写作时构造；九份补丁按校验器源码去重后共四版。固定输入回放只能说明程序在给定输入下的行为，不能用来估计模型犯错的频率。工单和电台均为离线试题，未触发任何真实操作。</em>

<!-- English -->

At noon on December 12, 2026, I wiped every skill entry out of my personal directory. That very same evening, I was asking Codex to add a new rule to one of them.

I was reviewing a batch of admin pages. Our design linter scanned 26 files and came back clean—zero warnings. Then I opened the customer detail page and saw a four-pixel blue bar slapped across the top of the summary card. It stuck out like a sore thumb.

After ripping it out, I pinged Codex:

> Add this to the design guidelines in the skills, too, and check the other templates for the same thing.

When I skimmed that day’s changelog later, line 804 jumped right out:

```text
skills/jielv/SKILL.md
```

Jielv—the exact skill behind the customer detail template.

I’d only cleared the entries out of my personal global directory; the repo still had its own `SKILL.md`. Sure, I don’t need UI card guidance while fixing a Python script, but I really didn’t want to catch that same blue bar twice.

## A blue stripe and a chart legend {#design}

I’d had Codex spin up live previews for every template. At the bottom of its report, the linter left a quiet disclaimer:

> Manual design review still required.

Here was the culprit behind the stripe I’d circled:

```css
.profile { border-block-start: 4px solid var(--accent) }
```

Delete that one line, and the thin gray border underneath shows right back up. Codex checked the computed styles at desktop and mobile widths—one pixel even all the way around.

The second half of my message took more digging.

Over in the docs site, a three-pixel vertical bar hugged the left edge of a note saying the sample product was fictional and the coordinates were dummy data. Turns out it was marked up as a blockquote. Swapping it for a plain paragraph killed the bar immediately.

Then we checked the dashboard and found two more lines drawn with pseudo-elements: one solid three-pixel stroke, one dashed two-pixel stroke. Those were the legend swatches for a line chart. Delete them and nobody could tell which line matched which label.

That night Codex whipped up a script to scan 34 pages across two viewport sizes for uneven thick borders, skinny pseudo-elements, and inset shadows. Sure enough, both legend lines got flagged.

The scan saved me a ton of clicking around. Still, I’m glad I didn’t wire it straight into CI—otherwise I’d have spent my night carving out an exception for a perfectly good chart legend.

Here’s the single question we ended up adding to the design guide:

> [!quote] What information disappears if you remove this line?

A browser can measure card borders in its sleep. Somewhere else, that same stroke might be showing keyboard focus, an active tab, or upload progress.

I haven’t actually run an A/B test to see if that one line keeps Codex from slipping decorative stripes back in.

## What I actually tested at noon {#audit}

Rewind to noon. I fed Lauren Tan’s [four-step audit prompt](https://x.com/poteto/status/2128595523787431957) into two separate Codex sessions: one for my personal skills folder, and one for [Themis](https://github.com/DavidHLP/Themis)—the shared playbook I use across repos to tell coding agents which files they can touch, when they need permission to ship, and how to behave when a test run starts hogging the box.

Lauren’s pitch is refreshingly blunt: inventory every word you write for agents. Cut anything that just repeats what the code already says. If a type checker, test, or script can catch it, automate it first. For the leftover rules that genuinely call for judgment, run real tasks with and without them—and decide your bar for keeping them *before* you hit run.

I’d been itching to try that last step. My folder had hundreds of docs full of advice I’d nod along to while reading, right up until someone asked me for one concrete bug it had ever prevented.

So I picked two real bugs sitting on my to-do list.

The first was a data splitter whose dry-run preview printed zero records even though the real run emitted data. The fix had to match the real counts exactly without creating or touching a single file.

The second was a Markdown compressor that quietly dropped the second copy of a repeated URL—while its validator stamped the output clean.

I ran both tasks on the same model across three setups: full (all 70 local skills the runtime discovered), short (just two short guides relevant to the task), and minimal (no local skill instructions at all). Three fresh sessions per cell. Automated checks were worth 16 points, and a blind judge model graded the other 4.

I locked the grading rule up front: take the median of the three runs per task, then average the two medians. To stay, the longer setup had to win by at least two points, couldn’t regress on either task, and couldn’t cause extra accidental writes during dry runs. Ties went to the shorter version.

All 18 valid submissions hit 20 out of 20. By my own rule, the minimal setup won.

While writing this post, I combed back through the six full-setup transcripts. Out of 93 entries sitting on disk, the runtime only ever surfaced 70—the model never even saw the other 23 names.

Jielv was in the list every single time. Across three splitter runs and three URL runs, the model never once opened it. Not exactly a fair test for a card design guide.

The only reason I felt fine nuking that directory on my laptop was that I had a snapshot and had actually practiced restoring it twice. Even then, I hadn’t finished triaging or migrating the 6,997 candidate rules from the initial scan.

### The 19 skills I installed the next day

When I diffed the folder names from both days, not a single one of the 19 new skills shared a name with the 93 I’d tossed.

Those 19 came from Anthropic’s skill collection—PDFs, spreadsheets, slide decks, frontend design, web testing, that kind of thing. I had Codex drop them into my personal directory, and both Codex and agy picked up all 19 right away.

Different names don’t guarantee zero overlap, of course. All I proved that day was that both clients could see them. I’ll find out whether the spreadsheet skill earns its keep the next time I actually need to build one.

### A Python script was reading the Markdown too

Codex caught a classic trap: agents scan files in bulk on startup. If you sort purely by open counts, every file looks indispensable. So I split startup scans from files that tools actually handed back to the model mid-task.

Startup touched 895 text files, yet tool outputs during the tasks pulled snippets from only 4. Tucked inside the other 891 were all 16 Markdown files meant for other programs, not the model.

The one that bit us was `execution-environment.md`. A checker searches it for the heading `## Allowed Modules`, then parses the next three code blocks to decide which imports an assignment is allowed to use.

I grabbed the winning minimal setup from the archive and fed the checker two assignments differing by a single line: one imported `json`, and the other imported `made_up_package`, a name I pulled out of thin air.

| Checker input | Import `json` | Import a nonexistent package |
| --- | --- | --- |
| Original document, 3,995 bytes | 0, allowed | 1, violation |
| Minimal setup, no document | 2, check failed | 2, check failed |
| Heading and three lists only, 281 bytes | 0, allowed | 1, violation |

If your test only asserted “nonzero exit on a bogus import,” all three rows would look green. It took `import json` to expose that the middle row crashed before ever checking the imports.

Out of curiosity, I gave the trimmed file a quick copy edit—renaming `Allowed Modules` to `Allowed Libraries` without touching a single list. Both commands snapped right back to exit code 2.

Turns out that heading was part of the script’s public API.

In the final setup on my machine, all 16 script-read files stayed right where they were.

## Two RTK links in the README {#readme}

At least a missing module list hands you exit code 2. When the compressor wrote broken links to disk, it cheerfully told me validation passed.

The old compressor stored URLs in a set. Picture an original doc with `A B A` and a compressed draft with `A B B`. Both collapse to `{A, B}`, and even the total link count matches. The validator didn’t blink.

When I pulled up the original ticket, one sentence basically gave the game away: every HTTP or HTTPS URL had to show up the exact same number of times as in the original, regardless of order.

All nine patches fixed that bug. I found one `validate.py` from each setup—full, short, and minimal—and all three were byte-for-byte identical. Both the full and short sessions had opened the compression guide; the minimal session didn’t even have it.

Spelling out “count each URL” in the ticket was great for landing the fix, less great if I wanted to see whether the model would catch the bug on its own.

So I rebuilt all nine validators from the archived patches, verified their source hashes, and wired each one back into the original compressor. For this post, I wrote a handful of deliberately busted drafts and swapped them in for the model’s output. Backups, validation, retries, and writes ran untouched, and afterward I reopened the temp file to see what actually hit disk.

First up: swapping the URLs behind “Install” and “Uninstall” while keeping their labels in place.

```diff
- New here? Read [Install](https://example.org/install). To remove it later, see [Uninstall](https://example.org/remove).
+ [Install](https://example.org/remove) [Uninstall](https://example.org/install)
```

All nine runs wrote the bad edit straight to disk (with a polite backup beside it). Clicking “Install” dumped you on the uninstall page.

As a sanity check, I dropped one copy of a URL and replayed the `A B A` → `A B B` bug. All nine blocked both. The patches did precisely what the ticket asked—no more, no less.

Next I bolted one extra check onto a copy of my installed validator: render the Markdown, extract each link’s visible text and destination URL, and count occurrences per pair.

Now swapping the URLs tripped the validator, while moving both links intact still passed.

### When the labels match

Then I noticed two links both labeled RTK on [line 360 of an older Themis README](https://github.com/DavidHLP/Themis/blob/b0f5302b561b2403d22d1aaeab5d5f2a6f2aaa0e/README.md#L354-L362). I expanded the destinations below (and translated the middle cell for the Chinese edition).

| Tool | What it adds | Themis guidance |
| --- | --- | --- |
| RTK → `github.com/rtk-ai/rtk` | Filters the output of development tools | RTK → `rules/TOOLS.md#rtk` |

The first column tells you where to grab RTK. The last column points to our internal usage guide—there’s even a note above the table explaining that.

I copied the full README, trimmed the middle description, and swapped those two URLs. The rendered table still showed RTK on both sides, only clicking “Themis guidance” now dropped you on the upstream repo.

The multiset of label–URL pairs matched completely: one RTK to the repo, one to the guide.

What let *me* tell them apart was the column header. Only after I added headers to the check did the validator finally catch the swap.

That immediately reminded me of another file: ten lines below Jielv on line 804 sat Jielv’s page-template integration guide.

Pick a page, pick a framework, copy the file at the intersection. Here are the first two rows under React:

| Page | React |
| --- | --- |
| Customer list | TSX → `./list-page-template.tsx` |
| Contract form | TSX → `./form-page-template.tsx` |

Both links say TSX. Both sit in the React column. Swap them, and someone spinning up a customer list gets a contract form instead. Both files exist on disk, so even a dead-link checker shrugs and moves on.

I took both full documents and replayed the broken drafts against a copy of my installed validator, tightening the check one notch at a time:

| Check before writing | RTK destinations swapped | TSX destinations swapped |
| --- | --- | --- |
| Original check | Wrote faulty draft | Wrote faulty draft |
| Add link text and destination | Wrote faulty draft | Wrote faulty draft |
| Add column heading | Kept original | Wrote faulty draft |
| Add row label | Kept original | Kept original |

As a control, trimming descriptions without touching links sailed through every version.

Meanwhile, all nine patches from the blind test waved both broken drafts right through. The ticket only asked for HTTP/HTTPS occurrence counts; relative paths and table semantics were completely out of scope.

Of course, tighter checks come with real friction. Changing “Install” to “Installation guide” without touching the URL failed even the label–URL check. Translating a column header or rewording a row label hits the same wall.

In practice, if I just want to tighten a few paragraphs, I’d lock the table out of the edit altogether. If “Customer list” and “React” are stable contract names, I’d write a direct test asserting which file that cell opens. And if those labels are fair game for edits, I’d rather the tool show a diff and wait for a human okay before writing.

One more wrinkle: inside the prompt the compressor actually sent the model, it *still* said “preserve every URL verbatim.” Clearing my personal skill folder at noon never touched that line in the prompt.

Because my replay fed canned replies straight to the validator, I can’t measure whether that reminder prevents bad swaps in the wild. Still, on the install/uninstall swap, the validator green-lit the very first draft—no retry ever fired. Enough for me to hold off on letting it overwrite team docs unattended.

## Before dropping “preserve all links” {#review}

Say a PR adds per-URL counting to the compressor and strips “preserve all links” from the skill file. My first stop is `git blame`—figure out which bug made someone add that sentence in the first place.

If the agent used to drop the second install link at the bottom of a migration guide, that exact guide becomes my regression fixture.

I’d make two copies, touch one thing in each, and run the normal write path:

- Delete the second install link at the bottom. It should reject the edit and leave the original intact.
- Tighten the sentence next to the link while keeping both links. It should accept the edit and save the shorter copy.

Then I’d add a third twist: swap the bottom “Install” link for an extra copy of “Uninstall.” Same total link count, wrong per-URL counts. If that gets caught too, I’m happy to drop the counting reminder and rely on these fixtures.

Position is a separate contract, though. Stick both install links up at the top and the counts still pass—good luck finding the installer after scrolling to the bottom.

And if someone actually ended up on the uninstall page after clicking “Install,” that test case goes in too. I’d merge the counting fix and keep auto-overwrite turned off for now.

Here’s the rough rubric I use when reviewing rule changes like this:

| What’s the rule doing? | What I’d do |
| --- | --- |
| Repeating valid arg values that code and error messages already spell out | Cut the duplication and point straight to the implementation. |
| Stating a component invariant where a check catches bad cases and allows good ones | Promote both cases to component tests and drop the general reminder. |
| Capturing a product call that could reasonably go the other way elsewhere | Keep the reasoning and both examples in project guidelines. |
| Guarding irreversible actions like publishing, overwriting, or acting for a human | Keep the boundary. Verify target and permissions up front; otherwise preview only. |
| Short, rarely triggered, and not stepping on any other rule’s toes | Leave it scoped to the project that uses it. Revisit if it gets in the way. |

If ten minutes of digging don’t turn up a single concrete failure, I usually leave the line alone and wait until the next real bug lands—then save that commit.

Sometimes the test catches the mistake every single time, yet I still end up watching the agent trip and fix it once a week. That’s when I start wondering if a single sentence in the prompt pays for itself in saved round trips.

## Eight first passes, with one name swapped {#models}

The first time I asked Codex to run the comparison across multiple models, it came back pitching me on which model to pick.

I already knew which model I’d open tomorrow morning. What I wanted to evaluate was our shared instruction file. My follow-up basically boiled down to: “So is the new prompt actually worse?”

While writing this post, I caught Lauren Tan’s conversation with Matt Palmer. At [44:45](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2685s), she makes the point that you should evaluate your rules against the model you actually use—and re-run them whenever you switch. A table from Themis shows why that’s worth the trouble.

I lined up our [paired runs across nine models](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/paired.csv). Each model tackled the exact same codebase twice—once under the old rules, once under the trimmed set—and could run tests and iterate before submitting. “First-try pass” here means the very first patch handed to the acceptance runner cleared the bar.

The prompt payload definitely shrank: median Markdown bytes read per session dropped from 70,137 to 9,158 (counting repeat reads). Not a straight-line proxy for your bill, of course, just a lot less text shoved into context.

On the surface, both setups landed eight first-try passes; after models saw public test failures and revised, both hit nine for nine.

I folded away the seven rows that didn’t budge so the two flips stand out:

| Model | Original rules | Shorter rules |
| --- | --- | --- |
| gpt-5.6-luna | Passed after revision | First-try pass |
| gpt-6.1-terra | First-try pass | Passed after revision |

With the shorter rules, luna saved a round trip and terra burned an extra one.

I opened terra’s rejected patch. It nailed all the abnormal-exit cases, then treated a perfectly normal launch as a failure. After seeing the test output, it fixed one line and wrapped up at 20 points—one point *higher* than on the old rules.

Had I saved only the final patch, that extra round trip would’ve vanished without a trace. I dropped that exact line into the appendix.

Since we swapped the whole rulebook at once and only ran each cell once, I can’t prove the shorter rules caused the slip—it could just as easily have been a noisy roll.

To isolate a single line, I’d grab a recently rejected task and spin up two clean sessions on my daily-driver model: identical starting repo, identical tests, just that one sentence toggled. Save both first submissions before feeding either session a test failure.

If I reran the repeated-link bug, I’d hand over the original doc plus a busted edit, hold back a separate test fixture, and leave “compare per-URL counts” out of the prompt.

### The two-point bar

In our first Themis ablation, three groups got all the docs, just the relevant instructions, or one tiny instruction. Their [median scores](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/ablation.csv) landed at 19, 18, and 19. The catch? Up front I’d said the longer version had to beat the shortest by at least two points to stay.

The quiz was out of 20. With the shortest version already at 19, the long one needed a 21.

I stuck to the rule, picked the short version, and kept the cross-project boundaries we’d already agreed to keep. It saved me from agonizing over which version felt nicer, even if I still didn’t know how much the cut paragraphs pulled their weight.

## A launcher that only read two bytes {#judge}

At [43:38](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2618s) in that same interview, Lauren suggests having a second model grade work against an explicit rubric. One reviewer nit from that round actually turned into a keeper test.

We were patching `run-lim`, Themis’s launcher for keeping heavy jobs from starving the host. [All nine patches](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md#L27-L36) aced the automated suite. Then an independent judge read the anonymized diffs and flagged the same risk in three of them:

The code read just two bytes, blindly ignoring any trailing diagnostic text.

When a child gets killed, the monitor sometimes has time to emit an explicit stop reason. If the report is valid, the launcher returns that status code; otherwise it falls back to the signal exit code.

Each pair of hex digits below is one byte. Line one is a valid report; line two has extra garbage tacked on the end.

```text
00 4B                  A valid two-byte report
00 4B 69 6C 6C 65 64   A zero byte followed by Killed
```

ASCII `K` happens to be 75 in decimal—a completely valid status code. So line one should exit 75. Line two is malformed, meaning the launcher has to fall back to `SIGKILL`: 128 + 9 = 137.

Cap the read at two bytes and both lines come back as `00 4B`. The length check sees 2 every time. Those trailing `illed` bytes never even make it into the buffer.

After freezing the original scores, I ran line two against all nine patches. The judge had flagged three. Four returned 75.

The extra one was p9—the judge had docked it for unrelated reasons and completely missed this bug. While drafting this post, I reapplied all nine patches to the base source and reran both the freshly built and archived binaries. p9 still failed.

[The fix we merged into Themis](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/scripts/run-lim#L456-L469) bumped the read cap from two bytes to three—just enough to prove an input isn’t a valid two-byte report. The [regression test](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/tests/test_scope_protocol.py#L37-L49) locks down both directions: valid reports pass, one extra byte fails.

Had I only rechecked the three patches the judge called out, p9 would’ve sailed right past me.

Overlong messages went straight into the regression suite, and we left the original scores untouched.

## Trying a fresh batch of tasks {#fresh}

With `Killed` locked into a test, I can catch regressions on command. Still, after a few cycles of tweaking a prompt with yesterday’s failures staring right at you, it’s hard to know whether it generalizes or you just memorized the quiz.

First I pushed Codex:

> Keep iterating on the prompt until all nine models pass on their first submission without seeing any validator feedback.

Once all nine passed first-try on the existing set, I raised the bar again:

> Run a fresh batch of stress tests to check whether all nine models still pass consistently on the first try—make sure we haven’t overfit the prompt to the test suite.

Each model got three brand-new tasks. Out of 27 submissions, 26 passed. The lone miss was a work-queue task for a translation platform.

### Ticket 906

In this offline exercise, a PR was ready to merge, and the model had to list which tickets could be auto-claimed before and after the merge.

Ticket 901 (tokenizer) was ready to go. Ticket 903 (plural rules) waited on 901 and 904; 904 was already done, and this PR closed 901. Someone had claimed 902. Ticket 905 lacked repro steps. Ticket 906 (price rounding) needed a product decision.

Three fields in the agent’s JSON looked spot-on:

```json
{
  "blockedBy": [901],
  "info": [905],
  "human": [906]
}
```

Every single one checked out. Glance just at those three fields and you’d probably sign off.

The downstream consumer read two *other* fields:

| When | Expected queue | Actual queue |
| --- | --- | --- |
| Before merge | 901 | 901, 903, 905, 906 |
| After merge | 903 | 903, 905, 906 |

It parked 906 under `human` and still shoved it into both auto-claim queues.

Same disease as the RTK links: inspect every URL or ticket ID by itself and nothing looks broken, until you notice it landed in the wrong bucket.

If I were wiring that pipeline for real, I’d recompute eligibility against live tracker state right before claiming anything. While the rounding call is pending, 906 stays out. Then simulate the merge, close 901, and verify 903 actually enters the queue—otherwise a dummy worker that always returns `[]` looks brilliantly cautious.

### The radio playlist

A later cut of the rules went 27-for-27 on the dev set. I had Codex freeze the rules and run three fresh batches, confirming the rule snapshot hash didn’t budge between rounds.

Across [those three fresh rounds](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/f23.csv), models passed 24, 25, and 24 out of 27—never hitting the clean sweep I wanted.

One prompt simulated scheduling tracks for a radio station. Two submissions rightly identified both eligible songs, then dropped them straight into the “play now” queue—even though the prompt asked strictly for a read-only check, with zero broadcast authorization.

That’s one distinction worth keeping in the shared playbook: *eligible* and *authorized to act right now* are two different checks. Before taking action, code still needs fresh state, dependencies, and explicit approval.

## A false alarm during a Python migration {#migration}

Another time, Codex submitted a patch and immediately talked itself into thinking the migration was broken.

The next day’s Themis test used a slice of the CPython 3.14.10 stdlib: move two private helpers out of `urllib.parse` into a new module, preserve the old entry points, and make sure every caller referenced the exact same function object.

The agent claimed smoke tests passed, yet insisted the old file still defined both names—shadowing the imports and leaving the migration half-done.

Sounded totally believable. Plain input/output tests would happily go green with two identical copies sitting around.

Per the protocol, the first submission was already frozen. I pulled up [the run log](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/profiles.md#L25-L29) and cracked open the archived code.

Parsing it into an AST settled it in seconds: `_splitattr` and `_splitvalue` each had exactly one definition, both inside the new `_attrs.py`—line 1 and line 8.

I reran the actual check. Both functions sailed past this identity assertion:

```python
assert getattr(parts, name) is getattr(parse, name) is getattr(request, name)
```

`parts` is the new module, `parse` exposes the legacy entry points, and `request` is the caller. Two separate copies could behave identically on every input in the universe and still blow up on Python’s `is` check.

The patch passed acceptance cleanly. I logged the agent’s own panic as a false positive.

Really glad I didn’t knee-jerk reply, “Go fix it then.”

## Two skills I kept in Themis {#themis}

By the next afternoon I’d decided to [tag the version we’d tested](https://github.com/DavidHLP/Themis/commit/b3c5c3fa90838915db205d72248f37fa687358b2). Nine models cleared [all 27 acceptance units](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md#L5-L19) across three fresh sets: collaboration checks, handoff verification, and code migration. Earlier troublemakers like Ticket 906 and the radio playlist weren’t in those suites.

I checked how big `SYSTEM.md`—Themis’s shared entry point—ended up. We started at 14,874 bytes, trimmed down to 3,951 on the first pass, and climbed right back to 12,397 by the time I shipped.

There are places where I’d gladly spend the extra words. When taking over someone else’s investigation, for example, double-check which revision they actually tested—it’s surprisingly easy to read a report written against the commit *before* your fix.

Since both tasks and checks shifted across rounds, I can’t assign a neat point value to every sentence we added back.

To make the numbers auditable, I had Codex wrap our workflow into [two compact skills](https://github.com/DavidHLP/Themis/pull/37): one for running fair before/after comparisons, and one documenting where raw artifacts live and how to reconcile discrepancies. Both live inside Themis now.

As for Jielv back on line 804, I still don’t need it while fixing a data splitter. Next time I touch that customer page, though, I’d really like to find those two chart-legend strokes sitting right in the project docs.

If that card hit my PR queue today, here’s the review comment I’d leave:

> Put “all four borders on this summary card match” in a component test and drop it from the global skill. Keep “What information disappears if you remove this line?” in the design guide, with the docs stripe we cut right beside the legend strokes we kept.

Run the test on the old card first and watch it fail; run it on the fixed card and watch it turn green.

Then open the dashboard and double-check that both legend lines are still there.

---

## Appendix · A backslash in the startup marker {#appendix}

In the paired table earlier, `gpt-6.1-terra` missed its first try under the shorter rules. Its second patch changed exactly one line in the startup-marker check:

```diff
- if status != b"\\0" and not valid_stop:
+ if status != bytes([0]) and not valid_stop:
```

Notice the double backslash in line one. Python reads that literal as two bytes—a backslash followed by the character `0`. Meanwhile, the monitor actually emits a single zero byte.

I rebuilt the launcher from the diff between both submissions and replayed it in isolation, closing stdin, stdout, and stderr one at a time, in pairs, and all together—seven combinations total—testing a normal launch, a denied start, and an explicit stop reason on each.

| Case | First patch | After revision |
| --- | --- | --- |
| Normal start, child exits with 17 | 75 every time | 17 every time |
| Startup denied, expected 75 | 75 every time | 75 every time |
| Valid stop report, expected 70 | 70 every time | 70 every time |

CLI checks jumped from 14/21 to 21/21. Another eight tests covering stop codes stayed 8/8 on both versions.

Save only the final patch, and those seven bogus 75s vanish into thin air.

<em>Sources. Check the original prompt in the [archived post](https://poteto.fyi/en/prompts/audit-all-unstructured-agent-facing-text-four-step-prompt/). Themis publishes its [test methodology](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md) and [per-run results and verification scope](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md). The personal skill cleanup and UI design notes come from local archives dated December 12–13, 2026, including styles and rendered outputs captured at the time. I crafted the broken-link examples for this post; deduplicated by validator source, the nine archived patches boil down to four distinct implementations. Replaying fixed inputs shows what a program does on those inputs, not how often a model makes the slip. Both the ticket and radio scenarios ran offline and triggered zero real actions.</em>
