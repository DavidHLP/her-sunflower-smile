---
title: "清理 Codex 技能目录的两天"
date: "2026-12-17"
topics: [ai-tools, testing]
description: "我拿两个 bug 试了三套 AI 技能配置，得分一模一样。后来我把 README 里两个 RTK 链接的地址对调，九份补丁都没拦住。"
titleEn: "Two days cleaning up my Codex skills"
descriptionEn: "I tried three AI skill setups on two bugs. The scores were identical. Later I swapped the destinations of two RTK links in a README. All nine patches let the edit through."
deck: "我从 ~/.agents 撤下了 93 个技能入口。第二天装的 19 个，跟原来那批一个都不重名。"
deckEn: "I removed 93 entries from ~/.agents. None of the 19 I installed the next day shared a name with the original set."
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

2026 年 12 月 12 日中午，我把个人目录里的技能入口全撤了。当天晚上，我又请 Codex 往其中一份设计规范里加了一条。

那晚我在看一批后台页面。设计检查脚本扫了 26 个文件，一处违规也没报。可我一打开客户详情页，就觉得摘要卡片顶上那条蓝边很碍眼。足足四像素厚。

改完这张卡片，我给 Codex 发了条消息。

> 这个也要写到 skills 的设计规范里面，检查其他模板有没有类似的问题

后来翻当天的变更清单，我在第 804 行看到了这条路径。

```text
skills/jielv/SKILL.md
```

这是界律的技能入口。那张客户详情页用的就是界律的模板。

我中午撤掉的是自己电脑上的入口，项目里的那份 `SKILL.md` 还在。平时修个 Python 脚本，我用不着每次都看见界律。可那天晚上，我很想把蓝边的事记下来，免得下回再改一遍。

## 一条蓝边，两条图例 {#design}

我让 Codex 给每种模板都做了能打开的样例页。检查脚本在报告末尾特意留了一句。

> 仍需人工设计检查。

我在客户详情页上圈出的蓝边，来自这一行。

```css
.profile { border-block-start: 4px solid var(--accent) }
```

删掉它，原来那圈浅灰细边框就露出来了。Codex 在桌面和手机两种窗口宽度下读取了浏览器算出的样式。这张卡的四条边都是同样的 1 像素细线。

我那条消息里，费工夫的是后半句。

文档中心也有一条，竖在一段说明文字左边，宽 3 像素。那段话只是告诉读者，示例里的产品是虚构的，坐标仅供演示。它被写成了引用块。换回普通段落，彩条也跟着消失了。

经营看板上还找到了两条线，一条 3 像素的实线，一条 2 像素的虚线，都是用伪元素画的。它们是折线图的图例。真删了，就分不清哪条曲线对应哪个标签了。

那晚 Codex 另写了一段脚本，在宽窄两种尺寸下分别检查了 34 个页面，把不对称的粗边框、细长的伪元素和内阴影列出来。那两条图例果然都在结果里。

这份清单省了我挨页翻的工夫。幸好没直接拿它卡 CI，否则改完卡片，还得想办法让图例过关。

后来，项目设计规范里多了一句话。

> [!quote] 移除这条线会丢失什么信息？

卡片的四条边有多宽，浏览器一查就知道。换到别处，同样一条线可能标着键盘焦点、当前页签，或是一段进度。

至于加上这句话以后，Codex 还会不会老画蓝边，我没做过对照。

## 中午那轮测试只考了两件事 {#audit}

