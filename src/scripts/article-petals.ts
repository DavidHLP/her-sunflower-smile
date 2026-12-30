export {}
// Continuous falling petals & autumn leaves for article pages only.
// Decorative overlay: fixed, pointer-transparent, weighted toward the outer
// margins and faded to a whisper over the central reading column.

type Kind = "petal" | "leaf" | "ginkgo"

interface Petal {
  kind: Kind
  x: number // anchor x (sway is applied around it)
  y: number
  size: number
  depth: number // 0.55 (far, small, slow, faint) .. 1 (near)
  vy: number
  rot: number
  vr: number
  flip: number
  flipSpeed: number
  swayPhase: number
  swaySpeed: number
  swayAmp: number
  drift: number // slow horizontal drift
  wx: number // wind impulse from pointer
  wy: number
  alpha: number
  color: number
  marginSide: -1 | 0 | 1
}

interface Palette {
  gold: string[]
  rose: string[]
  vein: string
}

const DARK: Palette = {
  gold: ["#df9238", "#f6c462", "#b87028"],
  rose: ["#f4a0bd", "#e588a8", "#fff3e4"],
  vein: "rgba(60, 34, 16, 0.38)"
}
const LIGHT: Palette = {
  gold: ["#d68f2c", "#eab048", "#c48236"],
  rose: ["#df7696", "#f0a3bc", "#e88aa6"],
  vein: "rgba(92, 52, 18, 0.32)"
}

const canvas = document.querySelector<HTMLCanvasElement>("canvas.article-petals")
const ctx = canvas?.getContext("2d") ?? null

if (canvas && ctx) init(canvas, ctx)

