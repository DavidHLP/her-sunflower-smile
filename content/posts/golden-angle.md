---
title: "用代码种出一朵向日葵"
date: "2026-12-21"
topics: [javascript, canvas]
description: "用 JavaScript 和黄金角排布 1,200 粒种子，拖动滑块，看看螺旋怎样变成辐条。"
titleEn: "Growing a sunflower with code"
descriptionEn: "Plot 1,200 seeds with JavaScript, then tweak the angle to turn spirals into spokes."
experiment: true
feedId: "urn:uuid:b8aed135-c94e-5eb1-aa23-d9307534d1a3"
---

## 花盘里的秩序 {#start}

向日葵是我桌面上一直没换掉的那束光。打开编辑器，花瓣就藏在窗口后面。等我合上最后一个窗口，才又看见那一整片金黄。最近再看它的时候，我的目光停在了最暗的地方。

沿着花盘边缘的一粒籽往里看，你很容易找到一条往左弯的弧线。把视线往旁边挪一点，又会看见一条往右弯的。这两条线甚至能穿过同一粒籽。如果让我用代码画出它们，我大概会先写两个循环，一个顺时针，一个逆时针。

可这样写，很快就会碰到一个麻烦。两组曲线在哪里交叉？交叉点上的籽归哪个循环画？我在草稿里给自己留了一个更小的问题。

> 假设手里只有一粒种子，上一粒刚放下，这一粒该放在哪儿？

于是我把第一粒放在画布中心。以后每放一粒，就从上一次的方向再转过一个固定的角度，离中心也稍微远一点。只要知道种子的编号，就能算出它的方向和距离。纸上那两组纠缠的曲线，暂时都可以忘掉。

## 半径的秘密 {#radius}

最顺手的写法是让半径等于编号乘以间距。第一粒走一步，第二粒走两步。试着在纸上画几个同心圆，就会发现，外圈的周长越来越大，同样宽的一圈地能容下更多种子。每次只多放一粒，越靠边就越空。

不妨换一种算法，给每粒籽分一块同样大小的地。画到第 100 粒时，整个圆占 100 份。画到第 400 粒时，我需要四倍的面积。圆的面积跟半径的平方成正比，所以这一次，半径只要翻一倍。

写进程序里，距离就成了 `r = c × √n`。编号 `n` 从零开始，常数 `c` 决定整朵花铺得有多开。换一个角度看，每次多走的那一小步都在缩短，恰好补偿了外圈越来越长的周长。

> [!quote] 我只写了每一粒种子落下的位置。退后一步，才看见它们之间的螺旋。

## 把公式写进画布 {#code}

距离有了，还差一个方向。把一整圈按黄金比例分成一长一短两段，短弧对应的圆心角约为 137.508°。下面用弧度直接计算这个角，省去把小数抄回程序时丢掉的那几位精度。

在浏览器里打开一张空白页，把这段代码粘到开发者工具的控制台里运行。它会添加一张 480 像素见方的画布。试着先把循环上限改成 50，再改回 1200，看看最里面的点有没有挪动。

```js
(() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 480
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'oklch(21% 0.007 34)'
  ctx.fillRect(0, 0, 480, 480)
  ctx.translate(240, 240)

  // 黄金角，单位为弧度
  const angle = Math.PI * (3 - Math.sqrt(5))
  ctx.fillStyle = 'oklch(82% 0.114 74)'
  for (let n = 0; n < 1200; n++) {
    const r = 6 * Math.sqrt(n)
    const x = r * Math.cos(n * angle)
    const y = r * Math.sin(n * angle)
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
  }
})()
```

这里有两个容易忽略的细节。画布的原点默认在左上角，先把它移到正中央，负坐标才有地方落脚。还有，画布的纵轴朝下，正角度会顺时针转。把 `y` 的符号反过来，你就能得到另一朵左右旋向互换的花。

还有一行我很喜欢，`beginPath()`。每一粒籽都有自己的路径，画完便结束。那些从中心一路延伸到边缘的线，画布其实一条也没收到。

## 转动黄金角 {#experiment}

下面这张图固定了 1,200 粒种子的位置半径，只把每一步的转角交给你。先点一下 135°，再慢慢往右拖。留意花盘的外沿，那里总是最先显出变化。

<figure class="experiment" data-od-id="interactive-figure">
<div class="lab-box">
<div class="panel row">
<label data-en="Angle per seed" for="angle">每粒转角</label><output for="angle" id="degrees">137.508°</output>
<div class="presets">
<button class="minor" data-en="Try 135°" data-od-id="angle-135" id="spokes">试试 135°</button>
<button class="minor" data-en="Reset to golden angle" data-od-id="angle-reset" id="reset">恢复黄金角</button>
</div>
<input data-od-id="angle-input" id="angle" max="140" min="135" step="0.001" type="range" value="137.508"/>
</div>
<canvas aria-label="随转角变化的种子分布" height="896" id="seeds" role="img" width="896"></canvas>
</div>
<figcaption class="small" data-en="All 1,200 seeds use the same turn angle.">1,200 粒种子，每一步都转过相同的角度。</figcaption>
</figure>

1. 停在 `135°`。转八次刚好走完三圈，于是第九粒又回到第一粒的方向。反复走下去，画面里只剩八根辐条。
1. 试试 `137.500°`。它等于一圈的 55/144，走到第 144 步就会重复方向。小小的间隙在外圈逐渐连成线。
1. 点「恢复黄金角」。理想的黄金角占整圈的比例是无理数，转有限次不会精确回到原方向。眼前的曲线，来自那些差一点就相遇的点。

