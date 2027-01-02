---
title: "给 AI 用的电脑，不该照着别人的系统抄"
date: "2027-01-01"
topics: [ai-tools, testing]
description: "看完 Theo 的 T3 OS，我拿两台旧笔记本试着照搬。从这次折腾里，我更想聊的是：为 Agent 设计的环境和为人设计的环境为什么几乎相反，以及借别人的方案时，到底该借什么。"
titleEn: "A computer built for agents isn't one you should copy"
descriptionEn: "After watching Theo's T3 OS video, I tried borrowing it for two old laptops. What stayed with me is why an environment built for agents is almost the opposite of one built for people, and what is actually worth borrowing from someone else's setup."
deck: "两台旧笔记本，一套为 Agent 打造的系统，和一个测试全绿却藏着严重问题的仓库。我想从这里聊到更普遍的事。"
deckEn: "Two old laptops, an operating system built for agents, and a repo whose tests all passed while serious bugs sat inside. I want to use them to talk about something broader."
feedId: "urn:uuid:9b4e2f7c-3a18-4d6e-8c51-2f9a7d3e6b14"
toc:
  start: ["两台旧笔记本", "Two old laptops"]
  opposite: ["为 Agent 设计的环境，为什么和给人用的几乎相反", "Why an environment for agents is almost the opposite of one for people"]
  copying: ["照搬别人的默认值，会在哪里失效", "Where copying someone else's defaults breaks"]
  green: ["测试全绿，为什么不等于做对了", "Why green tests don't mean the work is right"]
  deletion: ["Agent 擅长加东西，删东西要靠人", "Agents add things well. Deleting takes a person"]
  borrowing: ["在 Agent 时代，借别人的方案该借什么", "What to borrow from someone else's setup in the agent era"]
---

两台旧笔记本一直插着电，电源策略却都停在省电模式。启动分区一块用了 83%，另一块用了 78%。其中一台跑 `nvidia-smi`，说找不到显卡，可它那块 RTX 2060 一直醒着，待机温度 54°C。

