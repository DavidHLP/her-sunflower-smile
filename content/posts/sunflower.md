---
title: "删掉一条给 AI 的规则之前，先问它保住了什么"
date: "2026-12-17"
topics: [ai-tools, testing]
description: "我清空了个人的 Codex 技能目录，当晚却又让 Codex 往其中一份设计规范里加了一条。从一条蓝边、两个被对调的链接和一张被误放的工单出发，聊聊给 AI 的规则为什么会越积越多，以及删之前该问什么。"
titleEn: "Before deleting a rule written for AI, ask what it protects"
descriptionEn: "I cleared out my personal Codex skills directory, then asked Codex that same evening to add a rule to one of those skills. Starting from a blue stripe, two swapped links and a misplaced ticket, this looks at why instructions for AI keep piling up, and what to ask before removing one."
deck: "一条检查脚本没发现的蓝边，让我重新想了一遍：给 AI 写的规则，哪些该留，哪些该删，以及怎么判断。"
deckEn: "A blue stripe that the design check never flagged made me rethink which rules written for AI to keep, which to delete, and how to tell the difference."
updated: "2027-01-02"
feedId: "urn:uuid:cf6351da-cef1-580a-907c-601c2b2ba150"
toc:
  start: ["一条蓝边", "A blue stripe"]
  lost: ["移除这条线，会丢失什么信息", "What information is lost if this line goes"]
  bloat: ["给 AI 的规则，为什么会越积越多", "Why rules written for AI keep piling up"]
  green: ["检查通过了，结果为什么还是错的", "Why the result can be wrong after the check passes"]
  authorized: ["符合条件，不等于获准执行", "Eligible is not the same as authorized"]
  readers: ["删东西之前，先弄清楚谁在读它", "Before deleting, find out who reads it"]
  asking: ["我会怎么决定一条规则的去留", "How I decide whether a rule stays"]
---

2026 年 12 月 12 日中午，我把个人目录下的 Codex 技能入口全部清掉了。当天晚上，我又让 Codex 往其中一份设计规范里新加了一条。

那天晚上我在看一批后台页面。设计检查脚本扫完所有文件，报了零个问题。可一打开客户详情页，摘要卡片顶上那条 4 像素厚的蓝边还是特别扎眼。

```css
.profile { border-block-start: 4px solid var(--accent) }
```

我把卡片改好，顺手给 Codex 发了句话：这个也要写到技能的设计规范里，再检查其他模板有没有类似的问题。后来翻当天的变更清单，被改的正是「界律」的技能入口，而客户详情页用的就是它的模板。

中午清掉的只是我本机全局目录里的入口，项目仓库里那份规范一直都在。平时改个 Python 脚本，确实用不着它。可碰上这种蓝边，我不想下次还得再改一遍。

如果你也维护着一批给 AI 看的技能、提示词或规则文件，大概也遇到过这种来回：觉得它们太多、太杂，想删；删完之后，又在某个具体问题上发现少了点什么，再加回来。我想从这条蓝边出发，聊聊这个来回背后的几件事。

## 移除这条线，会丢失什么信息 {#lost}

卡片上的蓝边很好处理。删掉那一行 CSS，底下原本那圈浅灰细框就露出来了，四条边重新变得一样粗。

真正花时间的，是我那句话的后半截：去其他模板里找类似的问题。

文档中心也有一条竖线，贴在一段说明文字左侧。那段话只是提醒读者，示例里的产品是虚构的，只是被套进了引用块。改回普通段落，这条线也就没了。

到了经营看板，又找到两条线，一条实线，一条虚线。它们是折线图的图例。真删了，谁也分不清哪条曲线对应哪个标签。

当晚 Codex 另写了一个脚本，专门扫描不对称的粗边框和细长的装饰线。那两条图例果然也进了名单。这份清单省了我逐页点开的时间，但幸好没有直接接进持续集成当作卡点。否则修完一张卡片，我还得想办法给图例开绿灯。

最后，项目设计规范里只补了一句：

> [!quote] 移除这条线会丢失什么信息？

卡片四边是否一致，浏览器一查就清楚。换个地方，同样一根线可能代表键盘焦点、当前页签，或者加载进度。**一条规则如果只描述了「不要什么」，却没说「为什么」，执行它的人和 Agent 都会把长得像的东西一起处理掉。**

至于加了这句话之后，Codex 以后会不会少画蓝边，我还没做过对照。

## 给 AI 的规则，为什么会越积越多 {#bloat}

