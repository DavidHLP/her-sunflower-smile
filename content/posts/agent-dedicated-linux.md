---
title: "给 AI 专用的 Linux 机器，该照搬 T3 OS 还是按真机拆解？"
date: "2027-01-01"
topics: [ai-tools, testing]
description: "拿两台旧笔记本和一个公开仓库验证 T3 OS 的做法：哪些调优能直接搬，哪些一抄就卡死，以及为什么测试全绿时仓库里还藏着 3 个 P0。"
titleEn: "Should you copy T3 OS for an AI-dedicated Linux box, or audit your own hardware first?"
descriptionEn: "Testing T3 OS claims on two laptops and a public repo: what transfers cleanly, what breaks on contact, and why 3 P0 bugs survived a green test suite."
deck: "从两台插着电却锁在 power-saver 的旧笔记本，到公开仓库 DOS 的两轮代码审查：哪些建议能直接抄，哪些一抄就卡死。"
deckEn: "From two plugged-in laptops locked in power-saver to two code review rounds on DOS: what translates cleanly, and what breaks on contact."
feedId: "urn:uuid:9b4e2f7c-3a18-4d6e-8c51-2f9a7d3e6b14"
toc:
  start: ["开篇抉择","The choice"]
  power-and-luks: ["照抄高性能与自动重启，哪两步先翻车？","Copy performance + auto-reboot: what breaks first?"]
  what-transferred: ["不重装系统，哪些调优立刻见效？","Without wiping, what paid off immediately?"]
  green-tests-wrong-code: ["测试全绿时，为什么还藏着 3 个 P0？","Why did 3 P0 bugs survive green tests?"]
  scope-and-honesty: ["上线前为什么删掉整层网络并重写 README？","Why cut a network layer and rewrite the README?"]
  ten-minute-decision: ["没有实验预算，十分钟怎么判断？","No experiment budget: a ten-minute guide"]
  review-takeaway: ["下次评审 Agent 基础设施，我会贴什么？","What I would paste into the next review"]
  appendix: ["技术附录：可复算记录与最小复现","Technical appendix: figures and reproductions"]
---

两台插着电源的旧笔记本，跑着 Omarchy 4.6.3 和 Linux `7.3.10-6-omarchy`。体检结果摆在屏幕上：两台都锁在 `power-saver`，`/boot` 分别占了 `83%` 和 `78%`，`/tmp` 挂在吃内存的 `tmpfs` 上（`12 GiB` 和 `7.6 GiB`）。其中那台 Ryzen 7 4800H 笔记本运行 `nvidia-smi` 报 `No devices were found`，可它的 RTX 2060 Mobile 独显却卡在 `D0 active`，机身待机温度 `54°C`。