function init(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const desktop = window.matchMedia("(min-width: 900px)")

  let vw = 0
  let vh = 0
  let dpr = 1
  let petals: Petal[] = []
  let palette = readPalette()
  let raf = 0
  let last = 0
  let time = 0
  let running = false
  let disposed = false
  let resizeTimer = 0

  // Reading column bounds (viewport x), refreshed lazily.
  let colLeft = 0
  let colRight = 0
  let railLeft = 0
  let railRight = 0
  let boundsAt = -1e9

  // Pointer breeze
  let lastPx = 0
  let lastPy = 0
  let lastPt = 0

  // Scroll parallax
  let lastScroll = window.scrollY
  let scrollDrift = 0

  const stats = { frames: 0, count: 0, running: false, reduced: reduced.matches }
  ;(window as unknown as { __articlePetals: typeof stats }).__articlePetals = stats

  function readPalette(): Palette {
    return document.documentElement.hasAttribute("data-night") ? DARK : LIGHT
  }

  const rand = (a: number, b: number) => a + Math.random() * (b - a)
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
  const smooth = (t: number) => {
    const k = clamp(t, 0, 1)
    return k * k * (3 - 2 * k)
  }

  function targetCount() {
    return desktop.matches ? 16 : 7
  }

  function refreshBounds(now: number) {
    if (now - boundsAt < 500) return
    boundsAt = now
    const frame = document.querySelector<HTMLElement>(".read, .essay-folio")
    if (frame) {
      const r = frame.getBoundingClientRect()
      railLeft = r.left
      railRight = r.right
    } else {
      railLeft = vw * 0.1
      railRight = vw * 0.9
    }
    // Union of the prose column(s): standard article prose, or essay measures.
    const nodes = document.querySelectorAll<HTMLElement>(".prose, .folio-measure, .folio-stagger, .folio-intro")
    let l = Infinity
    let rgt = -Infinity
    nodes.forEach(n => {
      const r = n.getBoundingClientRect()
      if (r.width < 40) return
      l = Math.min(l, r.left)
      rgt = Math.max(rgt, r.right)
    })
    if (!Number.isFinite(l)) {
      l = railLeft
      rgt = railRight
    }
    // Never let the "column" be narrower than a sensible reading width on wide screens.
    colLeft = l
    colRight = rgt
  }

  // Horizontal opacity mask: gentle full strength in the outer margins,
  // whisper-quiet across the central reading column.
  function mask(x: number) {
    const outer = desktop.matches ? 1 : 0.72 // mobile: margins are narrow, keep softer overall
    const marginAlpha = 0.7 * outer
    const columnAlpha = 0.15 * (desktop.matches ? 1 : 0.9)
    if (x >= colLeft && x <= colRight) return columnAlpha
    const dist = x < colLeft ? colLeft - x : x - colRight
    // Transition band spans from the column edge out to the rail and a little beyond.
    const band = Math.max(48, (x < colLeft ? colLeft - railLeft : railRight - colRight) + 24)
    return columnAlpha + (marginAlpha - columnAlpha) * smooth(dist / band)
  }

  function marginWidth(side: -1 | 1) {
    return side < 0 ? railLeft : vw - railRight
  }

  function spawnX(): { x: number; side: -1 | 0 | 1 } {
    const leftRoom = marginWidth(-1)
    const rightRoom = marginWidth(1)
    const roll = Math.random()
    if (desktop.matches && leftRoom > 60 && rightRoom > 60) {
      if (roll < 0.44) return { x: rand(-10, railLeft + 28), side: -1 }
      if (roll < 0.88) return { x: rand(railRight - 28, vw + 10), side: 1 }
      return { x: rand(railLeft, railRight), side: 0 }
    }
    // Narrow screens: hug the edges, occasionally cross.
    if (roll < 0.42) return { x: rand(-6, vw * 0.16), side: -1 }
    if (roll < 0.84) return { x: rand(vw * 0.84, vw + 6), side: 1 }
    return { x: rand(vw * 0.16, vw * 0.84), side: 0 }
  }

  function makePetal(initial: boolean): Petal {
    const depth = rand(0.72, 1)
    const roll = Math.random()
    const kind: Kind = roll < 0.52 ? "petal" : roll < 0.82 ? "leaf" : "ginkgo"
    const { x, side } = spawnX()
    const mobileScale = desktop.matches ? 1 : 0.8
    const base = kind === "petal" ? rand(17, 24) : rand(20, 28)
    return {
      kind,
      x,
      y: initial ? rand(-20, vh + 20) : rand(-60, -20),
      size: base * depth * mobileScale,
      depth,
      vy: rand(16, 30) * (0.6 + 0.4 * depth),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.7, 0.7),
      flip: rand(0, Math.PI * 2),
      flipSpeed: rand(0.8, 1.8),
      swayPhase: rand(0, Math.PI * 2),
      swaySpeed: rand(0.35, 0.8),
      swayAmp: rand(10, 26) * depth,
      drift: rand(-4, 4) + 2.5, // slight prevailing breeze to the right
      wx: 0,
      wy: 0,
      alpha: rand(0.86, 1) * (0.82 + 0.18 * depth),
      color: Math.floor(Math.random() * 3),
      marginSide: side
    }
  }

  function resize() {
    vw = window.innerWidth
    vh = window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(vw * dpr)
    canvas.height = Math.round(vh * dpr)
    canvas.style.width = vw + "px"
    canvas.style.height = vh + "px"
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    boundsAt = -1e9
    const n = targetCount()
    if (petals.length > n) petals.length = n
    while (petals.length < n) petals.push(makePetal(true))
    stats.count = petals.length
    if (reduced.matches) ctx.clearRect(0, 0, vw, vh)
    else if (!running) draw()
  }

  function drawPetalShape(p: Petal) {
    const s = p.size
    const colors = p.kind === "petal" ? palette.rose : palette.gold
    ctx.fillStyle = colors[p.color % colors.length]
    ctx.beginPath()
    if (p.kind === "petal") {
      // Curved teardrop with a soft notch at the tip.
      ctx.moveTo(0, s * 0.5)
      ctx.bezierCurveTo(s * 0.62, s * 0.22, s * 0.5, -s * 0.42, s * 0.1, -s * 0.5)
      ctx.quadraticCurveTo(0, -s * 0.36, -s * 0.1, -s * 0.5)
      ctx.bezierCurveTo(-s * 0.5, -s * 0.42, -s * 0.62, s * 0.22, 0, s * 0.5)
    } else if (p.kind === "leaf") {
      // Tapered autumn leaf.
      ctx.moveTo(0, -s * 0.55)
      ctx.bezierCurveTo(s * 0.42, -s * 0.3, s * 0.4, s * 0.22, 0, s * 0.5)
      ctx.bezierCurveTo(-s * 0.4, s * 0.22, -s * 0.42, -s * 0.3, 0, -s * 0.55)
    } else {
      // Ginkgo fan with a small central notch.
      ctx.moveTo(0, s * 0.42)
      ctx.bezierCurveTo(-s * 0.2, s * 0.1, -s * 0.62, -s * 0.05, -s * 0.5, -s * 0.36)
      ctx.quadraticCurveTo(-s * 0.26, -s * 0.5, -s * 0.05, -s * 0.34)
      ctx.quadraticCurveTo(0, -s * 0.26, s * 0.05, -s * 0.34)
      ctx.quadraticCurveTo(s * 0.26, -s * 0.5, s * 0.5, -s * 0.36)
      ctx.bezierCurveTo(s * 0.62, -s * 0.05, s * 0.2, s * 0.1, 0, s * 0.42)
    }
    ctx.closePath()
    ctx.fill()
    if (p.kind !== "petal" && s > 9) {
      ctx.strokeStyle = palette.vein
      ctx.lineWidth = Math.max(0.6, s * 0.045)
      ctx.beginPath()
      if (p.kind === "leaf") {
        ctx.moveTo(0, -s * 0.46)
        ctx.lineTo(0, s * 0.62)
      } else {
        ctx.moveTo(0, s * 0.62)
        ctx.lineTo(0, s * 0.3)
      }
      ctx.stroke()
    }
  }

  function draw() {
    ctx.clearRect(0, 0, vw, vh)
    refreshBounds(performance.now())
    for (const p of petals) {
      const x = p.x + Math.sin(p.swayPhase) * p.swayAmp
      const y = p.y - scrollDrift * 0.6 * p.depth
      // Fade in near the top and out near the bottom so recycling is invisible.
      const edge = smooth((y + 30) / 90) * smooth((vh + 30 - y) / 90)
      const a = p.alpha * mask(x) * edge
      if (a <= 0.004) continue
      const foreshorten = Math.cos(p.flip)
      ctx.save()
      ctx.globalAlpha = a * (0.72 + 0.28 * Math.abs(foreshorten))
      ctx.translate(x, y)
      ctx.rotate(p.rot)
      ctx.scale(Math.sign(foreshorten || 1) * Math.max(0.42, Math.abs(foreshorten)), 1)
      // A gentle skew gives the tumble a 3D curl.
      ctx.transform(1, 0, Math.sin(p.flip * 0.5) * 0.22, 1, 0, 0)
      drawPetalShape(p)
      ctx.restore()
    }
  }

  function step(dt: number) {
    time += dt
    // Scroll parallax: ease the accumulated drift back to zero.
    const sy = window.scrollY
    scrollDrift += (sy - lastScroll) * 0.12
    lastScroll = sy
    scrollDrift *= Math.exp(-dt * 2.2)
    scrollDrift = clamp(scrollDrift, -40, 40)

    for (const p of petals) {
      p.swayPhase += p.swaySpeed * dt
      p.flip += p.flipSpeed * dt
      p.rot += p.vr * dt
      // Wind impulses decay smoothly.
      p.wx *= Math.exp(-dt * 1.6)
      p.wy *= Math.exp(-dt * 1.6)
      // Margin particles are gently pulled back toward their margin so the
      // field stays weighted to the sides over long sessions.
      let pull = 0
      if (p.marginSide === -1 && p.x > railLeft + 40) pull = -6
      if (p.marginSide === 1 && p.x < railRight - 40) pull = 6
      if (p.marginSide !== 0 && (p.x < -30 || p.x > vw + 30)) pull = p.x < 0 ? 8 : -8
      p.x += (p.drift + p.wx + pull + Math.cos(p.swayPhase) * 3) * dt
      p.y += (p.vy + p.wy) * dt
      if (p.y > vh + 40) {
        Object.assign(p, makePetal(false))
      } else if (p.y < -80) {
        p.y = vh + 30
      }
      if (p.marginSide === 0 && (p.x < -40 || p.x > vw + 40)) p.x = clamp(p.x, -40, vw + 40)
    }
  }

  function frame(now: number) {
    if (disposed || !running) return
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    step(dt)
    draw()
    stats.frames++
    raf = requestAnimationFrame(frame)
  }

  function start() {
    if (disposed || running || reduced.matches || document.visibilityState === "hidden") return
    running = true
    stats.running = true
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function stop() {
    running = false
    stats.running = false
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  function onPointerMove(e: PointerEvent) {
    if (e.pointerType === "touch") return
    const now = performance.now()
    const dt = Math.max(8, now - lastPt) / 1000
    if (lastPt) {
      const dx = e.clientX - lastPx
      const dy = e.clientY - lastPy
      const speed = Math.hypot(dx, dy) / dt
      if (speed > 20) {
        const strength = clamp(speed / 1800, 0, 1)
        for (const p of petals) {
          const x = p.x + Math.sin(p.swayPhase) * p.swayAmp
          const d = Math.hypot(x - e.clientX, p.y - e.clientY)
          if (d > 150) continue
          const falloff = 1 - d / 150
          // Bounded impulse: at most ~26 px/s sideways, ~14 px/s vertically.
          p.wx = clamp(p.wx + (dx / dt) * 0.012 * strength * falloff, -26, 26)
          p.wy = clamp(p.wy + (dy / dt) * 0.006 * strength * falloff, -14, 14)
        }
        if (!running) start()
      }
    }
    lastPx = e.clientX
    lastPy = e.clientY
    lastPt = now
  }

  function onResize() {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(resize, 150)
  }

  function onVisibility() {
    if (document.visibilityState === "hidden") stop()
    else start()
  }

  function onTheme() {
    palette = readPalette()
    if (!running && !reduced.matches) draw()
  }

  function onReducedChange() {
    stats.reduced = reduced.matches
    if (reduced.matches) {
      stop()
      ctx.clearRect(0, 0, vw, vh)
      canvas.hidden = true
      window.removeEventListener("pointermove", onPointerMove)
    } else {
      canvas.hidden = false
      window.addEventListener("pointermove", onPointerMove, { passive: true })
      resize()
      start()
    }
  }

  const themeObserver = new MutationObserver(onTheme)
  const boundsObserver = new MutationObserver(() => {
    boundsAt = -1e9
    if (!running && !reduced.matches) draw()
  })

  function teardown() {
    disposed = true
    stop()
    window.clearTimeout(resizeTimer)
    window.removeEventListener("resize", onResize)
    document.removeEventListener("visibilitychange", onVisibility)
    window.removeEventListener("dusknotes:theme", onTheme)
    window.removeEventListener("pagehide", teardown)
    window.removeEventListener("pointermove", onPointerMove)
    themeObserver.disconnect()
    boundsObserver.disconnect()
    reduced.removeEventListener("change", onReducedChange)
    desktop.removeEventListener("change", onResize)
  }

  function bind() {
    window.addEventListener("resize", onResize, { passive: true })
    window.addEventListener("pagehide", teardown)
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("dusknotes:theme", onTheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-night"] })
    boundsObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] })
    reduced.addEventListener("change", onReducedChange)
    desktop.addEventListener("change", onResize)
    if (!reduced.matches) window.addEventListener("pointermove", onPointerMove, { passive: true })
  }
  bind()
  window.addEventListener("pageshow", event => {
    if (!disposed || !(event as PageTransitionEvent).persisted) return
    disposed = false
    bind()
    palette = readPalette()
    resize()
    if (reduced.matches) onReducedChange()
    else start()
  })

  resize()
  if (reduced.matches) {
    canvas.hidden = true
    ctx.clearRect(0, 0, vw, vh)
    return
  }
  draw()
  start()
}