把时间拨回那天中午。我用 Lauren Tan 的[四步审计提示词](https://x.com/poteto/status/2128595523787431957)，一边清查个人技能目录，一边审计 [Themis](https://github.com/DavidHLP/Themis)。Themis 是我给各个项目里的编程助手定的一套共用规则，管它们能动哪些文件、什么时候能发版、测试占用太多资源时该怎么办。

她的思路很干脆。把写给 AI 看的文字都拉出来：单纯复述代码逻辑的，删掉；能交给类型系统、测试或检查脚本兜底的，先写成自动检查；剩下确实需要判断的规则，拿真实任务做对比，事先定好门槛，够格才留。

最后一步我早就想试。手头的说明文档里，不少规矩读起来都挺有道理，可真要举例说明少了它会出什么问题，我常常答不上来。

我挑了两个本来就要修的真实 bug。一个是数据拆分脚本，预览模式显示拆出零条记录，实际运行却有一堆数据。另一个是 Markdown 压缩工具，原文里出现两次的同一个网址，压缩后少了一次，校验却照样通过。

同一个模型在三套配置下做这两道题：带上全部本地技能，只带两份相关的短指南，或者完全不带本地技能。结果三套都拿到了满分。按事先定好的规则，打平就留最短的。

回头看，这个结果并不奇怪。拿两道后端小 bug 去考一份卡片设计规范，本来就考不到它。界律在运行时的技能名单里，但几次修复中，模型一次也没有真正读过它的正文。**一次测试没发现某条规则有用，不等于这条规则没用，只说明这道题没用到它。**

这也是规则越积越多的原因之一。每条规则大多是在某次出问题之后加上的。加上它的成本很低，删掉它的风险却说不清楚，因为没人知道下一次会遇到什么任务。于是最安全的做法，看起来总是再加一条。

第二天，我又装上了 Anthropic 官方的一套技能，覆盖 PDF、表格、演示文稿、前端设计和网页测试。它们和前一天撤掉的那些没有一个重名。但名字不同，不代表功能不重叠。那天我只确认了两个客户端都能识别它们，至于处理表格的那个好不好用，要等真的需要做报表时才知道。

规则的膨胀不只来自舍不得删，也来自不断往里加新的东西，而每一次加入时，都很少回头看它和已有的规则是什么关系。

## 检查通过了，结果为什么还是错的 {#green}

压缩工具那个 bug，表面上已经修好了。旧版用集合存网址，原文里的链接顺序是 A B A，压缩后变成 A B B，两边的集合完全一样，校验自然看不出问题。修复之后，少掉一次出现的网址会被拦下来。

可是我把「安装」和「卸载」两个链接指向的地址对调，链接文字不动，修复后的校验依然放行。每个网址出现的次数都没变，只是读者点「安装」，会跳到卸载页。

后来又遇到两个类似的情况。

Themis 旧版 README 的一张表里，有两个链接都叫 RTK。一个指向工具仓库，一个指向项目里的用法指南，读者靠表头区分它们。把两个地址对调，页面上看起来还是左右两个 RTK，但点「项目指南」，进的是 GitHub 仓库。就算同时核对链接文字和地址，也发现不了，因为两边的配对完全一样。

界律的页面模板接入指南里，也有两个链接都叫 TSX，都在 React 列，一个对应客户列表，一个对应合同表单。互换之后，想做客户列表的人会拷回合同表单的模板。两个文件都真实存在，死链检查也抓不到。

这几个例子的共同点是，**检查核对的是它被要求核对的东西，而读者依赖的，往往是这些东西之间的关系。** 链接文字没变，地址的集合也没变，变的是谁对应谁。

检查越严格，也不一定越好。我把「安装」改成「安装指南」，地址完全没动，加上文字核对的版本就把它拦了下来。翻译表头、调整行名，也会遇到同样的问题。

所以实际干活时，我会按情况选办法。如果只是想精简说明，就把导航表锁住，只让工具改旁边的文字。如果表格里的名字是固定约定，就直接在测试里写明某个单元格应该指向哪个文件。如果这些名字平时也会改，就让工具先给出改动对比，人确认之后再写入。

## 符合条件，不等于获准执行 {#authorized}

后来有一版规则，在已经用过的题目上全部通过。我把它固定下来，换了几轮没见过的新题，没有一轮全部通过。

其中有一道电台排播的模拟题。两份答卷准确算出了哪两首歌符合播出条件，转头却把它们放进了「立即播放」列表。题目只要求做只读排查，没有人授权开播。

另一道是工单题。906 号工单在等业务方拍板，答卷也把它归进了需要人工处理的一类，可它同时又出现在自动领取的队列里。单独看每个工单号都没错，错的是它被放进了不该在的地方。

这和链接被对调是同一个问题。每一项单独看都成立，放在一起的关系却错了。

所以 Themis 的共用规则里，我愿意保留这样一句话：把「符合条件」和「当前获准执行」分开。真要动手之前，重新确认最新状态、前置条件和授权记录。

还有一次，Codex 交完一份代码迁移，自己说没迁干净，旧文件里还留着同名定义。我打开代码一看，那两个函数其实各只定义了一次，验收也通过了。幸好当时没有顺口回一句「那你再修修」。**Agent 对自己结果的评价，不管是说没问题，还是说有问题，都需要另外核对。**

## 删东西之前，先弄清楚谁在读它 {#readers}

清理技能目录时，Codex 提醒了我一件事：助手启动时会批量扫描很多文件，如果只看文件被打开的次数，几乎每个文件都显得不可缺少。于是我把启动时的扫描，和做任务时真正返回给模型的内容分开来看。

结果差距很大。启动时扫过的文本有很多，干活过程中真正交给模型的，只来自其中很少几份。剩下的里面，还有一些 Markdown 根本不是给模型看的，而是其他脚本的输入。

其中一份写着允许导入哪些模块的清单。有个检查器会先找到里面的一个固定标题，再往下读几段代码块。如果精简配置时把这份文档删掉，检查器会直接失败。我还试着只改了那个标题的措辞，下面的清单一个字没动，检查器同样失败了。

对这个脚本来说，标题本身就是接口的一部分。

这件事让我意识到，**一份写给 AI 的文件，读者不一定只有 AI。** 删掉它之前，要先弄清楚还有谁在读它，以及它们依赖的是内容，还是某个看起来无关紧要的格式。最后留在机器上的版本里，这些给程序读的文件一份也没删。

## 我会怎么决定一条规则的去留 {#asking}

到第二天下午，我把 Themis 的这个版本定了下来。回头看共用入口文件的大小，最初一轮瘦身之后明显变小，到定稿时又涨回去了不少。

有些地方确实宁可多写两句。比如接手别人的排查结论时，先确认对方检查的是哪个版本。报告里说的可能是同一个问题，检查的却是你改动之前的代码。

我没法精确说出后来加回去的每句话各有多少作用。但经过这两天，我判断一条规则时，会按下面的顺序问。

| 这条规则或内容的情况 | 我会怎么处理 |
| --- | --- |
| 只是在复述代码或报错已经说清楚的事 | 删掉重复的解释，需要时指向实现 |
| 提出了明确要求，而且检查能拦住错的、放过相似但正确的 | 把正反两种例子写进测试，从通用规则里撤下 |
| 记录了一次具体的取舍，比如蓝边和图例的区别 | 留在项目规范里，并写清楚为什么 |
| 涉及覆盖文件、发版、替人做决定这类难以撤回的操作 | 保留边界，动手前重新确认状态和授权 |
| 看起来是写给 AI 的，其实被脚本当作输入 | 先确认谁在读它，再决定能不能动 |

这张表也有局限。如果一时找不到一个能说明问题的例子，我不会急着删，而是等下次真的遇到，再把那次记录下来。反过来，如果一条提醒每次都被检查兜住了，但我还是经常要为同一个问题返工，那它可能仍然值得留着。

回到开头那条蓝边。它没有被检查脚本发现，却让我在一份刚被清掉入口的设计规范里，补回了一句话。那句话没有告诉 Codex 不要画什么，只是让它在动手之前先问：移除这条线，会丢失什么信息。

我觉得，这也是整理给 AI 的规则时最值得留下的习惯。不管是一条线、一条规则，还是一整个技能，先问清楚它在保护什么，再决定它该不该留下。

<!-- English -->

At noon on December 12, 2026, I cleared every Codex skill entry out of my personal directory. That same evening, I asked Codex to add a new rule to one of those skills.

That evening I was reviewing a batch of admin pages. The design check scanned every file and reported zero problems. Then I opened the customer detail page, and the 4-pixel blue stripe across the top of the summary card was hard to miss.

```css
.profile { border-block-start: 4px solid var(--accent) }
```

After fixing the card, I sent Codex a message: add this to the design guidelines in the skills, and check the other templates for the same problem. When I looked through that day's changelog later, the file that changed was the entry for the Jielv skill, and the customer detail page uses its template.

At noon I had only removed the entries from my personal global directory. The guidelines in the project repository were still there. I don't need them when fixing a Python script. But with a stripe like this, I didn't want to fix the same thing twice.

If you maintain a set of skills, prompts, or rule files written for AI, you have probably been through this back and forth. They feel like too many, so you delete some. Then a specific problem shows that something is missing, and you add it back. Starting from this blue stripe, I want to talk about a few things behind that back and forth.

## What information is lost if this line goes {#lost}

The stripe on the card was easy to fix. Once that line of CSS was gone, the thin gray border underneath showed through, and all four sides were the same width again.

The part that took time was the second half of my message: looking for similar problems in the other templates.

The docs site had a vertical line along the left side of a note. The note only told readers that the sample product was fictional, but it had been marked up as a blockquote. Turning it back into a plain paragraph removed the line.

On the business dashboard, there were two more lines, one solid and one dashed. They were the legend of a line chart. Delete them, and nobody could tell which curve belonged to which label.

That evening Codex wrote another script to scan for uneven thick borders and thin decorative lines. The two legend lines ended up on the list too. The list saved me from opening pages one by one, but I'm glad it wasn't wired into CI as a gate. Otherwise, after fixing one card, I would have had to find a way to let the legend through.

In the end, the project design guidelines gained a single sentence:

> [!quote] What information is lost if this line is removed?

Whether a card's four sides match is easy for a browser to check. Somewhere else, the same line might mark keyboard focus, the current tab, or loading progress. **If a rule only says what not to do, and never says why, both people and agents following it will sweep up everything that looks similar.**

Whether Codex draws fewer blue stripes after that sentence was added, I haven't tested.

## Why rules written for AI keep piling up {#bloat}

Back to noon that day. Using Lauren Tan's [four-step audit prompt](https://x.com/poteto/status/2128595523787431957), I reviewed my personal skills directory and, separately, [Themis](https://github.com/DavidHLP/Themis). Themis is the shared set of rules I wrote for coding assistants across projects: which files they may touch, when they may release, and what to do when tests use too many resources.

Her approach is direct. Gather all the text written for AI. Delete what merely restates the code. Where the type system, tests, or a check script can cover a rule, turn it into an automated check first. For the rules that really need judgment, compare them on real tasks, set the bar in advance, and keep only what clears it.

That last step was one I had wanted to try for a while. Many rules in my instruction files sounded reasonable, but when I tried to give an example of what would go wrong without one, I often couldn't.

I picked two real bugs that needed fixing anyway. One was a data-splitting script whose preview mode reported zero records while an actual run produced many. The other was a Markdown compression tool: a URL that appeared twice in the original appeared only once after compression, and the validator still passed it.

The same model solved both tasks under three setups: with all local skills, with only two short relevant guides, or with no local skills at all. All three got full marks. By the rule set in advance, a tie meant keeping the shortest.

Looking back, that result isn't surprising. Two small backend bugs were never going to exercise a card design guideline. Jielv was on the list of skills available at runtime, but across those fixes the model never actually read its contents. **A test that doesn't show a rule helping doesn't mean the rule is useless. It only means this task didn't need it.**

This is one reason rules keep piling up. Most rules are added after something went wrong. Adding one is cheap, but the risk of removing one is hard to see, because nobody knows what the next task will be. So the safest move always seems to be adding one more.

The next day I installed a set of official Anthropic skills covering PDFs, spreadsheets, slides, frontend design, and web testing. None of them shared a name with the ones removed the day before. But different names don't mean the functions don't overlap. That day I only confirmed that two clients could find them. Whether the spreadsheet skill is any good will have to wait until I actually need to produce a report.

Rules grow not only because we hesitate to delete, but because new ones keep being added, and each addition rarely comes with a look at how it relates to what is already there.

## Why the result can be wrong after the check passes {#green}

On the surface, the compression tool bug was fixed. The old version stored URLs in a set. If the links in the original were ordered A B A and the compressed version had A B B, both sets were identical, so the validator saw nothing wrong. After the fix, a URL that lost one occurrence was caught.

But when I swapped the addresses behind the "Install" and "Uninstall" links and left the link text alone, the fixed validator still let it through. Each URL appeared the same number of times. A reader clicking "Install" would land on the uninstall page.

Two similar cases came up later.

A table in an older Themis README had two links both labeled RTK. One pointed to the tool's repository, the other to a usage guide in the project, and readers told them apart by the column headers. Swap the two addresses, and the page still shows two RTK links side by side, but clicking the project guide opens the GitHub repository. Even checking link text together with its address misses this, because the pairs are exactly the same.

The page template guide in Jielv had two links both labeled TSX, both in the React column, one for the customer list and one for the contract form. Swap them, and someone building a customer list copies the contract form template. Both files exist, so even a broken-link check won't catch it.

What these cases share: **a check verifies what it was told to verify, while readers often depend on the relationships between those things.** The link text didn't change, and the set of addresses didn't change. What changed was which one points to which.

A stricter check isn't always better either. I changed "Install" to "Installation guide" without touching the address, and the version that also checked link text rejected it. Translating a header or renaming a row runs into the same problem.

So in practice, I choose based on the situation. If the goal is only to shorten explanations, lock the navigation tables and let the tool edit only the surrounding text. If the names in a table are fixed conventions, write into the test which file a given cell should point to. If those names change in normal work, have the tool produce a diff first, and write only after a person confirms it.

## Eligible is not the same as authorized {#authorized}

Later, one version of the rules passed every task it had already seen. I froze it and tried several rounds of new tasks it hadn't seen. It never passed all of them.

One was a simulated radio scheduling task. Two answers correctly worked out which two songs were eligible to air, then put them into the "play now" list. The task only asked for a read-only check. Nobody had authorized playback.

Another was a ticket task. Ticket 906 was waiting for a business decision, and the answer did put it in the group that needs a person. But it also appeared in the queues for automatic pickup. Each ticket number was correct on its own. The mistake was where it had been placed.

This is the same problem as the swapped links. Each item is right by itself, but the relationship between them is wrong.

So in the shared Themis rules, there is one sentence I'm glad to keep: separate "eligible" from "currently authorized." Before acting, check the latest state, the prerequisites, and the authorization again.

Another time, Codex finished a code migration and said itself that the job wasn't clean, because the old file still had definitions with the same names. When I opened the code, each of the two functions was defined only once, and the acceptance check passed. I'm glad I didn't casually reply, "Then fix it again." **An agent's judgment of its own result, whether it says the work is fine or says it isn't, needs to be checked separately.**

## Before deleting, find out who reads it {#readers}

While cleaning up the skills directory, Codex pointed something out. An assistant scans many files in bulk at startup, and if you only count how often a file is opened, almost every file looks indispensable. So I separated the startup scan from what tools actually returned to the model while doing a task.

The gap was large. Many texts were scanned at startup, but what was actually handed to the model during the work came from only a few of them. Among the rest, some Markdown files weren't meant for the model at all. They were input for other scripts.

One of them listed which modules were allowed to be imported. A checker first looks for a fixed heading in that file, then reads the code blocks below it. If that document were removed while slimming down the setup, the checker would fail outright. I also tried changing only the wording of that heading, leaving the list below untouched, and the checker failed again.

For that script, the heading itself is part of the interface.

This made me realize that **a file written for AI may not be read only by AI.** Before deleting it, find out who else reads it, and whether they depend on the content or on some format that looks unimportant. In the version that stayed on my machine, none of these files read by programs were deleted.

## How I decide whether a rule stays {#asking}

By the afternoon of the second day, I settled on this version of Themis. Looking back at the size of the shared entry file, it shrank noticeably after the first round of trimming, and had grown back considerably by the time I finalized it.

Some places really are worth a few extra words. For example, when picking up someone else's investigation, first confirm which version they checked. The report may discuss the same problem, but against code from before your change.

I can't say exactly how much each sentence added back is worth. But after those two days, this is the order in which I ask questions when judging a rule.

| The rule or content | What I would do |
| --- | --- |
| It only restates what the code or error message already makes clear | Delete the repeated explanation and point to the implementation when needed |
| It states a clear requirement, and a check can reject wrong cases while accepting similar correct ones | Put both kinds of examples into tests and remove it from the general rules |
| It records a specific tradeoff, like the difference between the blue stripe and the legend | Keep it in the project guidelines, with the reason |
| It involves hard-to-undo actions such as overwriting files, releasing, or deciding for someone | Keep the boundary, and recheck state and authorization before acting |
| It looks like it was written for AI, but a script reads it as input | Find out who reads it before deciding whether it can change |

This table has limits too. If I can't find an example that shows the problem for now, I won't rush to delete. I'll wait until it actually comes up, and keep a record of that time. On the other hand, if a reminder is always backed up by a check, but I still keep redoing work on the same problem, it may still be worth keeping.

Back to the blue stripe at the beginning. The design check didn't catch it, yet it led me to add one sentence back to a design guideline whose entry had just been cleared away. That sentence doesn't tell Codex what not to draw. It only asks it, before acting, what information is lost if this line is removed.

I think that is the habit most worth keeping when sorting out rules written for AI. Whether it's a line, a rule, or an entire skill, first find out what it protects, and then decide whether it stays.