同一天，我刚读完 Theo 关于 T3 OS 的视频文字稿和 [pingdotgg/t3os](https://github.com/pingdotgg/t3os)（Alpha `0.0.9`）的 [README](https://raw.githubusercontent.com/pingdotgg/t3os/refs/heads/main/README.md)。那套方案很诱人：插一根 U 盘清空旧电脑，关掉磁盘加密，开启全免密 `sudo`、`kernel.panic=10` 和硬件看门狗，把 CPU 从省电拉到高性能，直接变成一台无人值守的 Agent 专用机。

如果你手里也有一两台闲置机器想交给 AI 长期跑任务，你会立刻撞上一个二选一：**直接按这套专用机模板推倒重装，还是保留现有系统、只挑能扛住你这台硬件约束的改动？**

## 直接照抄「高性能 + 自动重启」，哪两步会先翻车？ {#power-and-luks}

先把别人的说法和我的检验场分开。视频在 `18:42` 提出一个待验证的主张：默认省电策略会把 CPU 性能吃掉一半，专用机应该切到高性能。`pingdotgg/t3os` 的 README（`v0.0.9`，第 76 至 80 行、第 112 行、第 182 至 193 行）同时写明了另一组前提：整盘无加密（`No disk encryption`）、无回滚（`No rollback`）、开启崩溃自动重启与硬件看门狗，并且明确标注 `Not tested: laptops, older PCs, Intel Macs`。

这两条建议放进我的两台旧笔记本里，第一步就失效了。两台机器都是散热很差的笔记本，我直接否决了把 `power-saver` 改成 `performance` 的方案。强行拉满功耗，换来的不是稳定吞吐，而是持续降频和风扇噪音。

真正让第二台机器（以下称开发节点）发热的元凶，根本不是 CPU 电源策略。翻内核日志才发现，`nvidia-open`（`620.85.02`）在热重启后初始化 `TU106M`（RTX 2060 Mobile）时触发了 Turing GSP 固件报错：`NVRM: GPU0 _kgspBootGspRm: unexpected WPR2 already up, cannot proceed with booting GSP`（`ret=-5`）。驱动中途失败后，独显既不能用，又进不了省电态，只能卡在 `D0 active` 白白发热。

我保留了 `power-saver` 未动，只把全部 NVIDIA 内核模块卸载、移除 PCI 功能 `0000:01:00.{0,1,2,3}`，并写入四层持久化配置（`modprobe` 黑名单、`mkinitcpio` 末段过滤、Limine 启动参数、`udev` 断电规则）。PCIe 根端口 `0000:00:01.1` 立刻落入 `D3cold`（`runtime_status=suspended`）。一分钟内 `amdgpu` 从 `54°C` 降到 `49°C`，`k10temp` 从 `54°C` 降到 `51°C`；当天晚些时候巡检时，整机传感器读数降到了 `30°C`（`acpitz=30C / amdgpu=30C / k10temp=30C`）。

第二步翻车的是自动重启。两台笔记本的根分区都开了 `crypto_LUKS` 全盘加密，而且没有配置 TPM2 或远程自动解锁。**在开了 LUKS2 且无自动解锁的机器上照抄 `kernel.panic=10` 或硬件看门狗，只会把一次小故障变成永久卡死在密码界面。** 所以我只屏蔽了四个休眠 target 和合盖休眠，把 `kernel.panic` 死死留在 `0`。

这一节的历史改造记录证明了一件事：面向无加密迷你主机的两条核心默认值，在散热受限且带全盘加密的笔记本上会直接失效。它没有证明 `performance` 模式或硬件看门狗在无加密台式机上有问题。哪怕是我自己落地的独显 `D3cold` 方案也有明确失效条件：只要这台节点日后需要本地 CUDA 或视频硬编，或者系统更新绕过了末段 `mkinitcpio` 过滤重新塞回驱动，这套禁用链路就必须撤销或重写。

## 不重装系统，哪些调优在两台旧笔记本上立刻见效？ {#what-transferred}

回到开头的二选一：如果先不推倒重装，只对照 T3 OS 的思路给现有 Omarchy 节点查漏补缺，实际收益有多少？以下是两台真机在 2027 年 1 月 1 日历史体检与原地改造前后的对照。

| 检查项 | 服务节点（i5-1155G7 · 23 GiB RAM） | 开发节点（R7 4800H · 15 GiB RAM） | 落地方式与状态 |
| --- | --- | --- | --- |
| 电源策略 | 保持 `power-saver` | 保持 `power-saver` | 按散热约束未改 |
| `/tmp` 挂载 | `tmpfs 12 GiB` → 独立 Btrfs 子卷 `@tmp` | `tmpfs 7.6 GiB` → 独立 Btrfs 子卷 `@tmp` | 写入 `/etc/fstab` + 7 天清理；下次重启生效 |
| `t3code.service` 内存上限 | 无上限 → `High=10G / Max=12G / Swap=4G` | 无上限 → `High=11G / Max=13G / Swap=8G` | systemd drop-in 热生效，未中断服务 |
| `/boot` 占用 | `83%` → `58%`（剩 `864M`） | `78%` → `64%`（剩 `744M`） | Snapper 上限收紧至 3 |
| 用户缓存 `~/.cache` | `19G` → `11G` | `49G` → `3.9G` | 清理 `mise` 缓存并补装 `pnpm@12.31.0` |
| 并发虚拟桌面 | 新增按需 `Xvnc + OpenBox`（`:100..:139`） | 同左 + 验证 `playwright-cli 0.1.27` | 实测启停回收，不常驻不发热 |

这些改动里，收益最直接的不是什么黑科技，而是把 `t3code.service` 关进内存围栏。服务节点上常驻着记忆服务与搜索引擎（`hindsight` 与 `meilisearch`），原先 `t3code.service` 的 `MemoryMax=infinity` 意味着任何一次失控的并发构建都能把核心服务一起拖死。热更新 cgroup 上限后，两台机器全程不断线。

更值回票价的是按 `t3os-doctor` 思路写出的巡检脚本 `bin/dos-doctor`。`pingdotgg/t3os` README 第 298 行提醒过一个容易忘的坑：Tailscale 节点默认 180 天密钥过期。脚本第一次扫过两台真机，立刻同时抓出两台节点的 `[WARN] tailscale KeyExpiry`——**两台机器的密钥都会在 `2027-06-17` 到期**。如果不跑巡检，这件事要等到半年后机器突然失联才会暴露。

这一节证明了：在现有 Omarchy 节点上做增量改造，不需要重装就能拿到资源隔离、磁盘清理、虚拟桌面和健康巡检的大部分收益。它没有证明 `@tmp` 子卷在重启后的高并发编译下已经零问题——体检当天 `@tmp` 只是通过了 `systemd-fstab-generator` 校验，尚未经历真机重启压测。原地改造也有它的失效条件：两台机器仍然保留着人工 LUKS 解锁的尾巴，而且每台机器的历史脏状态各不相同。

## 测试全绿的时候，为什么仓库里还藏着 3 个 P0 和 12 个 P1？ {#green-tests-wrong-code}

正因为原地修补留着尾巴，我把这套配置沉淀成了独立仓库 [DavidHLP/DOS](https://github.com/DavidHLP/DOS)，并决定在 `v0.2.0`（提交 `af95e15`，改动 68 个文件、`+3135 / -187` 行）一次性做彻底：补齐裸机无人值守刷机 U 盘、每会话独立虚拟屏幕守护进程 `dos-space`、纯标准库 Computer-Use MCP 服务、防火墙和自愈看门狗。

提交 `af95e15` 推上去的时候，本地 6 阶段测试脚本 `tests/run-tests.sh` 全绿，16 项 Python 单元测试全过。按常见习惯，到这里就可以宣布完工。但我请另一个独立模型（Codex `gpt-6.3-astra`）对仓库做了一轮只读深度审查，结果当场打脸：**测试全绿的仓库里，查出了 3 个 P0 阻断缺陷、12 个 P1 高危缺陷和 8 个 P2 问题**。修完推成 `v0.2.1`（`e6bab0f`）并补齐 `v0.2.2`（`55013cc`）后，第二轮复审又挖出 2 个 P0、7 个 P1 和 4 个 P2 边缘回归（修复于 `5d39720`）。

下面四个真实案例，全是「测试全过、代码却错了」的典型，我都在 2027 年 1 月 1 日用独立临时目录做了最小复现。

第一个是语法检查漏检（`tests/run-tests.sh`，`af95e15..e6bab0f`）。最初的测试脚本把 25 个 Shell 文件一次性传给一条 `bash -n` 命令。**Bash 的 `bash -n` 只检查第一个参数文件，会静默忽略后面全部 24 个脚本。** 在 2027 年 1 月 1 日的最小复现中，我构造了一个正常脚本和一个少写 `fi` 的坏脚本：`bash -n good.sh broken.sh` 返回退出码 `0`，而单独执行 `bash -n broken.sh` 才报语法错误并返回 `2`。

第二个是 `if` 屏蔽 `set -e` 误删密钥（`stick/root/usr/local/sbin/dos-firstboot`，`55013cc..5d39720`）。脚本开头明明写了 `set -euo pipefail`，但 `step_optional` 用 `if "$@"; then` 调用了步骤函数。在 Bash 里，`if` 条件中的整个调用栈都会关闭 `errexit`：

```bash
# 修复前：在 if "$@" 内部，tailscale up 失败不会中止，下一行直接删掉 authkey
tailscale up --authkey="$authkey" --ssh=false --operator="$DOS_USER"
rm -f /etc/dos/secrets/tailscale.authkey

# 修复后（5d39720）：显式短路返回，失败绝不删密钥
tailscale up --authkey="$authkey" --ssh=false --operator="$DOS_USER" || return 1
rm -f /etc/dos/secrets/tailscale.authkey
```

在 2027 年 1 月 1 日的最小复现里，同样一段逻辑放在 `if` 下执行，前置命令返回失败后，模拟的 `authkey` 文件依然被删除且函数返回 `0`；改成 `|| return 1` 后，返回码为 `1` 且密钥文件完整保留。

第三个是悬空符号链接误删活跃浏览器（`stick/root/usr/local/sbin/dos-janitor`，`55013cc..5d39720`）。定时清理脚本原本用 `[ -e "$d/SingletonLock" ] && continue` 跳过活跃的临时 Chrome 目录。问题在于 Chromium 的 `SingletonLock` 是指向 `<host>-<pid>` 的悬空符号链接，`[ -e ]` 会解引用并返回假。在 2027 年 1 月 1 日的复现中，`[ -e ]` 返回 `1`，改成 `[ -L "$d/SingletonLock" ] || [ -e "$d/SingletonLock" ]` 后返回 `0`。

第四个是未走到的容错分支（`stick/root/usr/local/lib/dos/clock.py`，`af95e15..e6bab0f`）。当裸机主板电池耗尽、时钟倒退几年导致 TLS 证书校验失败时，代码本应走兜底分支读取 HTTP `Date` 头。但原代码把 `ctx.check_hostname = True` 放在 `ctx.verify_mode = ssl.CERT_NONE` 之前，Python 会直接抛 `ValueError: Cannot set verify_mode to CERT_NONE when check_hostname is enabled.`。在时钟正常的开发机上，这个 `except` 分支从未运行，测试自然一片绿灯。

连 CI 自己也暴露了环境差异。`v0.2.2`（`55013cc`）和 `v0.2.3`（`5d39720`）推上 GitHub Actions 后，连续两次失败（运行 `53153699208` 与 `53154317001`），原因是在无特权 Arch 容器里 `nft -c -f` 缺少 `CAP_NET_ADMIN`。提交 `3e91c9e` 改为先探测权限并在 `ubuntu-verify` 里强制跑真实 `sudo nft -c -f`，之后的运行 [53154413918](https://github.com/DavidHLP/DOS/actions/runs/53154413918)、[53156642936](https://github.com/DavidHLP/DOS/actions/runs/53156642936) 和 [53157128167](https://github.com/DavidHLP/DOS/actions/runs/53157128167) 才全部转绿。

在 2027 年 1 月 1 日写作前，我用独立归档副本对最新提交 `2ca3676` 重跑了一遍 `./tests/run-tests.sh`：7 个阶段（25 个 Shell 脚本逐一语法检查、3 个 Python 模块校验、密钥扫描、`sudoers` 与 `nftables` 检查、24/24 项 Python 单元测试、dry-run 矩阵、`--share` 脱敏）全部通过。**这次复跑只证明静态守卫和已知回归用例在 `2ca3676` 上通过，绝不能证明裸机刷盘 U 盘已经在真机上跑通。** 只要测试套件还在模拟内核、磁盘和启动器，它就有固定的失效条件：真实 `mkarchiso` 的权限表、主板固件启动顺序和特定网卡驱动，都不会在单元测试里报错。

## 上线前，为什么删掉整层多路网络还重写了 README？ {#scope-and-honesty}

再回到开头的二选一：决定把个人配置抽成通用方案之后，什么该留、什么该砍？在把 [DavidHLP/DOS](https://github.com/DavidHLP/DOS) 转为公开仓库前，我做了三次减法。

第一次是去掉「对标 t3os」的写法（提交 `d9b8918`），改成明确致谢 [pingdotgg/t3os](https://github.com/pingdotgg/t3os)、Omarchy 和 [the-shop/mitnc](https://github.com/the-shop/mitnc)。借了别人的思路，写成竞争姿态没有意义。

第二次是砍掉整个自定义多路网络层（提交 `8329fcc`，改动 24 个文件，`+24 / -226` 行）。早期为了照顾两台现有机器的环境，仓库里塞了 FRP、STCP 模板、无头代理模板和自定义 `ssh-route`。上线前我把 `profiles/net-cn/` 整体删除，只保留 Tailscale 一种远程接入方式。**每多留一层只服务你个人网络习惯的守护进程，`net-watchdog` 就多一条自愈路径，读者就多一处看不懂的故障面。**

第三次是重写 `README.md`（提交 `2ca3676`，`+130 / -32` 行）。对比 `t3os` 的 README 才发现，我之前的文档写得太自信、太不负责。新版把破坏性行为摊在最前面（清空整盘、裸机无加密、免密 `sudo`、局域网与 Tailscale 互信），并且把「已实测」和「未实测」硬拆成两张清单。

这里也把截至 2027 年 1 月 1 日的真实缺口逐条摊明，不把本机成立写成普遍成立：

- 裸机刷盘全流程未实测：仓库里虽然有 `stick/build.sh` 和 `tests/vm-install.sh`，但尚未在装有 `archiso` + QEMU/KVM + OVMF 的主机上实际构建 1 GiB+ ISO 并跑通整盘清空安装。
- 硬件样本极小：所有真机验证只覆盖了 2 台 x86_64 Omarchy 4.6.3 单盘笔记本，没有覆盖 ARM、多盘、迷你主机、Intel Mac 或云服务器实跑。
- 重启后验收有缺口：两台笔记本的 `@tmp` Btrfs 子卷已通过 `systemd-fstab-generator` 验证，但尚未经历重启后的高并发读写压测。
- 运维动作尚未落实：`dos-doctor` 抓出的两台机器 Tailscale 密钥过期时间（`2027-06-17`），仍需在 Tailscale 网页后台手动关闭过期策略。

这一节的失效条件很直接：如果公开的自动化运维仓库不把「CI 通过」和「真机刷盘通过」分开写，第一个拿旧电脑插 U 盘的读者就会用自己的硬盘替你踩坑。

## 没有实验预算，十分钟内怎么决定照搬还是拆解？ {#ten-minute-decision}

回到开头那个问题。如果你现在不想花一整天折腾脚本、也没有多余的测试机，用下面这张表在十分钟内做决定。

| 你手上的情况 | 我会怎么处理 |
| --- | --- |
| 一台闲置 x86_64 迷你主机，单盘插网线，物理环境可信且不需要磁盘加密 | 可以走无加密专用机路线，但先逐条对照 `t3os` README 的已知硬件坑（Wi-Fi 网卡、旧机型硬件看门狗、NVIDIA 内核模块版本），避开不兼容项再刷盘 |
| 现役或二手笔记本，散热一般，根分区已经开了 LUKS2 加密 | 不要重装，也不要抄 `performance` 和 `kernel.panic=10`；先只读体检，再按顺序落 `t3code` 内存上限、`/tmp` 落盘、禁休眠、清理 `/boot` 和排查异常发热的独显 |
| 同一台机器既跑常驻数据库或记忆服务，又跑并行编码 Agent | 第一件事就是给 Agent 主服务加 `systemd` `MemoryHigh` / `MemoryMax`；没套内存围栏之前，不要把重并发任务放上去 |
| AI 刚帮你写完一套装机或运维脚本，而且本地测试全绿 | 把绿灯当起点；先让第二个独立模型只读找 P0/P1，重点盯防多文件 `bash -n`、`if` 里的 `set -e`、符号链接判断和从未执行过的异常分支 |
| 想把自用配置仓库公开出去 | 先删掉只适配你个人网络拓扑的额外代理层，再在 README 顶部把破坏性操作和「未实测项」逐条写清，最后扫一遍全量 Git 历史防密钥泄漏 |

这张表也有失效条件：如果你要在一周内批量交付十台同型号、无加密的专用迷你主机，先花半天把一套无人值守 U 盘镜像在 QEMU 和一台真机上跑通，比逐台跑原地脚本更划算。

## 下一次评审 Agent 基础设施变更，我会贴什么？ {#review-takeaway}

如果下一次你的团队或 AI 提交了一份「把 Linux 机器改造成 Agent 专用节点」的 PR，下面这段意见可以直接贴进评审栏：

> [!quote] 请在合并前补充四项核对：1. 目标机是否启用 LUKS2，如果启用且无自动解锁，禁止开启 `kernel.panic` 自动重启或硬件看门狗；2. 电源策略调整前先给出一分钟满载温度与 `lspci` 异常设备状态；3. 列出所有被 `if` 包裹的脚本步骤与未执行的容错分支，确认失败时不会误删凭据；4. 在 PR 说明里把「CI/单测通过」与「真机重启/刷盘实测」拆成两列。

贴完这条意见之后，**我还会亲自跑一遍只读体检**：在允许任何 Agent 改写 `/etc/fstab`、`sysctl` 或引导配置之前，先自己看一遍 `lsblk -f`、`powerprofilesctl get`、传感器温度和 `tailscale status --json` 的 `KeyExpiry` 字段。这四行输出花不到两分钟，却能挡住今天踩过的大半个坑。

## 技术附录：可复算记录与最小复现 {#appendix}

以下记录全部来自 2027 年 1 月 1 日对 [DavidHLP/DOS](https://github.com/DavidHLP/DOS) 公开仓库归档副本的核对与最小复现实验。

### 仓库关键提交与 CI 轨迹

| 提交 | 变更规模 | 关键动作 | CI 状态 |
| --- | --- | --- | --- |
| `f54994b` | 17 文件，`+938` | 初始配置层、`dos-doctor`、`dos-apply`、`agent-display` | 本地 5/5 通过 |
| `af95e15` | 68 文件，`+3135 / -187` | `v0.2.0` 裸机刷机、`dos-space`、`desktop_mcp`、防火墙 | 本地 6 阶段全绿（实含 3 P0 / 12 P1 / 8 P2） |
| `d9b8918` | 2 文件，`+8 / -4` | 移除对标措辞，改为致谢 `t3os` | 本地全绿 |
| `e6bab0f` | 21 文件，`+1221 / -411` | `v0.2.1` 修复第一轮审查全部缺陷，拆循环 `bash -n` | 本地 22/22 单测通过 |
| `55013cc` | 2 文件，`+14 / -1` | `v0.2.2` `dos-space` 子进程回收零僵尸 | GitHub Actions `53153699208` 失败（无特权容器 `nft`） |
| `5d39720` | 13 文件，`+222 / -102` | `v0.2.3` 修复第二轮复审 2 P0 / 7 P1 / 4 P2 | GitHub Actions `53154317001` 失败（同上） |
| `3e91c9e` | 2 文件，`+7 / -3` | 探测 `CAP_NET_ADMIN` 并在 `ubuntu-verify` 实检 `nft` | GitHub Actions `53154413918` 转绿 |
| `8329fcc` | 24 文件，`+24 / -226` | 移除 `profiles/net-cn/`，精简为纯 Tailscale | GitHub Actions `53156642936` 通过 |
| `2ca3676` | 1 文件，`+130 / -32` | 重写 `README.md`，拆分已实测与未实测边界并公开仓库 | GitHub Actions `53157128167` 通过 |

### 四项最小复现实验（2027-01-01）

所有实验均在临时目录中执行，未修改任何原仓库文件。

```bash
# 1. bash -n 多文件参数只检查第一个文件
bash -n good.sh broken.sh   # 实测返回 rc=0（静默漏检 broken.sh）
bash -n broken.sh           # 实测返回 rc=2（syntax error: unexpected end of file）

# 2. set -euo pipefail 在 if 调用栈内失效
# if step_bad; then ...     -> 实测返回 rc=0，模拟 authkey 被删除
# step_good || rc=$?        -> 配合 || return 1，实测返回 rc=1，authkey 保留

# 3. Chromium SingletonLock 为悬空符号链接
ln -s "dos-dev-4242" SingletonLock
[ -e SingletonLock ]        # 实测返回 rc=1（误判为不存在）
[ -L SingletonLock ]        # 实测返回 rc=0（正确识别）

# 4. Python ssl 兜底顺序错误
# ctx.check_hostname = True; ctx.verify_mode = ssl.CERT_NONE
# 实测抛出 ValueError: Cannot set verify_mode to CERT_NONE when check_hostname is enabled.
```

### 归档副本全量测试复跑（2027-01-01，提交 `2ca3676`）

在独立克隆的 `DavidHLP/DOS` 副本上执行 `./tests/run-tests.sh`，退出码 `0`：阶段 `[1/7]` 逐文件通过 25 个 Shell 脚本与 3 个 Python 模块语法检查；阶段 `[2/7]` 密钥与私网地址扫描通过；阶段 `[3/7]` `sudoers` 与 `nftables` 检查通过；阶段 `[4/7]` 24/24 项 Python 单元测试通过；阶段 `[5/7]` 到 `[7/7]` dry-run 矩阵、`--share` 脱敏与 CLI 检查全部通过。

<!-- English -->

Two laptops plugged into wall power, both running Omarchy 4.6.3 on Linux `7.3.10-6-omarchy`. The read-only audit came back with concrete numbers: both were locked in `power-saver`, `/boot` sat at `83%` and `78%`, and `/tmp` lived in RAM on `tmpfs` (`12 GiB` and `7.6 GiB`). On the Ryzen 7 4800H laptop, `nvidia-smi` printed `No devices were found`, yet its RTX 2060 Mobile stayed stuck in `D0 active` at `54°C` idle.

That same day, I read the transcript of Theo's T3 OS video alongside the [README](https://raw.githubusercontent.com/pingdotgg/t3os/refs/heads/main/README.md) of [pingdotgg/t3os](https://github.com/pingdotgg/t3os) (Alpha `0.0.9`). The pitch is clean: flash a USB stick, wipe an idle PC, drop disk encryption, turn on passwordless `sudo`, `kernel.panic=10`, a hardware watchdog, and `performance` mode, and turn the box into an unattended Agent host.

If you have one or two spare Linux machines you want to hand to coding agents, you hit a binary choice immediately: **wipe and copy the turnkey template as-is, or keep your existing OS and cherry-pick only the changes that survive your hardware constraints?**

## Copy "performance mode + auto-reboot" verbatim: which two steps break first? {#power-and-luks}

Start by separating outside claims from the proving ground. The video makes a testable claim at `18:42`: default power-saving cuts CPU performance in half, so a dedicated machine should run in performance mode. The `pingdotgg/t3os` README (`v0.0.9`, lines 76–80, 112, and 182–193) adds its own assumptions: `No disk encryption`, `No rollback`, automatic reboot on crash plus a hardware watchdog, and an explicit note saying `Not tested: laptops, older PCs, Intel Macs`.

On my two laptops, the first claim failed on contact. Both chassis have poor thermals, so I rejected switching from `power-saver` to `performance`. Pushing wattage higher on a cramped laptop does not buy steady throughput; it buys throttling and fan noise.

The real thermal culprit on the second machine (the dev node) was not the CPU governor at all. Kernel logs pinned it down: after a warm reboot, `nvidia-open` (`620.85.02`) failed to boot GSP firmware on `TU106M` (RTX 2060 Mobile) with `NVRM: GPU0 _kgspBootGspRm: unexpected WPR2 already up, cannot proceed with booting GSP` (`ret=-5`). Because the probe failed midway, the GPU could neither run workloads nor enter low-power sleep; it sat in `D0 active` burning heat.

I kept `power-saver` untouched, unloaded all NVIDIA modules, removed PCI functions `0000:01:00.{0,1,2,3}`, and wrote four persistent guards (`modprobe` blacklist, late `mkinitcpio` filter, Limine kernel parameters, and a `udev` power-off rule). Root port `0000:00:01.1` dropped straight into `D3cold` (`runtime_status=suspended`). Within one minute `amdgpu` fell from `54°C` to `49°C` and `k10temp` from `54°C` to `51°C`; later that day all three sensors read `30°C` (`acpitz=30C / amdgpu=30C / k10temp=30C`).

The second failure was auto-reboot. Both laptops use `crypto_LUKS` full-disk encryption with no TPM2 or remote unlock configured. **Copying `kernel.panic=10` or a hardware watchdog onto an encrypted laptop turns a brief fault into a permanent hang at the LUKS passphrase prompt.** I masked the four sleep targets and lid suspend, and deliberately left `kernel.panic` at `0`.

This historical record proves one narrow thing: two flagship defaults from an unencrypted mini-PC template break immediately on encrypted, thermally limited laptops. It does not prove `performance` mode or hardware watchdogs are wrong on unencrypted desktop hardware. Even my `D3cold` persistence chain has a clear failure condition: if that node ever needs local CUDA or hardware encoding, or if a future system update bypasses the late `mkinitcpio` filter, the entire disable stack has to be undone or revised.

## Without wiping the disk, which changes paid off immediately on two laptops? {#what-transferred}

Back to the opening choice: if you keep your existing Omarchy base and only adopt the T3 OS ideas that fit your hardware, what do you actually gain? Here is the before-and-after record from the two laptops audited and tuned on January 1, 2027.

| Check | Service node (i5-1155G7 · 23 GiB RAM) | Dev node (R7 4800H · 15 GiB RAM) | Implementation & status |
| --- | --- | --- | --- |
| Power profile | Kept `power-saver` | Kept `power-saver` | Untouched due to thermals |
| `/tmp` mount | `tmpfs 12 GiB` → dedicated Btrfs subvol `@tmp` | `tmpfs 7.6 GiB` → dedicated Btrfs subvol `@tmp` | Staged in `/etc/fstab` + 7-day cleanup; active next reboot |
| `t3code.service` limits | Unbounded → `High=10G / Max=12G / Swap=4G` | Unbounded → `High=11G / Max=13G / Swap=8G` | Live systemd drop-in; zero downtime |
| `/boot` usage | `83%` → `58%` (`864M` free) | `78%` → `64%` (`744M` free) | Snapper retention capped at 3 |
| User cache `~/.cache` | `19G` → `11G` | `49G` → `3.9G` | Pruned `mise` cache; installed `pnpm@12.31.0` |
| Concurrent virtual displays | Added on-demand `Xvnc + OpenBox` (`:100..:139`) | Same + verified `playwright-cli 0.1.27` | Live start/stop verified; no idle heat |

The highest-leverage change was not exotic: putting `t3code.service` inside a memory fence. The service node hosts persistent memory and search containers (`hindsight` and `meilisearch`), and `MemoryMax=infinity` meant one runaway parallel build could OOM-kill those core services. Reloading the cgroup limits live kept both nodes online without a drop.

The second payoff came from borrowing the `t3os-doctor` pattern to write `bin/dos-doctor`. Line 298 of the `pingdotgg/t3os` README warns that Tailscale node keys expire after 180 days. On its very first run across both laptops, `dos-doctor` flagged `[WARN] tailscale KeyExpiry` on both hosts—**both keys expire on `2027-06-17`**. Without an automated check, that cliff stays invisible until the nodes vanish six months later.

This section proves that in-place tuning on Omarchy captures most operational benefits without wiping the disk. It does not prove `@tmp` under heavy parallel builds post-reboot: at audit time, `@tmp` had passed `systemd-fstab-generator` validation but had not yet been stress-tested after a reboot. In-place tuning also has a clear failure condition: both machines still require manual LUKS unlock after a power cut, and each carries its own historical drift.

## When every test passed, why were 3 P0 and 12 P1 bugs still in the repo? {#green-tests-wrong-code}

Because in-place tuning left those loose ends, I turned the setup into a dedicated repository, [DavidHLP/DOS](https://github.com/DavidHLP/DOS), and went all-in on `v0.2.0` (commit `af95e15`, 68 files changed, `+3135 / -187` lines): an unattended bare-metal USB builder, the `dos-space` per-session virtual display daemon, a stdlib-only Computer-Use MCP server, nftables firewall, and watchdogs.

When `af95e15` was pushed, all 6 stages of `tests/run-tests.sh` and all 16 Python unit tests passed green. In most workflows, that is where people stop. Instead, I sent the repo to an independent model (Codex `gpt-6.3-astra`) for a read-only defect audit. It immediately broke my own confidence: **the green repo still held 3 P0 blockers, 12 P1 high-severity bugs, and 8 P2 defects** (fixed in `v0.2.1`, `e6bab0f`). After `v0.2.2` (`55013cc`), a second review round uncovered another 2 P0, 7 P1, and 4 P2 edge regressions (fixed in `5d39720`).

Four real failures illustrate "all tests passed, code was still wrong." I reproduced all four on January 1, 2027 in isolated temporary directories.

First, silent syntax-check skipping (`tests/run-tests.sh`, `af95e15..e6bab0f`). The initial suite passed all 25 shell scripts to a single `bash -n` call. **In Bash, `bash -n` parses only the first filename argument and silently ignores the remaining 24 scripts.** In my January 1, 2027 minimal test with one valid script and one script missing `fi`, `bash -n good.sh broken.sh` exited `0`, while `bash -n broken.sh` failed with exit code `2`.

Second, `if` disabling `set -e` and wiping credentials (`stick/root/usr/local/sbin/dos-firstboot`, `55013cc..5d39720`). Despite `set -euo pipefail` at the top, `step_optional` invoked step functions via `if "$@"; then`. In Bash, `if` disables `errexit` across the entire callee stack:

```bash
# Before: inside if "$@", a failed tailscale up does not abort; the next line deletes authkey
tailscale up --authkey="$authkey" --ssh=false --operator="$DOS_USER"
rm -f /etc/dos/secrets/tailscale.authkey

# After (5d39720): explicit short-circuit preserves authkey on failure
tailscale up --authkey="$authkey" --ssh=false --operator="$DOS_USER" || return 1
rm -f /etc/dos/secrets/tailscale.authkey
```

In my January 1, 2027 reproduction, the unguarded function under `if` deleted the dummy `authkey` and returned `0` even after the preceding command failed; with `|| return 1`, it returned `1` and kept the file intact.

Third, the dangling symlink trap (`stick/root/usr/local/sbin/dos-janitor`, `55013cc..5d39720`). The janitor originally skipped active ephemeral Chrome profiles with `[ -e "$d/SingletonLock" ] && continue`. Chromium creates `SingletonLock` as a dangling symlink pointing to `<host>-<pid>`, so `[ -e ]` follows the link and returns false. In the January 1, 2027 check, `[ -e ]` returned `1`, while `[ -L "$d/SingletonLock" ] || [ -e "$d/SingletonLock" ]` returned `0`.

Fourth, an unexecuted fallback branch (`stick/root/usr/local/lib/dos/clock.py`, `af95e15..e6bab0f`). When a dead CMOS battery leaves a bare-metal clock years behind and TLS verification fails, the script falls back to reading an HTTP `Date` header. The original code set `ctx.check_hostname = True` before `ctx.verify_mode = ssl.CERT_NONE`, which raises `ValueError: Cannot set verify_mode to CERT_NONE when check_hostname is enabled.`. Because dev machines have valid clocks, that `except` block never ran during normal testing.

CI exposed its own environment gap. Pushing `v0.2.2` (`55013cc`) and `v0.2.3` (`5d39720`) failed twice on GitHub Actions (runs `53153699208` and `53154317001`) because unprivileged Arch containers lacked `CAP_NET_ADMIN` for `nft -c -f`. Commit `3e91c9e` probed capabilities and enforced real `sudo nft -c -f` inside `ubuntu-verify`, turning runs [53154413918](https://github.com/DavidHLP/DOS/actions/runs/53154413918), [53156642936](https://github.com/DavidHLP/DOS/actions/runs/53156642936), and [53157128167](https://github.com/DavidHLP/DOS/actions/runs/53157128167) green.

Before writing this post on January 1, 2027, I reran `./tests/run-tests.sh` on an archive clone of `2ca3676`: all 7 stages (25 shell scripts checked individually, 3 Python modules, secret scan, `sudoers`/`nftables` checks, 24/24 Python unit tests, dry-run matrix, and `--share` redaction) passed. **That rerun proves only that static guards and known regression tests pass at `2ca3676`—it does not prove the bare-metal USB installer succeeds on real hardware.** Any suite that mocks the kernel, disk layout, and firmware boot path shares the same failure condition: real `mkarchiso` file permissions, firmware boot order, and NIC drivers will not fail inside unit tests.

## Why strip out multi-route networking and rewrite the README before going public? {#scope-and-honesty}

Returning to the opening fork: once you turn personal tuning into a public repo, what stays and what gets cut? Before making [DavidHLP/DOS](https://github.com/DavidHLP/DOS) public, I made three subtractive edits.

First, I removed all "competing with t3os" phrasing (commit `d9b8918`) and added explicit acknowledgments to [pingdotgg/t3os](https://github.com/pingdotgg/t3os), Omarchy, and [the-shop/mitnc](https://github.com/the-shop/mitnc). Framing borrowed ideas as a rivalry adds nothing.

Second, I deleted the entire custom multi-route networking layer (commit `8329fcc`, 24 files changed, `+24 / -226` lines). Early commits carried FRP, STCP templates, headless proxy templates, and a custom `ssh-route` script from my own machines. Removing `profiles/net-cn/` left Tailscale as the single remote transport. **Every extra daemon kept for one owner's personal network adds another recovery path to `net-watchdog` and another opaque failure mode for everyone else.**

Third, I rewrote `README.md` (commit `2ca3676`, `+130 / -32` lines). Comparing it side-by-side with the `t3os` README made it obvious that my earlier version sounded overconfident. The rewrite puts destructive behavior at the top (full disk wipe, no bare-metal encryption, passwordless `sudo`, LAN and Tailscale trust) and splits tested items from untested items.

To avoid stretching local results into universal claims, here are the exact gaps that remain open as of January 1, 2027:

- End-to-end bare-metal USB loop untested: `stick/build.sh` and `tests/vm-install.sh` exist, but no 1 GiB+ ISO build and full-disk wipe has been run on a host with `archiso` + QEMU/KVM + OVMF yet.
- Tiny hardware sample: real-machine checks cover only 2 single-NVMe x86_64 Omarchy 4.6.3 laptops—no ARM, no multi-disk, no mini-PC, no Intel Mac, and no live VPS run.
- Post-reboot storage check pending: `@tmp` passed `systemd-fstab-generator` on both laptops, but has not been stress-tested after a reboot under parallel builds.
- Manual ops action pending: the `2027-06-17` Tailscale `KeyExpiry` warning flagged by `dos-doctor` still requires toggling key expiry off in the Tailscale admin console.

The failure condition here is blunt: if a public infrastructure repo blurs "CI passed" with "bare-metal USB wipe verified," the first reader who flashes a stick onto a spare PC will test your assumptions against their own disk.

## No experiment budget: how to decide in ten minutes? {#ten-minute-decision}

Back to the decision you started with. If you have no spare test machine and want to choose in ten minutes, use this table.

| What you have | What I would do |
| --- | --- |
| An idle x86_64 mini-PC, single disk, wired Ethernet, trusted physical space, no disk encryption needed | Use an unencrypted dedicated-host flow, but check the `t3os` README known-catches list first (Wi-Fi chips, broken hardware watchdogs, NVIDIA kernel module mismatches) before flashing |
| A spare or older laptop with weak thermals and LUKS2 root encryption | Do not wipe it, and do not copy `performance` or `kernel.panic=10`; run a read-only audit first, then add `t3code` memory limits, disk `/tmp`, sleep masking, `/boot` cleanup, and check for a stuck discrete GPU |
| One machine running both persistent DB/memory services and parallel coding agents | Put `systemd` `MemoryHigh` and `MemoryMax` on the agent service first; do not run heavy parallel builds there without a memory fence |
| An AI-written provisioning or ops repo whose local tests are all green | Treat green tests as the starting line; run an independent model in read-only mode for P0/P1 bugs, targeting multi-file `bash -n`, `set -e` under `if`, symlink checks, and unexecuted error branches |
| A personal config repo you plan to make public | Strip out custom proxy layers tied only to your network, split tested vs. untested claims at the top of the README, and scan full Git history for secrets |

This table has its own failure condition: if you need to provision ten identical unencrypted mini-PCs on a tight deadline, spending half a day verifying one unattended USB image in QEMU and on one real host beats running per-machine tuning scripts ten times.

## What would I paste into the next Agent infrastructure review? {#review-takeaway}

The next time a teammate or an AI opens a PR to turn a Linux box into a dedicated Agent node, this comment can be pasted straight into the review:

> [!quote] Please verify four items before merge: 1. Is LUKS2 enabled on the target—if yes and no auto-unlock exists, do not enable `kernel.panic` auto-reboot or a hardware watchdog; 2. Before changing power profiles, attach 1-minute load thermals and `lspci` power states for any discrete GPU; 3. Audit every shell step wrapped in `if` and every unexecuted error branch to ensure failures never delete credentials; 4. Split "CI/unit tests passed" and "real hardware reboot/USB wipe verified" into separate sections in the PR description.

After posting that comment, **I would still run one read-only check myself**: before letting any agent edit `/etc/fstab`, `sysctl`, or bootloader configs, inspect `lsblk -f`, `powerprofilesctl get`, thermal sensors, and the `KeyExpiry` field in `tailscale status --json`. Those four commands take under two minutes and catch most of the failures documented above.

## Technical appendix: reproducible figures and minimal checks {#appendix}

All figures below were verified on January 1, 2027 against an archive clone of [DavidHLP/DOS](https://github.com/DavidHLP/DOS) and isolated temporary reproduction runs.

### Key commit and CI ledger

| Commit | Diff size | Key change | CI status |
| --- | --- | --- | --- |
| `f54994b` | 17 files, `+938` | Initial config layer, `dos-doctor`, `dos-apply`, `agent-display` | Local 5/5 passed |
| `af95e15` | 68 files, `+3135 / -187` | `v0.2.0` bare-metal stick, `dos-space`, `desktop_mcp`, firewall | Local 6 stages green (held 3 P0 / 12 P1 / 8 P2) |
| `d9b8918` | 2 files, `+8 / -4` | Replaced comparison framing with `t3os` acknowledgment | Local green |
| `e6bab0f` | 21 files, `+1221 / -411` | `v0.2.1` fixed all round-1 findings; per-file `bash -n` loop | Local 22/22 unit tests passed |
| `55013cc` | 2 files, `+14 / -1` | `v0.2.2` clean child process reaping in `dos-space` | GitHub Actions `53153699208` failed (unprivileged `nft`) |
| `5d39720` | 13 files, `+222 / -102` | `v0.2.3` fixed round-2 2 P0 / 7 P1 / 4 P2 findings | GitHub Actions `53154317001` failed (same) |
| `3e91c9e` | 2 files, `+7 / -3` | Probed `CAP_NET_ADMIN` and enforced `sudo nft` in `ubuntu-verify` | GitHub Actions `53154413918` passed |
| `8329fcc` | 24 files, `+24 / -226` | Removed `profiles/net-cn/`; Tailscale-only networking | GitHub Actions `53156642936` passed |
| `2ca3676` | 1 file, `+130 / -32` | Rewrote `README.md` with honest test boundaries; made repo public | GitHub Actions `53157128167` passed |

### Four minimal reproductions (2027-01-01)

All checks ran in a temporary directory without modifying any repository files.

```bash
# 1. bash -n with multiple files checks only the first argument
bash -n good.sh broken.sh   # observed rc=0 (silently skipped broken.sh)
bash -n broken.sh           # observed rc=2 (syntax error: unexpected end of file)

# 2. set -euo pipefail is disabled inside an if call stack
# if step_bad; then ...     -> observed rc=0, dummy authkey deleted
# step_good || rc=$?        -> with || return 1, observed rc=1, authkey preserved

# 3. Chromium SingletonLock is a dangling symlink
ln -s "dos-dev-4242" SingletonLock
[ -e SingletonLock ]        # observed rc=1 (false negative)
[ -L SingletonLock ]        # observed rc=0 (detected)

# 4. Python ssl fallback ordering error
# ctx.check_hostname = True; ctx.verify_mode = ssl.CERT_NONE
# observed ValueError: Cannot set verify_mode to CERT_NONE when check_hostname is enabled.
```

### Archive clone full test rerun (2027-01-01, commit `2ca3676`)

Running `./tests/run-tests.sh` on a clean clone of `DavidHLP/DOS` exited `0`: stage `[1/7]` passed per-file syntax checks on 25 shell scripts and 3 Python modules; `[2/7]` secret/PII scan passed; `[3/7]` `sudoers` and `nftables` checks passed; `[4/7]` 24/24 Python unit tests passed; and stages `[5/7]` through `[7/7]` dry-run matrices, `--share` redaction, and CLI checks all passed.