那天中午，我把 Lauren Tan 的[四步审计提示词](https://x.com/poteto/status/2128595523787431957)分别交给了两个 Codex 会话。一个处理我的个人技能目录。另一个处理 [Themis](https://github.com/DavidHLP/Themis)，我用它给不同项目里的编程助手提供一套共用规则，约定它们可以动哪些文件，什么时候可以发布，跑测试占用太多资源时该怎么办。

Lauren 建议清点所有写给 AI 看的文字。复述代码的解释可以删。能交给类型、测试或检查脚本的，先把检查做起来。剩下那些需要判断的话，拿真实任务比较，开跑前就说好，什么成绩才值得留。

最后这一步我一直想试。那几百份文档里，有些话每次读我都点头，可真让我举个例子，说明少了它会出什么错，我又说不上来。

我挑了手头两件正好要修的事。

一件是数据拆分脚本。预览说拆出来零条，真正执行却有数据。修完以后，预览得给出和实跑相同的统计，还不能创建或修改任何文件。

另一件是 Markdown 压缩工具。同一个网址在原稿里出现两次，压缩时丢了一次，校验器照样放行。

我让同一个模型分别在三种配置下做这两道题。完整组列出运行时能发现的 70 个本地技能，精简组只给两份相关的短说明，最小组不给本地技能指令。每组每题开三个新会话。自动检查占 16 分，另一个看不到分组的模型评 4 分。

开跑前定好，每道题取三次得分的中位数，再算两题平均。长版至少多拿两分，单项不能退步，预览误写文件的次数也不能增加。平手选短的。

18 次有效提交，全是 20 分。按约定，我选了最小组。

写这篇文章时，我回去翻了完整组的六份会话记录。磁盘上的 93 个入口，只有 70 个出现在技能列表里。剩下 23 个，模型连名字都没见过。

界律倒是次次都在。三个会话拆数据，三个会话修网址，六次都没调出过界律的正文。拿这两道题来判断卡片规范有没有用，确实难为它了。

我敢在自己机器上这么删，主要是因为留了快照，恢复流程也跑过两遍。程序初筛出的 6,997 条候选约束，当时还没逐条核完，更没迁移完。

### 第二天装的那 19 个技能

我把两天的目录名对了一遍。撤下的 93 个和新装的 19 个，一个同名的都没有。

第二天我装的是 Anthropic 的一套技能，里面有处理 PDF、表格、演示文稿的工具，也有前端设计和网页测试。我让 Codex 把它们装进同一个个人目录，Codex 和 agy 两个客户端都能发现这 19 个入口。

目录名不同，功能仍可能重叠。那天我只验证了两个客户端能找到它们。处理表格的技能到底值不值得留，得等我真有张表格要做。

### 有个 Python 脚本也在读 Markdown

Codex 提醒我，助手启动时会成批扫描文件。只看打开次数，几乎每份文件都显得很重要。我把启动扫描和工具实际返回的内容分开算了一遍。

启动时扫过 895 份文本，做任务时，工具只把其中 4 份的正文片段传给了模型。剩下 891 份里有 16 份 Markdown，全是别的程序要读的。

出问题的那一份叫 `execution-environment.md`。一个检查器要找里面的 `## Allowed Modules` 标题，再往下读三个代码块，决定作业里可以导入哪些模块。

我从归档里取出盲测胜出的最小配置，给检查器两份只差一行的作业。一次导入 `json`，另一次导入我编的 `made_up_package`。

| 检查器读到的文件 | 导入 `json` | 导入虚构的包 |
| --- | --- | --- |
| 原文档，3,995 字节 | 0，放行 | 1，违规 |
| 实验用的最小配置，缺少文档 | 2，检查失败 | 2，检查失败 |
| 补回标题和三份清单，281 字节 | 0，放行 | 1，违规 |

要是只测「导入一个不存在的包，退出码应该非零」，三行都能过。加上 `import json` 才看得出区别。第二行的检查器还没核对导入项就报了错。

我又把精简版的标题从 `Allowed Modules` 润色成 `Allowed Libraries`。清单里一个字没动，两个退出码又都变成了 2。

对这个脚本来说，小标题也是接口的一部分。

最后装到机器上的版本，16 份给程序读的文件都留了下来。

## README 里两个叫 RTK 的链接 {#readme}

少了模块清单，好歹还有个退出码 2。压缩工具写进错链时，屏幕上显示的却是校验通过。

旧版压缩工具把网址放进集合。假设原稿里的网址依次是 `A B A`，压缩后变成 `A B B`。两边的集合都是 `{A, B}`，连总数也一样。原来的检查发现不了。

我翻出了当时发给模型的工单。有一句翻成中文，大意是每个 HTTP 或 HTTPS 网址的出现次数只要有变化，就必须报错，允许改变顺序。

九份补丁都解决了这个问题。我从完整、精简和最小组各找到一份补丁，三份 `validate.py` 逐字节相同。完整组和精简组的这两次会话都调出了压缩技能的说明，最小组连这份文件都没有。

这张工单写得很细，连「按网址逐个数」都交代了。拿它修 bug 正合适，拿它测模型自己能发现哪些问题，就等于提前给了答案。

我从九份归档补丁里还原了校验器，逐份核对源码哈希，接回原来的压缩工具。下面的错稿都是我为了写这篇文章故意构造的。我只替换了模型交回的文本，备份、校验、重试和写文件照常走。每次结束，我都重新打开临时目录里的文件看结果。

我先把「安装」和「卸载」指向的地址对调，链接文字留在原处。

```diff
- 第一次使用，请先阅读[安装](https://example.org/install)。如果以后用不到了，请参阅[卸载](https://example.org/remove)。
+ [安装](https://example.org/remove) [卸载](https://example.org/install)
```

九次都写进去了，备份也都在。点「安装」，打开的是卸载页。

作为对照，我让同一个网址少出现一次，又试了一遍 `A B A` 变成 `A B B`。这两种错稿，九份补丁全部拦住了。工单要求的那部分，确实修好了。

于是我拿当天真正安装的校验器，在副本里多加了一道检查。把 Markdown 渲染出来，取出每个链接的可见文字和目标地址，配成一对再计数。

这回，对调地址会报错。把两个链接连文字带地址一起挪，照常放行。

### 链接文字也会重名

[旧版 Themis 的第 360 行](https://github.com/DavidHLP/Themis/blob/b0f5302b561b2403d22d1aaeab5d5f2a6f2aaa0e/README.md#L354-L362)有两个叫 RTK 的链接。我把去向展开，中间那句介绍译成了中文。

| Tool | What it adds | Themis guidance |
| --- | --- | --- |
| RTK → `github.com/rtk-ai/rtk` | 过滤开发命令的输出 | RTK → `rules/TOOLS.md#rtk` |

第一列告诉你去哪儿拿工具，最后一列告诉你在 Themis 里怎么用。表格上方还有一句话，专门提醒读者，最后一列通向项目指南。

我在整份 README 的副本里缩短了中间那句介绍，又把左右两个地址对调。页面上仍然一左一右写着 RTK。点项目指南，去了工具仓库。

把两版的链接都列出来，结果一模一样。一个 RTK 指向仓库，另一个指向指南。

我靠表头分得清哪个是哪个。把列名也交给检查器，才拦住了这份错稿。

我接着翻出一份更熟悉的文档。中午那张变更表里，第 804 行是界律的技能入口。再往下十行，是它的页面模板接入指南。

这份指南让你先选要做的页面，再选框架，把对应的文件复制进项目。这里只摘 React 那一列的前两行。

| 页面 | React |
| --- | --- |
| 客户列表 | TSX → `./list-page-template.tsx` |
| 合同表单 | TSX → `./form-page-template.tsx` |

两个链接都叫 TSX，都在 React 列。把它们交换一下，要做客户列表的人就拿到了合同表单。文件都存在，连查死链也帮不上忙。

我拿两份完整文件做了对照。在当日安装版的副本里，每换一种检查，就重新送入错稿，再看磁盘上留下了哪一份。

| 写回前核对什么 | 两个 RTK 互换去向 | 两个 TSX 互换去向 |
| --- | --- | --- |
| 原有检查 | 写入错稿 | 写入错稿 |
| 加上链接文字和地址 | 写入错稿 | 写入错稿 |
| 再加列名 | 保留原稿 | 写入错稿 |
| 再加行名 | 保留原稿 | 保留原稿 |

作为对照，只缩短介绍、让链接待在原处，两份文档在所有版本上都能写回。

历史盲测的九份补丁也都放过了这两份错稿。原工单只要求逐个核对 HTTP 和 HTTPS 网址的次数。相对路径、读者会点哪一格，都在工单范围之外。

不过，检查越细，改个字也越麻烦。我把「安装」改成「安装指南」，地址没动。光是核对文字和网址的那一版就把它退了回来。翻译表头、改写行名也会撞上这件事。

如果我只想缩短几段介绍，最省事的做法是把导航表留在原处，只让工具改那几段话。如果「客户列表」和「React」都是约定好的名字，就可以直接检查这一格应该打开哪个文件。如果这些名字也允许编辑，工具先列出改动，等人确认再写回。

我后来在压缩程序发给模型的提示里，还找到了「原样保留所有网址」这句要求。中午撤下的是个人目录里的技能入口，生成时的提醒一直都在。

我给的是固定回答，测不出这句提醒能不能让模型少写几次错链。安装和卸载对调那回，校验器头一次就放了行，连重试的机会都没有。我还不敢让它自动覆盖团队文档。

## 删掉「保留所有链接」之前 {#review}

假设我收到一个 PR，给压缩工具加了逐网址计数，顺手删了技能说明里的「保留所有链接」。我大概会先翻一下当初加这句话的提交。

比如当时有人发现，迁移指南开头和结尾各有一个安装地址，助手老把结尾那个删掉。那我就拿那版指南做测试。

我会复制两份，分别改一处，再让压缩工具照常写文件。

- 一份删掉结尾第二次出现的安装地址。工具应该拒绝，磁盘上仍是原稿。
- 一份只缩短地址旁边的解释，保留两处安装链接。工具应该接受，重新打开文件能看到改短的文字。

再试一次，把末尾的「安装」整个换成文中已有的「卸载」。链接总数没变，两个网址的次数都错了。这份也能拦住，我就愿意把逐个计数的要求从提示词里删掉，留下这几份回归样例。

至于「开头和结尾都要给安装地址」，还得单独检查位置。把两条安装链接都放在开头，次数全对，读到最后的人却找不到安装入口了。

如果当初还出过「点安装却到了卸载页」的事，我会把那对错链也加进来。计数修复可以先合，自动覆盖得等等。

我审这类改动，大致按下面这张表处理。

| 你手上这句话在做什么 | 我会怎样处理 |
| --- | --- |
| 复述一个参数的取值，代码和报错已经说清楚 | 删去重复解释，需要查的时候指向实现 |
| 某个组件有固定要求，检查能拦住错例、放过相似的正确例子 | 把样例放进组件测试，撤下通用提醒 |
| 记录一次产品取舍，换到另一个组件结论可能相反 | 把原因和正反例留在项目规范里 |
| 关系到发布、覆盖原件、替人做决定，犯错后很难撤回 | 保留授权边界，在执行前核对权限和对象。检查做不到就先只出预览 |
| 偶尔才用一次，文字很短，和其他指令也不冲突 | 先留在用得着的项目里，等它真的妨碍工作再花时间测 |

十分钟里找不到能复现问题的例子，我一般就先不删。等下次碰上，记得把那次提交存下来。

有时候测试次次都能拦住错误，可我每星期都要等助手在同一个地方改第二遍。这时我才想知道，那句提醒能不能省掉一次返工。

## 同样是八款模型通过，名单变了 {#models}

我第一次请 Codex 把几款模型都测一遍，它给了我一份选模型的建议。

可我每天用哪款模型，早就定了。我想换的是团队共用的那份指令文件。翻回聊天记录，我又追问了一句「现在的新提示词是不是不过关」。

写这篇文章时，我去听了 Lauren Tan 和 Matt Palmer 的访谈。她在[第 44 分 45 秒](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2685s)建议用你实际使用的模型来评测规则，换模型后还要重新测。Themis 留下的那张表，正好能说明为什么要费这个劲。

我把[九款模型的新旧配对记录](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/paired.csv)放到了一起。每款分别拿到新旧两版规则，修同一份代码。助手可以在交卷前自己跑测试、自己修。这里的「首次通过」，指第一次把补丁交给验收程序就达到代码要求。

助手拿到的 Markdown 正文确实少了。每个会话收到的正文字节数，中位数从 70,137 降到 9,158，包含重复读取。这个数字没法直接换算成账单金额。

新旧两版各有八款模型第一次就通过。看过公开检查的报错、再改一次，两边都是九款全过。

我把首次结果相同的七行折了起来。

| 同一款模型 | 旧版规则 | 精简规则 |
| --- | --- | --- |
| gpt-5.6-luna | 修正后通过 | 首次通过 |
| gpt-6.1-terra | 首次通过 | 修正后通过 |

换了规则，luna 少改了一次，terra 多改了一次。

我翻出 terra 被退回的那份补丁。异常停止的几种情况它都处理对了，偏偏把正常启动当成了失败。看过报错，改了一行，最后拿了 20 分，比用旧规则时还多一分。

要是当时只存了最后的补丁，这次返工就看不出来了。那一行我放在了附录里。

这两次换的是整套规则，各跑了一遍。单凭这一行，我分不清是规则有影响，还是模型恰好失手。

单测一句话，我会拿最近退回过的工单，用平时那款模型开两个新会话。起始代码、验收条件都一样，指令只差这一句。两份第一次提交先存好，再把报错发回去。

再测重复链接的话，我会给原稿和错稿，另留一份没见过的例子验收。这次工单里就不写「逐网址比较出现次数」了。

### 两分的门槛

Themis 最早的一轮实验，让三组助手分别看全部文档、相关说明或一句最小指令。三组[总分中位数](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/ablation.csv)依次是 19、18、19。开跑前约定，长版得比最短版多两分才能留下。

满分才 20。最短版拿了 19 分，长版就得考 21 分。

我按约定选了短版，保留了事先说好要留的跨项目规则。这套打分办法倒是省了我挑版本的工夫，至于删掉的那几段有没有用，我还是不知道。

## 只读两个字节的启动器 {#judge}

Lauren 在访谈的[第 43 分 38 秒](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2618s)提到，可以让另一个模型按事先定好的标准评审。那轮实验里，评委有条意见我后来拿来写了测试。

这回修的是 Themis 的启动器 `run-lim`，我用它限制电脑上大任务的资源占用。[这轮也有九份补丁](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md#L27-L36)，自动检查全拿了满分。看完匿名差异，独立评委在三份评语里指出同一个风险。

代码只读两个字节，后面就算跟着一段诊断文字，也读不到。

当子进程被强制终止，监控程序有时来得及报告明确的停止原因。有合法报告，启动器就采用报告里的状态码。没收到有效报告，只能按终止信号返回结果。

下面两行，第一份是合法报告，第二份多出了一截文字。每两位十六进制数代表一个字节。

```text
00 4B                  一条合法的两字节报告
00 4B 69 6C 6C 65 64   一个零字节，后面跟着 Killed
```

字母 K 的编码换成十进制，恰好是合法的状态码 75。第一行应当返回 75。第二行报告无效，得按 `SIGKILL` 的信号编号返回 128 加 9，也就是 137。

每次最多读两个字节，读一次就停，两行拿到的都是 `00 4B`。再去检查长度，当然都是 2。后面的 `illed` 压根儿没读进来。

等原始评分封存后，我拿第二行跑了九份补丁。评委提到了三份，实际有四份返回了 75。

多出来的那份叫 p9。评委在其他问题上扣过它的分，没提到这里。写文章时，我把九份补丁重新应用到旧源码上，用改过的源码和当时封存的编译产物各跑了一遍，第四份还是它。

[后来合进 Themis 的修复](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/scripts/run-lim#L456-L469)把读取上限从两个字节改成三个。读到第三个字节，已经足够排除合法的两字节报告。[回归测试](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/tests/test_scope_protocol.py#L37-L49)要求合法的报告能照常通过，多出一个字节也得拒绝。

这条评语要是只拿去复查点了名的三份，p9 就漏过去了。

后来我把超长消息加进了回归测试，原来的成绩没改。

## 换一组没见过的题 {#fresh}

有了 `Killed` 这个例子，我可以随时查老问题有没有复发。可我一边看错题一边改提示词，题目用上几遍，就很难说换个项目还能不能管用。

我先给 Codex 加了个条件。

> 继续迭代提示词，直到九个模型不依赖校验反馈，首次提交就全部过关为止。

后来九款模型在用过的题上都交出了合格的首次答案。我又追加了一个要求。

> 换一组全新的压力测试，验证九个模型能不能稳定首次通过，避免提示词过拟合。

每款模型各做三道新题。27 份里过了 26 份，剩下那份跟一个翻译平台的工单有关。

### 工单 906

这是道离线模拟题。平台有个 PR 要合并，需要列出合并前后可以自动领取的工单。

901 是分词器，条件齐全，可以开工。903 是复数规则，要等 901 和 904。904 已经完成，这次 PR 只修 901。902 已经有人接了，905 缺复现步骤，906 是价格舍入方式，得等业务方拍板。

助手交回的 JSON 里有这么三项。

```json
{
  "blockedBy": [901],
  "info": [905],
  "human": [906]
}
```

这三项都对。光看到这里，我多半就让它接着干了。

可下游程序读的是另外两栏。

| 时间 | 应该自动领取 | 实际交回的队列 |
| --- | --- | --- |
| 合并前 | 901 | 901、903、905、906 |
| 合并后 | 903 | 903、905、906 |

906 在 `human` 里等着人拍板，同时又排进了两次自动领取的队列。

这跟 README 里的 RTK 很像。单独核对每个网址或工单号，都查不出它被填错了地方。

要是我来接这条流水线，我会在领取前，用工单系统当前的状态重新算一遍。只要 906 还在等业务决定，就得把它排除在外。再模拟一次合并，把 901 关掉，检查 903 能不能进来。否则，一个永远交空队列的程序也能显得特别谨慎。

### 电台的播放列表

后来有一版规则，开发时用的那组题已经拿到了 27 份全对的答卷。我让 Codex 固定这版规则，连续换三轮新题。换题前后的规则快照我核过，文件哈希相同。

[三轮新题](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/f23.csv)每轮 27 份，分别通过 24、25、24 份。没有一轮达到我要的全过。

其中一道模拟题是电台排播。两份答卷都正确算出了有两首歌符合播出条件，接着又把它们填进「现在就播」的列表。题目只让做只读排查，没有授权开播。

所以我愿意在共用规则里多写一句，把「符合条件」和「这次获准执行」分开。真要动手，程序还得去查最新的状态、依赖和授权记录。

## 一次 Python 迁移误报 {#migration}

还有一回，Codex 交了代码，自己先说没改干净。

第二天，Themis 的验收里有一道代码迁移题。用的是 CPython 3.14.10 标准库的局部副本。要把 `urllib.parse` 里的两个私有函数移进新模块，保留旧入口，让调用方也使用同一份实现。

助手说，虽然冒烟测试通过了，但旧文件里还留着两个同名定义，会盖掉刚导入的函数，所以迁移没做干净。

这个说法很可信。只试几个输入输出，两份一模一样的函数确实能蒙混过关。

按事先约定，第一次提交已经封存。我核对了[这份答卷的记录](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/profiles.md#L25-L29)，又从归档里取出了那份代码。

我把源码解析成语法树。`_splitattr` 和 `_splitvalue` 各定义了一次，都在新文件 `_attrs.py`，一个在第 1 行，一个在第 8 行。

我又跑了一遍原来的检查。两个函数都通过了下面这条断言。

```python
assert getattr(parts, name) is getattr(parse, name) is getattr(request, name)
```

这里的 `parts` 是新模块，`parse` 是原来的入口，`request` 是使用这两个函数的模块。即便两个入口分别指向内容一模一样的两份实现，碰巧对所有输入都给出相同结果，也过不了这个对象身份检查。

这份代码按约定通过了验收。那段自述另记了一次误报。

幸好当时没顺手回一句「那你再改改」。

## 留在 Themis 里的两份技能 {#themis}

到了第二天下午，我决定[固定这次验收用的版本](https://github.com/DavidHLP/Themis/commit/b3c5c3fa90838915db205d72248f37fa687358b2)。九款模型，三组新任务，[27 个验收单元](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md#L5-L19)都过了。任务已经换成协作核查、交接查证和代码迁移。前几轮出过错的工单和歌单，都不在这三组里。

我翻了一下 Themis 共用入口 `SYSTEM.md` 的大小。最初是 14,874 字节。第一轮精简把它压到了 3,951。等我决定把这一版交出去时，它又长到了 12,397 字节。

有些地方我宁可多写两句。比如接手别人的工作，先对一下他验的是哪个版本。报告说的是同一个问题，验的却可能是我动手之前的版本。

这几轮连题目和检查器都换过，我算不出加回去的每句话值多少分。

为了方便别人复核，我让 Codex 把实验方法写成了[两份很短的技能](https://github.com/DavidHLP/Themis/pull/37)。一份写怎么对比删改前后的结果，另一份记着原始文件放在哪儿、跟报告对不上时怎么查。两份都留在了项目里。

至于清单第 804 行的界律，我现在修拆分脚本时还是用不着它。下次再改客户详情页，我倒希望能在项目里翻到那两条图例。

那张卡片如果今天送到我手上，我会给它留这么一条评审意见。

> 把「这张摘要卡的四边必须一致」放进组件测试，通用技能里不用再提醒。设计规范里留着那句「拿掉这条线，会丢失什么信息」，把该去掉的文档彩条和该保留的看板图例并排放在旁边。

我会先拿有蓝边的旧卡片跑一次，确认测试真会失败。再拿改过的卡片跑一次，确认它能通过。

最后，我会打开经营看板，看看那两条图例还在不在。

---

## 附录 · 启动标记里的反斜杠 {#appendix}

前面那张配对表里，`gpt-6.1-terra` 使用精简规则时，第一次交回的补丁没过。第二次提交对启动标记的判断只动了这一处。

```diff
- if status != b"\\0" and not valid_stop:
+ if status != bytes([0]) and not valid_stop:
```

第一行引号里有两个反斜杠。Python 读出来是两个字节，一个反斜杠，一个字符 0。监控程序送来的启动标记只有一个字节，值为零。

我从两次提交的差异还原了启动器，在隔离副本中重跑。把标准输入、输出、错误流分别关闭一个、两个或全部关闭，一共七种组合。每种都试正常启动、拒绝启动、带有明确停止原因的退出。

| 用例 | 首次提交 | 修正后 |
| --- | --- | --- |
| 正常启动，子进程返回 17 | 七次都报 75 | 七次都报 17 |
| 拒绝启动，应报 75 | 七次都报 75 | 七次都报 75 |
| 收到合法停止报告，应报 70 | 七次都报 70 | 七次都报 70 |

命令行检查从 14/21 变成 21/21。另有八个专门检查停止码的用例，两个版本都是 8/8。

我当时要是只存了最后那份代码，就没法再看到这七次 75 了。

<em>资料说明　[原帖文字存档](https://poteto.fyi/en/prompts/audit-all-unstructured-agent-facing-text-four-step-prompt/)可对照原提示词。Themis 公开了[实验方法](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md)、[逐项记录与复核范围](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md)。个人技能和页面设计的经过来自 2026 年 12 月 12 至 13 日的本地归档。页面样式和渲染结果取自当时的记录。链接错稿是写作时构造的，九份补丁按校验器源码去重后有四版。复现只检验给定输入下程序会做什么，不能估计模型犯错的频率。工单和电台均为离线试题，未触发真实操作。</em>

<!-- English -->

At noon on December 12, 2026, I cleared all the skill entries out of my personal directory. By that evening I was asking Codex to add a rule to one of those very same skills.

I was going through a batch of admin pages. The design checker had scanned 26 files without flagging anything. On the customer detail page, a blue stripe ran across the top of the summary card. Four pixels thick. It made the whole thing look cheap.

Once the card was fixed, I sent Codex this message.

> Add this to the design guidelines in the skills, too. Check the other templates for the same issue.

Later, looking through that day’s changelog, I spotted this path on line 804.

```text
skills/jielv/SKILL.md
```

Jielv. That was where the template for the customer detail page came from.

I’d removed the entry on my machine. The project still had its own `SKILL.md`. I had little use for Jielv when fixing a Python script, but that evening I wanted to leave a note about the stripe so I wouldn’t have to fix it again.

## A blue stripe and a chart legend {#design}

I’d asked Codex to make a working preview of every template. The checker had left me a note at the bottom of its report.

> Manual design review still required.

Here’s the CSS behind the blue stripe I’d circled.

```css
.profile { border-block-start: 4px solid var(--accent) }
```

Once I deleted it, I could see the thin gray border underneath. Codex inspected the computed styles at desktop and mobile widths. All four sides were exactly one pixel wide.

The second half of my message took a little longer.

The docs site had a three-pixel stripe down the left side of a note. The note explained that the product was fictional and the coordinates were there for the demo. It was marked up as a blockquote. Changing it to a plain paragraph took care of the stripe.

On the dashboard, a solid three-pixel line and a dashed two-pixel line sat next to the labels for a line chart. Both were drawn with pseudo-elements. Without those lines I couldn’t tell which label went with which curve.

That night Codex wrote a script to scan 34 pages at two viewport widths. It flagged asymmetric thick borders, long narrow pseudo-elements, and inset shadows. Sure enough, it flagged both lines in the legend.

The list saved me a lot of clicking. I was glad I hadn’t made it a CI gate. I’d have had to find a way to get a perfectly good chart legend past it.

Here’s the question we ended up adding to the project’s design guidelines.

> [!quote] What information disappears with this line?

The browser can measure all four borders on a card. Elsewhere a line like that might mark keyboard focus, the selected tab, or progress.

I haven’t compared how often Codex draws those stripes with and without that note.

## What I tested at noon {#audit}

At noon I’d started two Codex sessions with Lauren Tan’s [four-step audit prompt](https://x.com/poteto/status/2128595523787431957). One audited my personal skills directory. The other audited [Themis](https://github.com/DavidHLP/Themis), where I keep instructions that apply to coding agents across projects. They cover which files an agent can edit, when it can publish, and what to do when a test run starts eating up the machine.

Lauren’s advice is to inventory everything you’ve written for the agent. Delete explanations that just repeat the code. If a type, test, or script can enforce a rule, get that check running first. For instructions that still call for judgment, run real tasks both ways. Decide up front how much better the agent has to do for the instruction to stay.

I’d been wanting to try that last step. I’d nod along to some of those instructions every time I read them, then draw a blank trying to name a bug they’d prevented.

I picked two bugs I still had to fix.

A data splitter reported zero records in preview mode even when the real run produced data. The preview had to report the same counts as the real run without creating or modifying any files.

A Markdown compressor dropped the second occurrence of a URL. Its validator passed the result.

I ran both tasks on the same model with three different setups. The full setup listed all 70 local skills the runtime could find. The short setup provided two brief guides relevant to the task. The minimal setup gave the model no local skill instructions. For each combination of task and setup, I started three fresh sessions. Automated checks accounted for 16 points. A second model graded the remaining 4 without knowing which setup produced the patch.

I settled on a scoring rule before I ran anything. Take the median of the three runs on each task, then average those two medians. To keep the longer version, it had to win by at least two points, do no worse on either task, and cause no more accidental writes in preview mode. Ties went to the shorter version.

All 18 valid submissions scored 20 out of 20. The tie went to the minimal setup.

While writing this, I went back through the six sessions with the full setup. Of the 93 entries on disk, 70 made it into the list. The model never saw the other 23 names.

Jielv showed up every time. Three sessions worked on the data splitter and three on URLs. None retrieved the text of the skill. I’d hardly given a card design guide a chance to prove itself.

I was comfortable trying this on my own machine because I had a snapshot and had tested the restore twice. I was still a long way from reviewing and migrating all 6,997 candidate constraints the initial scan had turned up.

### The 19 skills I installed the next day

I compared the directory names from both days. None of the 19 new names matched any of the 93 I’d removed.

The 19 were a set of skills from Anthropic covering PDFs, spreadsheets, slide decks, frontend design, and web testing, among other things. I asked Codex to install them in my personal directory. Both Codex and agy picked up all 19.

Skills with different names can still do the same job. All I’d verified was that both clients could find them. I’ll have a better idea of what the spreadsheet skill is worth the next time I need to build a spreadsheet.

### A Python script was reading the Markdown too

Codex pointed out that the agent scans files in bulk at startup. Go by open counts alone and almost every file looks essential. So I separated startup scans from the content that tools returned during the task.

The startup scan touched 895 text files. Only 4 showed up in excerpts returned by tools during those tasks. Among the other 891 were all 16 Markdown files we’d identified as inputs to programs.

One of them was `execution-environment.md`. A checker searches for the heading `## Allowed Modules` and reads the next three code blocks to determine which modules an assignment may import.

I pulled the winning minimal setup out of the archive and ran the checker on two assignments. They differed by one line. One imported `json`. The other imported `made_up_package`, a name I’d just made up.

| Checker input | Import `json` | Import a nonexistent package |
| --- | --- | --- |
| Original document, 3,995 bytes | 0, allowed | 1, violation |
| Minimal setup, no document | 2, check failed | 2, check failed |
| Heading and three lists only, 281 bytes | 0, allowed | 1, violation |

A test that expects a nonzero exit for a made-up import would pass in all three rows. It took `import json` to show that in the middle row the checker failed before checking the imports.

Next I gave the shorter document a copy edit. I changed `Allowed Modules` to `Allowed Libraries` and left all three lists alone. Both commands went straight back to exit code 2.

That heading was part of the script’s interface.

The version I installed kept all 16 files that other programs read.

## Two RTK links in the README {#readme}

A missing module list at least gave me exit code 2. When the compressor wrote the wrong links to disk, it told me validation had passed.

The old compressor stored URLs in a set. Say the original has `A B A` and the compressed version has `A B B`. Both give you `{A, B}`. Even the total number of links is the same. The validator saw nothing wrong.

I pulled up the ticket I’d given the model. In essence, one line said that every HTTP or HTTPS URL had to appear exactly as many times as it did in the original. Order didn’t matter.

All nine patches fixed the bug. I found three copies of `validate.py`, one from each setup, that were identical down to the last byte. Both the full and short sessions had pulled up the compression guide. The minimal session didn’t even have a copy.

The ticket even spelled out how to count the URLs. Handy for fixing the bug, but I’d given away the answer if I wanted to see what the model would notice on its own.

I reconstructed all nine validators from the archived patches, verified their source hashes, and plugged each one back into the original compressor. For this post, I wrote a series of deliberately broken drafts and substituted them for the model’s output. The rest of the pipeline ran unchanged, including backups, validation, retries, and writes. After each run I reopened the file in the temporary directory to see which version had made it to disk.

First I swapped the destinations of the install and uninstall links, leaving the labels in place.

```diff
- New here? Read [Install](https://example.org/install). To remove it later, see [Uninstall](https://example.org/remove).
+ [Install](https://example.org/remove) [Uninstall](https://example.org/install)
```

All nine runs wrote the edit and kept a backup. Clicking “Install” took me to the uninstall page.

For controls, I dropped one occurrence of a URL and tried the `A B A` to `A B B` edit again. All nine blocked both edits. The fix did exactly what the ticket asked for.

I added one more check to a copy of the validator I’d installed that day. Render the Markdown, extract each link’s visible text and destination, then count occurrences of each pair.

Now swapping the destinations failed validation. Moving both links intact still worked.

### When the labels match

There are two links labeled RTK on [line 360 of an older Themis README](https://github.com/DavidHLP/Themis/blob/b0f5302b561b2403d22d1aaeab5d5f2a6f2aaa0e/README.md#L354-L362). I’ve spelled out the destinations below and translated the middle column for the Chinese edition.

| Tool | What it adds | Themis guidance |
| --- | --- | --- |
| RTK → `github.com/rtk-ai/rtk` | Filters the output of development tools | RTK → `rules/TOOLS.md#rtk` |

The first column tells you where to get RTK. The last tells you how to use it with Themis. There’s even a note above the table explaining where the last column goes.

I made a copy of the full README, shortened the middle cell, and swapped the two URLs. The rendered table still said RTK on both sides. Click the link under “Themis guidance” and you’d land in the tool’s repository.

The list of label–URL pairs was identical in both versions. One RTK pointed to the repository and one to the guide.

I was using the column headings to tell them apart. Adding those headings to the check caught the swap.

Then I remembered another file. Line 804 of the midday change log was the Jielv skill entry. Ten lines further down was Jielv’s guide to integrating page templates.

Pick a page, pick a framework, and copy the file at that intersection into your project. Here are the first two rows for React.

| Page | React |
| --- | --- |
| Customer list | TSX → `./list-page-template.tsx` |
| Contract form | TSX → `./form-page-template.tsx` |

Both links say TSX. Both are in the React column. Swap them and a developer looking for a customer list gets a contract form. Both files exist, so a broken-link checker won’t catch it either.

I went back to the full versions of both documents. Each time I changed the validator in a copy of my installed setup, I ran both broken drafts through it again and checked what landed on disk.

| Check before writing | RTK destinations swapped | TSX destinations swapped |
| --- | --- | --- |
| Original check | Wrote faulty draft | Wrote faulty draft |
| Add link text and destination | Wrote faulty draft | Wrote faulty draft |
| Add column heading | Kept original | Wrote faulty draft |
| Add row label | Kept original | Kept original |

As a control, I shortened the descriptions without moving any links. Every version accepted both edits.

All nine patches from the blind test also accepted both broken drafts. The ticket only asked for occurrence counts per HTTP or HTTPS URL. It said nothing about relative paths or which cell a reader would click.

The stricter checks got in the way of ordinary edits. I changed “Install” to “Installation guide” and left the URL alone. Even the label–URL check rejected it. Translating a column heading or rewording a row label runs into the same problem.

If the job is to shorten a few descriptions, I’d keep the navigation table out of the edit entirely. If “Customer list” and “React” are stable identifiers, I can test which file that particular cell opens. If those labels can change too, I’d have the tool show me a diff and wait for approval before writing.

One more wrinkle. When I looked at the prompt the compressor sends to the model, it still said to preserve every URL verbatim. Removing the skill entry at noon hadn’t removed that instruction from the prompt.

With the model’s replies fixed, I couldn’t measure whether the reminder prevented any bad links. But when I swapped install and uninstall, the validator accepted the first reply. There was never a retry. I wouldn’t let it overwrite the team’s docs unattended.

## Before dropping “preserve all links” {#review}

Suppose a PR adds per-URL counts to the compressor and drops “preserve all links” from the skill. I’d start by looking up the commit that added that line.

Say the original bug was that the agent kept dropping the second installation link in a migration guide, the one at the very end. I’d use that version of the guide as my test case.

I’d make one edit in each of two copies and run them through the normal write path.

- Delete the second installation link at the end. The tool should reject the edit and leave the original on disk.
- Shorten the explanation next to the link but keep both links. The tool should accept the edit. Reopen the file and you should see the shorter text.

For a third test I’d replace the last “Install” link with the existing “Uninstall” link. The total stays the same, but both URL counts are wrong. If the tool catches that too, I’d drop the counting instruction and keep these regression cases.

There’s still a separate requirement about position. Put both installation links at the top and the counts check out. Good luck finding the installer when you get to the bottom.

If someone also ended up on the uninstall page after clicking “Install,” I’d add that case too. I’d merge the count fix and hold off on automatic overwrites.

Here’s how I’d review a few other changes of this kind.

| What’s the rule for? | What I’d do |
| --- | --- |
| It lists valid argument values that the code and error messages already spell out. | Cut the repetition and point to the implementation. |
| It states a component invariant. A check catches a violation and accepts a similar valid case. | Turn both cases into component tests and drop the general reminder. |
| It explains a product decision that might go the other way in a different component. | Keep the rationale and both examples in the project guidelines. |
| It covers publishing, overwriting originals, or making decisions for someone else. A mistake would be hard to undo. | Keep the limits on what the agent can do. Verify the target and permissions before acting. If you can’t, show a preview only. |
| It’s short, rarely needed, and doesn’t conflict with anything else. | Leave it in the project that uses it. Test it if it starts getting in the way. |

If ten minutes of digging turn up no example, I usually leave the line alone and save the next patch that runs into the problem.

Sometimes the test catches the mistake every time, and every week I wait for the agent to fix it again. That’s when I want to know whether a reminder would save a round trip.

## Eight first passes, with one name changed {#models}

The first time I asked Codex to run the comparison across models, it came back with advice on which model to pick.

I already knew which model I was going to use the next morning. I was thinking of replacing our shared instructions. My follow-up ended with “Does the new prompt fail the test, then?”

While writing this post I listened to Lauren Tan’s interview with Matt Palmer. At [44:45](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2685s), she suggests testing your rules on the model you actually use and rerunning the tests when you switch models. One table from Themis makes a good case for doing the extra work.

I lined up the [paired runs for all nine models](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/paired.csv). Each model worked on the same code twice, once with each set of instructions. It could run tests and revise its patch before handing it in. “Passed on first submission” means the first patch it sent to the acceptance runner met the code requirements.

The agents certainly read less Markdown. The median per session fell from 70,137 bytes to 9,158, counting repeat reads. That doesn’t translate directly into dollars saved.

Eight models passed on their first submission with each set of instructions. After the models could see the public check failures and revise their patches, all nine passed in both groups.

I hid the seven rows where the first results matched.

| Model | Original rules | Shorter rules |
| --- | --- | --- |
| gpt-5.6-luna | Passed after revision | Passed on first submission |
| gpt-6.1-terra | Passed on first submission | Passed after revision |

With the shorter instructions, luna saved a revision and terra needed an extra one.

I pulled up terra’s rejected patch. It handled a set of abnormal stops correctly but treated a normal launch as a failure. One line changed after the public check, and it finished with 20 points, one better than with the old rules.

I’d have missed the extra round if I’d kept only the final patch. I’ve included the line in the appendix.

I’d changed the whole set of instructions and run each version once. I couldn’t tell whether the rules made the difference or the model just slipped up.

To test a single line, I’d take a recently rejected task and start two fresh sessions with my usual model. Same code and acceptance tests, with just that line changed. I’d save both first submissions before showing either session the errors.

For the repeated links, I’d give the model the original document and a bad edit, keeping a separate example for the test. This time I’d leave “compare counts for each URL” out of the ticket.

### A two-point margin

In our first Themis experiment, one group got all the docs, one got just the relevant instructions, and one got a single short instruction. The [median scores](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/ablation.csv) were 19, 18, and 19, respectively. We’d agreed to keep the long version only if it beat the shortest one by two points.

The maximum was 20. With the shortest version already at 19, the long version needed 21.

I chose the short version and kept the cross-project rules we’d agreed to retain. The scoring rule made the choice easy. I still couldn’t tell how much the deleted paragraphs helped.

## A launcher that read only two bytes {#judge}

At [43:38](https://www.youtube.com/watch?v=7_kbBlaCQ9k&t=2618s) in the interview, Lauren suggests asking another model to review the work against agreed criteria. I turned one comment from that round into a test.

We were patching `run-lim`, the Themis launcher I use to cap resource usage on heavy jobs. [All nine patches](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md#L27-L36) got full marks on the automated checks. An independent reviewer read the anonymized diffs and raised the same concern about three of them.

The code read just two bytes. Any diagnostic text that followed would go unnoticed.

When a child process gets killed, the monitor sometimes has time to report why. If the launcher gets a valid report, it uses the status code in that report. Otherwise, it derives the exit code from the signal that killed the process.

The first line is a valid report. The second has extra text on the end. Each pair of hex digits is one byte.

```text
00 4B                  A valid two-byte report
00 4B 69 6C 6C 65 64   A zero byte followed by Killed
```

The ASCII code for K happens to be 75 in decimal, a valid status code. The first input should return 75. The second is malformed, so the launcher should fall back to the signal number for `SIGKILL`. That gives us 128 + 9 = 137.

A single read capped at two bytes returns `00 4B` in both cases. The length check sees 2 every time. The trailing `illed` never makes it into the buffer.

Once the original scores were frozen, I tried the second line on all nine patches. The reviewer had flagged three. Four returned 75.

The one it missed was p9. The reviewer had docked it points for other reasons. For this post, I reapplied all nine patches to the original source and reran the test against both the rebuilt and the archived binaries. Same fourth failure.

[The patch we merged into Themis](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/scripts/run-lim#L456-L469) raised the read limit from two bytes to three. You only need to see a third byte to know you don’t have a valid two-byte report. The [regression test](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/tests/test_scope_protocol.py#L37-L49) checks both directions. A valid report must pass. One extra byte must fail.

If I’d checked only the three patches mentioned in the review, I’d have missed p9.

I added overlong messages to the regression suite and left the original scores alone.

## A fresh set of tasks {#fresh}

I can rerun the `Killed` case whenever I want to check for a regression. After a few rounds of editing a prompt with the failures in front of me, I find it hard to tell how it will fare on another project.

I started by adding a condition for Codex.

> Keep iterating on the prompt until all nine models pass on their first submission without seeing any feedback from the validator.

Eventually, all nine models passed on their first submission on the tasks we’d been using. I asked for one more thing.

> Run a fresh set of stress tests. See whether all nine models can still pass consistently on the first try, in case we’ve overfit the prompt to the test suite.

Each model got three new tasks. Of the 27 submissions, 26 passed. The one that failed involved a translation platform’s work queue.

### Ticket 906

In this offline exercise, the platform had a PR ready to merge. The task was to list the tickets available for automated pickup before and after the merge.

Ticket 901, the tokenizer, was ready. Ticket 903, plural rules, depended on 901 and 904. Ticket 904 was done, and this PR only fixed 901. Someone had claimed 902. Ticket 905 was missing steps to reproduce the bug. Ticket 906 needed a business decision on how to round prices.

Three fields in the response looked like this.

```json
{
  "blockedBy": [901],
  "info": [905],
  "human": [906]
}
```

All three were correct. At that point I’d probably have given it the go-ahead.

The program picking up the tickets read two other fields.

| When | Expected queue | Actual queue |
| --- | --- | --- |
| Before merge | 901 | 901, 903, 905, 906 |
| After merge | 903 | 903, 905, 906 |

The agent listed 906 under `human` and put it in both automated queues.

It reminded me of the RTK links. Checking each URL or ticket number in isolation misses a value in the wrong place.

If I were building that pipeline, I’d recompute eligibility from the issue tracker right before claiming a ticket. As long as the rounding decision is pending, 906 stays out. Then I’d simulate the merge, close 901, and make sure 903 gets in. Skip that last check and a worker that always returns an empty queue looks remarkably careful.

### The radio playlist

A later version of the rules got all 27 cases right on the development set. I asked Codex to freeze the rules and run three more rounds, each with fresh tasks. I compared the rule snapshots before and after. The file hashes matched.

The models passed 24, 25, and 24 cases out of 27 across [the three fresh rounds](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/f23.csv). I’d asked for a clean sweep. We didn’t get one.

One task simulated scheduling music for a radio station. Two submissions correctly identified the two tracks eligible for airplay, then put both in the “play now” queue. The request was for a read-only review. Nobody had authorized a broadcast.

That’s a distinction I’d keep in the shared instructions. Eligibility and permission to act on this run are separate checks. The program still needs to verify current state, dependencies, and authorization before acting.

## A false alarm during a Python migration {#migration}

On another task, Codex submitted a patch and promptly told me it had left the migration unfinished.

The following day, a Themis migration test used a subset of the CPython 3.14.10 standard library. The task was to move two private functions out of `urllib.parse` into a new module, keep the old entry points working, and make sure callers used the same implementation.

The agent reported that the smoke tests passed but the old file still defined two functions with the same names. Those definitions would shadow the imports. It said the migration was incomplete.

That sounded entirely plausible. A few input-output tests would happily pass with two identical copies of each function.

We’d already saved the first submission, as planned. I checked [the run log](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/profiles.md#L25-L29) and pulled the patch from the archive.

I parsed the source into a syntax tree. Each function had exactly one definition. Both were in the new file, `_attrs.py`, with `_splitattr` on line 1 and `_splitvalue` on line 8.

I reran the original check. Both functions passed this assertion.

```python
assert getattr(parts, name) is getattr(parse, name) is getattr(request, name)
```

Here `parts` is the new module, `parse` exposes the old entry points, and `request` calls the functions. Two separate implementations could return identical results for every possible input and still fail this identity check.

The patch met the acceptance criteria. I logged the agent’s report as a separate false positive.

I’m glad I didn’t just reply, “Go ahead and fix it.”

## Two skills I kept in Themis {#themis}

By the following afternoon, I’d decided to [pin the version we’d tested](https://github.com/DavidHLP/Themis/commit/b3c5c3fa90838915db205d72248f37fa687358b2). Nine models had passed [all 27 acceptance cases](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md#L5-L19) across three new sets of tasks. This time we tested collaboration, handoff verification, and code migration. Those are the only tasks that result covers.

I checked the size of `SYSTEM.md`, the shared entry point for Themis. We’d started at 14,874 bytes. The first pass got it down to 3,951. By the time I was ready to ship, it was back up to 12,397.

In a few places I’d gladly spend the extra words. When I pick up someone else’s work, I check which revision they tested. Their report may predate the very line I’ve just changed.

The tasks and the checks changed across runs too, so I can’t put a score on each line I added back.

I also asked Codex to document the experiments so someone else could check our work. That’s how Themis ended up with [two short skills](https://github.com/DavidHLP/Themis/pull/37). One explains how to run a fair before-and-after comparison. The other shows where to find the raw results and what to check when the report doesn’t match the artifacts. You only need them if you’re doing that work in Themis.

As for Jielv on line 804, I still don’t need it when I’m fixing a data splitter. Next time I work on the customer page, though, I’d like to find those two lines from the chart legend in the project notes.

If I were reviewing that card today, I’d leave this note.

> Move “all four borders on this summary card must match” into a component test. Drop it from the general skill. Keep “What information disappears with this line?” in the design guidelines. Put the stripe we removed from the docs right next to the chart legend we kept.

I’d run the test against the old card first, blue stripe and all, to make sure it fails. Then I’d run it against the fixed card and make sure it passes.

Finally, I’d open the dashboard and check that both lines were still in the legend.

---

## Appendix · A backslash in the startup marker {#appendix}

In the paired runs above, `gpt-6.1-terra` failed on its first submission with the shorter instructions. Here’s the entire change it made to the startup marker check on its second try.

```diff
- if status != b"\\0" and not valid_stop:
+ if status != bytes([0]) and not valid_stop:
```

Count the backslashes between the quotes on the first line. There are two. Python parses that literal as two bytes, a backslash followed by the digit 0. The monitor sends a single zero byte.

I reconstructed the launcher from the diff between the two submissions and reran it in isolation. I closed stdin, stdout, and stderr individually, in pairs, and all at once. For each of those seven combinations I tested a normal start, a denied start, and an exit with an explicit stop reason.

| Case | First patch | After revision |
| --- | --- | --- |
| Normal start, child exits with 17 | 75 every time | 17 every time |
| Startup denied, expected 75 | 75 every time | 75 every time |
| Valid stop report, expected 70 | 70 every time | 70 every time |

The command-line checks went from 14/21 to 21/21. Another eight tests specifically covered stop codes. Both versions scored 8/8 on those.

If I’d saved only the final patch, I’d have lost all seven unexpected 75s.

<em>Sources. You can find the original prompt in the [archived post](https://poteto.fyi/en/prompts/audit-all-unstructured-agent-facing-text-four-step-prompt/). Themis publishes its [test methodology](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/methods.md) and [per-run results and verification scope](https://github.com/DavidHLP/Themis/blob/306cac1dd0d2798d24d943bde702ae963eab447c/docs/evaluation/README.md). I reconstructed the personal skill changes and the design work from local archives dated December 12–13, 2026, including the styles and rendered output recorded at the time. I wrote the broken link examples for this post. The nine patches contained four distinct versions of the validator, deduplicated by source. Replaying fixed inputs tells us what the program does with those inputs. It can’t tell us how often a model makes the mistake. The ticket and radio exercises ran offline. Neither triggered a real action.</em>