同一天，我看完了 Theo 讲 [T3 OS](https://github.com/pingdotgg/t3os) 的视频。他做了一套给 Claude 和 Codex 用的系统，开头却说，这里面几乎没有一样是他愿意装在自己日常电脑上的。它不是给他用的，也不是给你用的，是给 Agent 用的。

这套方案很诱人。拿一个 U 盘，把闲置电脑清空重装，关掉磁盘加密，放开权限，崩溃了自动重启，把 CPU 从省电拉到高性能，一台没人看着也能一直干活的 Agent 专用机就出来了。

如果你手里也有一两台闲置机器，想交给 AI 长期跑任务，很容易冒出一个念头：照着这套现成的方案装一遍。我也这么想过。后来真正留下来的东西，和我一开始想抄的那些，几乎不是同一批。

## 为 Agent 设计的环境，为什么和给人用的几乎相反 {#opposite}

Theo 在视频里讲了一个很有意思的观察。他自己更喜欢 zsh，但 Agent 在 zsh 下经常按 bash 的习惯写命令，报错里有相当一部分是这么来的。Omarchy 作为一台你自己天天用的 Linux 笔记本，体验很好；可如果这台机器只是塞在柜子里给 Agent 用，它就不是最好的选择。

换句话说，一个环境对人好不好，和对 Agent 好不好，是两件事。

人用电脑，在乎的是顺手、好看、安全、出了事能退回去。Agent 用电脑，在乎的是别卡住：别睡着，别弹出一个要人输入的密码，别因为权限拦一下就停下来问，别让几个并行任务抢同一个屏幕。

所以 T3 OS 里那些看起来激进的决定，放回它的前提里都能理解。它假设机器是便宜的迷你主机，放在没人碰的地方，磁盘上主要是代码，不需要加密，出了问题最好自己重启，而不是等人来救。

这也是为什么 Theo 自己劝人别装。他在视频最后给的建议不是照着搭一套，而是把仓库指给你的 Agent，让它看看这个系统做了什么，和你现在的配置有什么不同，再根据你自己的使用记录，挑出能改善的地方。

我一开始记住的是前面那些具体做法，后来才意识到，真正值得带走的是最后这段话。

## 照搬别人的默认值，会在哪里失效 {#copying}

我的两台笔记本，刚好落在 T3 OS 自己写明没测过的那一类里。它们散热一般，根分区开了全盘加密，也没有配置自动解锁。

先说高性能模式。在 Theo 的迷你主机上，默认的省电策略让 CPU 只发挥出一半性能，切到高性能是对的。在散热一般的笔记本上，把功耗拉满，换来的往往不是稳定的速度，而是降频和风扇噪音。

更有意思的是，其中一台发热的真正原因，根本不在电源策略。那块独显的驱动初始化失败了，它既干不了活，也进不了省电状态，只能一直醒着发热。我没有动电源策略，只把这块用不上的独显关掉，温度就降了下来。

如果当时只是照着「专用机要开高性能」去改，我会在一个不是原因的地方使劲，真正的原因还留在那里。

再说自动重启。对一台没人看着、也没有加密的机器来说，崩溃后自己重启是优点。对我这两台加密笔记本来说，重启之后会停在输入密码的界面。一次小故障，会变成一台没人在旁边就永远起不来的机器。所以我关掉了休眠和合盖睡眠，但没有打开崩溃自动重启。

这两件事让我想到一个更普遍的规律：**别人的默认值，是他在自己的约束下做出的正确答案。约束一换，同一个答案可能就变成故障。**

这不只发生在操作系统上。别人分享的一套提示词、一个目录结构、一种工作流，背后都藏着他的机器、他的团队、他踩过的坑。我们看到的是结论，看不到那些前提。Agent 又很擅长执行一条写得很明确的配置，却不太会主动问：这条配置当初是为谁、在什么条件下成立的。

不重装，我也从 T3 OS 里拿走了几样东西，只是拿走的是思路，不是设置。

临时目录如果放在内存里，Agent 并行一多，就会把内存吃掉。把它放到磁盘上，是在给并行留余地。

一台机器上如果同时跑着常驻服务和一堆并行任务，不给 Agent 的服务设内存上限，一次失控的构建就可能把旁边的服务一起拖死。

还有一件更容易被忽略的事。我照着 T3 OS 的体检思路写了一个巡检脚本，第一次跑，就发现两台机器的 Tailscale 密钥都会在 2027 年 6 月 17 日过期。这种问题今天不会报错，它会在半年后机器突然连不上的时候出现。

这几件事的共同点是，它们回答的是 Agent 真正会制造的麻烦，而且不依赖「这台机器必须没有加密」这样的前提。

## 测试全绿，为什么不等于做对了 {#green}

后来我把这套配置整理成了公开仓库 [DOS](https://github.com/DavidHLP/DOS)。有一版提交推上去的时候，测试全部通过。按平时的习惯，到这里就可以说做完了。

我又请另一个模型做了一轮只读审查。结果是，这个测试全绿的仓库里，还有 3 个阻断级问题和 12 个高优先级问题。修完之后再审一轮，又找出了新的问题。

具体是哪个脚本、哪一行出了错，对读者来说不重要。重要的是这些问题的共同点。

检查程序只检查了它自己会走到的路。语法检查漏掉了后面的文件，却照样返回成功。脚本开头写了出错就停，可一旦这段逻辑被放进条件判断，出错也不会停，后面照样把密钥删掉。有一段兜底逻辑，只有在主板电池没电、时钟错乱时才会执行，开发机上从来没走到过，而它本身就是坏的。

**测试通过，说明的是「被测到的情况没出错」，不是「没被测到的情况也没问题」。** 这句话听起来像常识，但在 Agent 写代码的时候特别容易被忘掉。因为 Agent 写实现的同时，往往也在写测试，它很容易用自己理解的方式去验证自己的理解。两边一致，绿灯就亮了。

Theo 在另一个视频里讲过一件形状很像的事。他想把 T3 Code 的本地数据库缩小，找了好几个模型，最好的方案也只能省下一部分，还带着一堆妥协。模型倾向于压缩、保留、再加一点优化，不太愿意承认有些数据根本不该留。直到他加上测量，用真实的读取记录说明那些旧数据几乎没人再看，删除才被接受。

两次经历指向同一个地方：Agent 给出的「完成」，需要一个来自它之外的参照。可能是另一轮独立审查，可能是一次真实的测量，也可能只是你自己去看一眼机器现在到底是什么状态。

## Agent 擅长加东西，删东西要靠人 {#deletion}

DOS 公开之前，我做了几次减法。

一次是删掉了整层只服务于我自己网络习惯的代理和多路接入，只留一种远程方式。这些东西当初被加进来，是因为我自己的机器用得上。可对别人来说，每多一层，就多一处看不懂的故障。

一次是重写了 README。对照 T3 OS 的文档，我才发现自己之前写得太自信。新版把会清空磁盘这类破坏性操作放在最前面，并把已经在真机上做过的事，和还没做过的事分开写。裸机 U 盘安装这条路，仓库里有脚本，但当时还没有完整跑通过。测试通过，不能写成安装已经验证。

还有一次，是把「对标 T3 OS」的说法改成了致谢。借了别人的思路，写成竞争的姿态没有意义。

回头看，加东西几乎都是顺着 Agent 的惯性发生的：多一种网络方案，多一层兼容，多一段看起来周全的说明。删东西则需要有人站出来说，这个东西当初是为谁加的，现在还有谁需要它。

Theo 说，他过去十年在会议上也常做类似的事。他觉得一件事可以更简单，别人坚持说不行，他就去加一点数据收集，拿测量结果说话。这个办法对人有用，对 Agent 也有用。**在有测量之前，Agent 会很有把握地告诉你为什么不能删。**

## 在 Agent 时代，借别人的方案该借什么 {#borrowing}

每隔一段时间，就会有人公开一套很吸引人的配置：一个系统、一套提示词、一种让 Agent 更高效的工作流。看到的人第一反应往往是照着装。

我现在会换一种顺序。

先看自己手上的摩擦。我这边的摩擦是旧笔记本发热、加密盘不能随便重启、启动分区快满、临时目录占内存、服务没有内存上限。问题不是「我缺一个新系统」，而是这几件具体的事。

再把别人的方案当成一份对照清单，而不是一份施工图。可以像 Theo 建议的那样，把它交给 Agent，问它：这里的每一项，当初是在解决什么问题？我的环境里有这个问题吗？如果有，有没有一种不破坏我现有约束的做法？

最后把结果说老实。哪些在自己的机器上验证过，哪些只是写好了、测试过了，要分开讲。一份没在真机上跑过的安装流程，如果被写成已经可用，代价会由照着做的人来付。

如果你明天要处理的不是 Linux 笔记本，这个顺序也用得上。能从别人那里迁移的，是原则：给失控的任务设边界，把临时数据从稀缺的资源里挪走，去检查那些平时不报警、以后会突然失效的状态，删掉只为某一个人存在的东西。不能直接迁移的，是默认值。

下次再看到一套「专为 Agent 打造」的配置，我会先问两句：它是为谁的机器做的，以及它建议我删掉什么。

<!-- English -->

Two old laptops sat plugged into the wall, yet both were stuck in power-saver mode. One boot partition was 83% full, the other 78%. On one of them, `nvidia-smi` said no devices were found, while its RTX 2060 stayed awake at 54°C idle.

That same day I finished Theo's video about [T3 OS](https://github.com/pingdotgg/t3os). He built a system for Claude and Codex, and opened by saying that almost nothing in it is something he would install on the computer he uses every day. It isn't for him, and it isn't for you. It's for the agents.

The pitch is tempting. Put a USB stick into a spare machine, wipe it, turn off disk encryption, loosen permissions, reboot automatically after a crash, switch the CPU from power saving to performance, and you have an agent machine that keeps working with nobody watching.

If you have one or two spare machines you want to hand to AI for long-running work, it's easy to think: just install that setup as it is. I thought so too. What I ended up keeping was almost nothing like what I first wanted to copy.

## Why an environment for agents is almost the opposite of one for people {#opposite}

Theo makes an interesting observation in the video. He personally prefers zsh, but agents on zsh often write commands as if they were in bash, and a good share of the errors come from that. Omarchy is a great out-of-the-box Linux laptop if you use it yourself every day. If the machine is just sitting in a closet for agents, it isn't the best choice.

In other words, whether an environment is good for a person and whether it is good for an agent are two different questions.

People care about comfort, looks, safety, and being able to roll back when something breaks. Agents care about not getting stuck: don't sleep, don't stop at a password prompt that needs a human, don't halt and ask because a permission got in the way, don't make parallel tasks fight over the same screen.

Seen from that angle, the aggressive choices in T3 OS make sense. It assumes a cheap mini PC in a place nobody touches, a disk that mostly holds code and doesn't need encryption, and a machine that should restart itself after a problem instead of waiting for someone to rescue it.

That is also why Theo tells people not to install it. His advice at the end of the video isn't to build the same thing. It's to point your agent at the repository and ask it what this system does, how it differs from your current setup, and what could improve the way agents work on your machines, based on your own history.

At first I remembered the specific settings. Only later did I realize the part worth taking away was that last suggestion.

## Where copying someone else's defaults breaks {#copying}

My two laptops happened to fall into the category T3 OS says it hasn't tested. Their cooling is mediocre, their root partitions use full-disk encryption, and neither has automatic unlock configured.

Start with performance mode. On Theo's mini PC, the default power settings gave him only half the CPU performance, so switching to performance was right. On a laptop with mediocre cooling, pushing power to the limit often buys throttling and fan noise rather than steady speed.

The more interesting part is that the real cause of the heat on one machine had nothing to do with the power profile. Its discrete GPU driver failed to initialize, so the GPU could neither do work nor go to sleep, and it sat there awake, generating heat. I left the power profile alone, turned off the unused GPU, and the temperature came down.

If I had simply followed "a dedicated machine should run in performance mode," I would have pushed hard on something that wasn't the cause, and the real cause would still be there.

Then automatic reboot. For an unattended machine without encryption, restarting itself after a crash is a feature. For my two encrypted laptops, a restart stops at the password prompt. A small fault turns into a machine that never comes back unless someone is standing next to it. So I disabled sleep and lid suspend, but I did not turn on reboot after a crash.

These two cases point to a broader pattern: **someone else's default is the right answer under their constraints. Change the constraints, and the same answer can become a failure.**

This isn't limited to operating systems. A prompt, a folder layout, or a workflow someone shares carries their machines, their team, and the problems they ran into. We see the conclusion, not the assumptions behind it. And agents are very good at carrying out a clearly written setting, but not very good at asking who it was written for, and under what conditions it holds.

Without reinstalling, I still took a few things from T3 OS. I took the ideas, not the settings.

If the temporary directory lives in memory, a crowd of parallel agents will eat that memory. Moving it onto disk leaves room for parallelism.

If one machine runs long-lived services alongside many parallel tasks, and the agent service has no memory limit, one runaway build can take the neighboring services down with it.

And one thing that is easy to overlook. I wrote a small health-check script modeled on the T3 OS approach, and on its first run it found that the Tailscale keys on both machines expire on June 17, 2027. That kind of problem doesn't raise an error today. It shows up six months later, when the machines suddenly can't be reached.

What these have in common is that they answer problems agents actually create, and none of them depends on a premise like "this machine must be unencrypted."

## Why green tests don't mean the work is right {#green}

Later I turned the setup into a public repository, [DOS](https://github.com/DavidHLP/DOS). When one version was pushed, every test passed. By the usual habit, that is where you call it done.

I asked another model to do a read-only review. It found 3 blocking problems and 12 high-priority problems in that all-green repository. After those were fixed, a second review found more.

Which script or which line failed doesn't matter much to a reader. What matters is what those problems had in common.

The checks only walked the paths they themselves would take. A syntax check skipped the later files and still reported success. A script said at the top that it should stop on error, but once that logic sat inside a conditional, a failure didn't stop it, and the next line still deleted the key. One fallback path only runs when the motherboard battery is dead and the clock is years off. It had never run on the development machine, and it was broken.

**A passing test says "nothing went wrong in the cases that were tested," not "nothing is wrong in the cases that weren't."** That sounds obvious, but it is easy to forget when an agent writes the code. The agent often writes the tests along with the implementation, and it tends to verify its own understanding in its own terms. When the two agree, the light turns green.

In another video, Theo describes something with the same shape. He wanted to shrink the local database behind T3 Code and tried several models. The best proposal saved only part of the space, with a pile of compromises attached. The models leaned toward compression, keeping things, and adding small optimizations, and were reluctant to admit that some data didn't need to be kept at all. Only after he added measurement, and showed with real read logs that almost nobody looked at the old data again, was deletion accepted.

Both experiences point to the same place. An agent's "done" needs a reference from outside the agent. That can be an independent review, a real measurement, or simply you looking at what state the machine is actually in.

## Agents add things well. Deleting takes a person {#deletion}

Before making DOS public, I made a few cuts.

One was removing a whole layer of proxies and multi-route networking that only served my own network habits, leaving a single remote access method. Those pieces were added because my own machines used them. For anyone else, every extra layer is one more failure nobody can read.

Another was rewriting the README. Comparing it with the T3 OS documentation, I realized mine had been too confident. The new version puts destructive actions, such as wiping a disk, at the top, and separates what has been tried on real hardware from what hasn't. The bare-metal USB install path has scripts in the repo, but at that point it had not been run end to end. Passing tests can't be written up as a verified install.

A smaller one was changing the "competing with T3 OS" wording into an acknowledgment. Borrowing someone's ideas and framing it as a rivalry adds nothing.

Looking back, the additions mostly happened along the agent's momentum: one more network option, one more compatibility layer, one more paragraph that looked thorough. Deleting required someone to ask who a thing was added for, and who still needs it.

Theo says he spent ten years doing something similar in meetings. When he thought something could be simpler and others insisted it couldn't, he would add a bit of data collection and let the measurement speak. That works on people, and it works on agents. **Before there is a measurement, an agent will tell you with great confidence why something can't be deleted.**

## What to borrow from someone else's setup in the agent era {#borrowing}

Every so often someone publishes a setup that looks great: a system, a set of prompts, a workflow that makes agents more efficient. The first reaction is often to install it as shown.

I now go in a different order.

First, look at the friction you actually have. Mine was old laptops running hot, encrypted disks that can't casually reboot, a boot partition nearly full, a temporary directory eating memory, and services without memory limits. The problem wasn't "I need a new system." It was those specific things.

Then treat someone else's setup as a checklist to compare against, not a blueprint to build from. As Theo suggests, you can hand it to an agent and ask: what problem was each piece solving? Does my environment have that problem? If it does, is there a way to fix it without breaking my existing constraints?

Finally, describe the result honestly. What you verified on your own machines, and what is only written and tested, should be stated separately. If an install flow that never ran on real hardware is presented as ready, the person who follows it pays the cost.

If what you're dealing with tomorrow isn't a Linux laptop, the same order still applies. What transfers from someone else is the principle: put limits around runaway tasks, move temporary data off scarce resources, check states that stay quiet now and fail suddenly later, and remove things that exist for only one person. What doesn't transfer directly is the default.

The next time I see a setup "built for agents," I'll start with two questions: whose machine was it built for, and what does it suggest I delete?