为什么滑块挪动那么一点，花就变了样？每一步只差 0.008°，走上一千步，就差了整整 8°。离中心越远，同一个角度所扫过的弧也越长。靠近中心的点还在原地附近，最外面的一圈早已走出去好几粒籽的距离。

## 给花留一点偏差 {#finish}

画到这里，已经有了一枚很漂亮的圆盘。可把它放回深胡桃色的背景上，怎么看都像一枚干净的金属齿轮。要让它接近桌面上的向日葵，我还想给它一点不整齐的地方。

下图里，每片花瓣的尖端都偏向略有不同的方向。花心的一粒粒小圆点也被压成了椭圆，边缘落了一点亮色。为了让刷新前后的花仍然是同一朵，我给这些细小的偏差用了固定的随机种子。这样，调整一条花瓣的弧线时，就看得出究竟是哪一笔产生了效果。

<figure class="flower" data-od-id="flower-illustration"><canvas aria-label="程序绘制的向日葵" data-en-aria-label="A sunflower drawn in JavaScript" height="1600" id="bloom" role="img" width="1600"></canvas></figure>

这张图只是在模拟花盘的排列。真实的花还要面对阳光、风和身旁的叶子。我尤其喜欢它们长得有点歪的样子。写完这篇文章，我把编辑器收起来，对着桌面上的那朵花，又从外沿往里数了一遍。

继续动手试试　[The Coding Train 的叶序编程练习 ↗](https://thecodingtrain.com/challenges/30-phyllotaxis)

<!-- English -->

## A pattern in the seed head {#start}

The sunflowers on my desktop have been there for ages. As soon as I open my editor, they disappear. Close the last window and I get a whole field of gold back. Lately I’ve been drawn to the darkest part of the picture.

Pick a seed at the edge of the disk and follow the curve inward. It bends to the left. Look again and you can trace another curve bending to the right through that very same seed. My first instinct was to write two loops, one for each direction.

That left me with a headache. Where do the spirals cross? Which loop gets to draw the seed at the intersection? I scribbled a simpler question in my notebook.

> I’ve just placed a seed. Where does the next one go?

I put the first seed in the center. For each new seed, I turn through a fixed angle and move a little farther out. The seed’s index gives me both its distance and its direction. I can forget about those two sets of curves for now.

## Why the radius grows slowly {#radius}

The obvious thing to try is a radius proportional to the index. One step for the first seed, two for the second. Draw a few concentric rings of equal width on paper. The farther out you go, the more seeds a ring can hold. Put just one in each ring and the edge gets awfully sparse.

What if each seed gets the same amount of space? A hundred seeds take up a hundred units of area. Four hundred seeds need four times that. The area of a circle scales with the square of its radius, so I only have to double the radius.

In code, that gives me `r = c × √n`. The index `n` starts at zero, and `c` controls the overall spacing. Each step outward gets a little shorter, making up for the extra circumference.

> [!quote] I told the computer where to put each seed. I had to step back to see the spirals.

## Drawing on a canvas {#code}

That takes care of distance. Now for direction. Split a circle into two arcs in the golden ratio. The shorter one spans about 137.508°. I’ll calculate it directly in radians to avoid rounding it off.

Open a blank browser tab and paste this snippet into the developer console. It adds a 480 by 480 canvas. Try changing the loop bound to 50, then back to 1,200. Watch the dots closest to the center.

```js
(() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 480
  document.body.append(canvas)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'oklch(21% 0.007 34)'
  ctx.fillRect(0, 0, 480, 480)
  ctx.translate(240, 240)

  // Golden angle in radians
  const angle = Math.PI * (3 - Math.sqrt(5))
  ctx.fillStyle = 'oklch(82% 0.114 74)'
  for (let n = 0; n < 1200; n++) {
    const r = 6 * Math.sqrt(n)
    const x = r * Math.cos(n * angle)
    const y = r * Math.sin(n * angle)
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
  }
})()
```

Two details are easy to miss. Canvas puts the origin in the top left, so I move it to the center to make room for negative coordinates. And since the y-axis points down, positive angles run clockwise. Negate `y` to reverse the spirals.

My favorite line is `beginPath()`. Each seed gets its own path. The canvas never sees a single line connecting the center to the rim.

## Playing with the angle {#experiment}

All 1,200 seeds keep their distance from the center. You control the angle between successive seeds. Try 135°, then slowly drag the slider to the right. Keep an eye on the rim. That’s where the changes show up first.

1. At `135°`, eight steps take you around exactly three times. Seed nine lines up with seed one. Keep going and you get eight spokes.
1. Try `137.500°`. That’s 55/144 of a turn, so the direction repeats after 144 steps. The little gaps start to line up near the rim.
1. Choose “Reset to golden angle.” The exact golden angle is an irrational fraction of a turn. You never land on precisely the same ray. The curves you see come from all those near misses.

How can such a tiny nudge change the picture so much? A difference of 0.008° per seed adds up to 8° after a thousand steps. At a larger radius the same angle sweeps out a longer arc. The inner seeds barely move while the outer ones shift several seed widths.

## A little imperfection {#finish}

I had a lovely disk. Against a dark walnut background, though, it looked like a freshly machined gear. I wanted some of the unevenness of the flower on my desktop.

In the drawing below, each petal points in a slightly different direction. I flattened the seeds into ellipses and put a glint on one edge. A fixed random seed gives me the same flower on every refresh. When I tweak the curve of a petal, I can see exactly what changed.

This only models the arrangement of the seeds. Real sunflowers have to contend with wind, sunlight, and the leaves next door. I like the ones that grow a little crooked. When I finished writing, I closed my editor and counted inward from the edge one more time.

Try it yourself　[The Coding Train’s phyllotaxis challenge ↗](https://thecodingtrain.com/challenges/30-phyllotaxis)
