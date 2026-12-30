export {}
// Continuous falling × cross-stitch "leaves & petals" for article pages only.
// Decorative overlay: fixed, pointer-transparent, weighted toward the outer
// margins and faded to a whisper over the central reading column.
// The stitches share the site's signature × motif and talk to the top cradle
// wave (they are shed from it) and the bottom interlude wave (they settle into
// it and ripple it).

type Tone = "gold" | "rose"

interface Stitch {
  tone: Tone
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
  appear: number // 0..1 fade-in after being shed from a wave
  settle: number // <0 not settling, otherwise seconds since landing began
  lift: boolean // lofted upward out of the bottom wave
  transient: boolean // burst particle, removed instead of recycled
  touchedTop: boolean
}

interface Palette {
  gold: string[]
  rose: string[]
}

const SETTLE_TIME = 0.18
const BURST_MAX = 6

const canvas = document.querySelector<HTMLCanvasElement>("canvas.article-petals")
const ctx = canvas?.getContext("2d") ?? null

if (canvas && ctx) init(canvas, ctx)

function init(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const desktop = window.matchMedia("(min-width: 900px)")

  let vw = 0
  let vh = 0
  let dpr = 1
  let petals: Stitch[] = []
  let bursts: Stitch[] = []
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

  const topWave = document.querySelector<HTMLElement>(".article-stage .article-wave .stitch-wave, .article-wave .stitch-wave--article")
  const bottomWave = document.querySelector<HTMLElement>(".article-interlude .stitch-wave")
  let topRect: DOMRect | null = null
  let bottomRect: DOMRect | null = null
  let lastTopImpulse = -1e9
  let lastBottomImpulse = -1e9

  const stats = {
    frames: 0, count: 0, bursts: 0, running: false, reduced: reduced.matches,
    shedEvents: 0, shedSpawned: 0, liftSpawned: 0, landings: 0, topImpulses: 0,
    spawnedFromTop: 0, motif: "x"
  }
  ;(window as unknown as { __articlePetals: typeof stats }).__articlePetals = stats

  // Live theme palette straight from the weave tokens, so dark & light stay in sync.
  function readPalette(): Palette {
    const cs = getComputedStyle(document.documentElement)
    const night = document.documentElement.hasAttribute("data-night")
    const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback
    const gold = v("--weave-gold", "#df9238")
    const bright = v("--weave-bright", "#f6c462")
    const mid = v("--weave-mid", night ? "#a86420" : "#ce9248")
    const pink = v("--weave-pink", night ? "#f4a0bd" : "#e27898")
    const cream = v("--weave-cream", night ? "#fff8ec" : "#f4afc4")
    return { gold: [gold, bright, mid], rose: [pink, cream, pink] }
  }

  const rand = (a: number, b: number) => a + Math.random() * (b - a)
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
  const smooth = (t: number) => {
    const k = clamp(t, 0, 1)
    return k * k * (3 - 2 * k)
  }

  function targetCount() {
    return desktop.matches ? 17 : 8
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
    colLeft = l
    colRight = rgt
  }

  function refreshWaves() {
    topRect = topWave ? topWave.getBoundingClientRect() : null
    bottomRect = bottomWave ? bottomWave.getBoundingClientRect() : null
  }

  function inView(r: DOMRect | null, pad = 0) {
    return !!r && r.height > 2 && r.bottom > -pad && r.top < vh + pad
  }

  // Horizontal opacity mask: gentle full strength in the outer margins,
  // whisper-quiet across the central reading column.
  function mask(x: number) {
    const outer = desktop.matches ? 1 : 0.72 // mobile: margins are narrow, keep softer overall
    const marginAlpha = 0.72 * outer
    const columnAlpha = 0.14 * (desktop.matches ? 1 : 0.9)
    if (x >= colLeft && x <= colRight) return columnAlpha
    const dist = x < colLeft ? colLeft - x : x - colRight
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

  function sideOf(x: number): -1 | 0 | 1 {
    if (x < colLeft) return -1
    if (x > colRight) return 1
    return 0
  }

  function makeStitch(initial: boolean): Stitch {
    const depth = rand(0.72, 1)
    const tone: Tone = Math.random() < 0.46 ? "rose" : "gold"
    const { x, side } = spawnX()
    const mobileScale = desktop.matches ? 1 : 0.8
    const p: Stitch = {
      tone,
      x,
      y: initial ? rand(-20, vh + 20) : rand(-60, -20),
      size: rand(15, 22) * depth * mobileScale,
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
      marginSide: side,
      appear: 1,
      settle: -1,
      lift: false,
      transient: false,
      touchedTop: false
    }
    if (!initial) shedFromTop(p)
    return p
  }

  // When the top cradle wave is in (or near) view, respawning stitches emerge
  // from its band instead of popping in above the viewport.
  function shedFromTop(p: Stitch) {
    if (!inView(topRect, 80) || !topRect) return
    const h = topRect.height
    p.y = rand(topRect.top + h * 0.3, topRect.top + h * 0.72)
    p.appear = 0
    p.touchedTop = true
    stats.spawnedFromTop++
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
    refreshWaves()
    const n = targetCount()
    if (petals.length > n) petals.length = n
    while (petals.length < n) petals.push(makeStitch(true))
    stats.count = petals.length
    if (reduced.matches) ctx.clearRect(0, 0, vw, vh)
    else if (!running) draw()
  }

  // Signature chunky × : two perpendicular square-capped strokes, like the weave.
  function drawStitch(p: Stitch) {
    const colors = p.tone === "rose" ? palette.rose : palette.gold
    const arm = p.size * 0.36
    ctx.strokeStyle = colors[p.color % colors.length]
    ctx.lineWidth = Math.max(1.6, p.size * 0.2)
    ctx.lineCap = "square"
    ctx.lineJoin = "miter"
    ctx.beginPath()
    ctx.moveTo(-arm, -arm)
    ctx.lineTo(arm, arm)
    ctx.moveTo(arm, -arm)
    ctx.lineTo(-arm, arm)
    ctx.stroke()
  }

  function drawOne(p: Stitch) {
    const x = p.x + Math.sin(p.swayPhase) * p.swayAmp
    const y = p.y - scrollDrift * 0.6 * p.depth
    // Fade in near the top and out near the bottom so recycling is invisible.
    const topEdge = p.touchedTop || p.lift ? 1 : smooth((y + 30) / 90)
    const bottomEdge = inView(bottomRect) ? 1 : smooth((vh + 30 - y) / 90)
    let a = p.alpha * mask(x) * topEdge * bottomEdge * smooth(p.appear)
    if (p.settle >= 0) a *= 1 - clamp(p.settle / SETTLE_TIME, 0, 1)
    if (a <= 0.004) return
    const foreshorten = Math.cos(p.flip)
    ctx.save()
    ctx.globalAlpha = a * (0.72 + 0.28 * Math.abs(foreshorten))
    ctx.translate(x, y)
    ctx.rotate(p.rot)
    // Tumble: foreshorten one axis as the stitch turns over in the air.
    ctx.scale(Math.sign(foreshorten || 1) * Math.max(0.3, Math.abs(foreshorten)), 1)
    ctx.transform(1, 0, Math.sin(p.flip * 0.5) * 0.22, 1, 0, 0)
    drawStitch(p)
    ctx.restore()
  }

  function draw() {
    ctx.clearRect(0, 0, vw, vh)
    refreshBounds(performance.now())
    for (const p of petals) drawOne(p)
    for (const p of bursts) drawOne(p)
  }

  function impulse(x: number, y: number, strength: number) {
    window.dispatchEvent(new CustomEvent("dusknotes:sandwave-impulse", {
      detail: { clientX: x, clientY: y, vx: 0, vy: 0, strength }
    }))
  }

  function recycle(p: Stitch) {
    Object.assign(p, makeStitch(false))
  }

  function stepOne(p: Stitch, dt: number): boolean {
    // Returns false when a transient stitch is finished.
    if (p.appear < 1) p.appear = Math.min(1, p.appear + dt / 0.6)
    p.swayPhase += p.swaySpeed * dt
    p.flip += p.flipSpeed * dt
    p.rot += p.vr * dt
    p.wx *= Math.exp(-dt * 1.6)
    p.wy *= Math.exp(-dt * 1.6)

    if (p.settle >= 0) {
      p.settle += dt
      p.y += p.vy * 0.15 * dt
      if (p.settle >= SETTLE_TIME) {
        if (p.transient) return false
        recycle(p)
      }
      return true
    }

    let pull = 0
    if (p.marginSide === -1 && p.x > railLeft + 40) pull = -6
    if (p.marginSide === 1 && p.x < railRight - 40) pull = 6
    if (p.marginSide !== 0 && (p.x < -30 || p.x > vw + 30)) pull = p.x < 0 ? 8 : -8
    p.x += (p.drift + p.wx + pull + Math.cos(p.swayPhase) * 3) * dt

    if (p.lift) {
      // Lofted out of the bottom wave: rise, slow, then flutter back down.
      p.vy += 95 * dt
      if (p.vy > 24) p.lift = false
    }
    const prevY = p.y
    p.y += (p.vy + p.wy) * dt
    const x = p.x + Math.sin(p.swayPhase) * p.swayAmp

    // Passing down through the visible top wave: whisper-light ripple, throttled.
    if (topRect && inView(topRect) && p.vy > 0) {
      const exit = topRect.top + topRect.height * 0.75
      if (!p.touchedTop && prevY < exit && p.y >= exit) {
        p.touchedTop = true
        if (time - lastTopImpulse > 0.9) {
          lastTopImpulse = time
          impulse(x, p.y, 16)
          stats.topImpulses++
        }
      }
    }

    // Reaching the upper ridge of the visible bottom wave: settle in and ripple it.
    if (bottomRect && inView(bottomRect) && p.vy > 0 && !p.lift) {
      const ridge = bottomRect.top + bottomRect.height * 0.3
      if (prevY < ridge && p.y >= ridge && p.y <= bottomRect.bottom) {
        p.settle = 0
        stats.landings++
        if (time - lastBottomImpulse > 0.22) {
          lastBottomImpulse = time
          impulse(x, ridge + bottomRect.height * 0.08, 34)
        }
        return true
      }
    }

    if (p.y > vh + 40) {
      if (p.transient) return false
      recycle(p)
    } else if (p.y < -80) {
      if (p.transient) return false
      p.y = vh + 30
    }
    if (p.marginSide === 0 && (p.x < -40 || p.x > vw + 40)) p.x = clamp(p.x, -40, vw + 40)
    return true
  }

  function step(dt: number) {
    time += dt
    refreshWaves()
    const sy = window.scrollY
    scrollDrift += (sy - lastScroll) * 0.12
    lastScroll = sy
    scrollDrift *= Math.exp(-dt * 2.2)
    scrollDrift = clamp(scrollDrift, -40, 40)

    for (const p of petals) stepOne(p, dt)
    if (bursts.length) bursts = bursts.filter(p => stepOne(p, dt))
    stats.bursts = bursts.length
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

  // Pointer swept across a weave band: shake loose (top) or lift (bottom) a few ×.
  function onWeaveShed(ev: Event) {
    if (reduced.matches || document.visibilityState === "hidden" || disposed) return
    const d = (ev as CustomEvent).detail as { clientX: number; clientY: number; vx: number; vy: number; role: "top" | "bottom" } | undefined
    if (!d) return
    stats.shedEvents++
    refreshWaves()
    const room = BURST_MAX - bursts.length
    if (room <= 0) return
    const n = Math.min(room, Math.random() < 0.5 ? 1 : 2)
    for (let k = 0; k < n; k++) {
      const p = makeStitch(true)
      p.transient = true
      p.x = d.clientX + rand(-14, 14)
      p.marginSide = sideOf(p.x)
      p.appear = 0
      if (d.role === "bottom") {
        p.y = d.clientY + rand(-6, 4)
        p.vy = -rand(55, 85)
        p.lift = true
        p.wx = clamp((d.vx || 0) * 0.02, -30, 30)
        p.tone = Math.random() < 0.5 ? "rose" : "gold"
        p.color = 1 // brightest highlight so the lifted stitch sparkles
        stats.liftSpawned++
      } else {
        p.y = d.clientY + rand(-4, 8)
        p.vy = rand(14, 26)
        p.wx = clamp((d.vx || 0) * 0.025, -30, 30)
        p.touchedTop = true
        stats.shedSpawned++
      }
      bursts.push(p)
    }
    stats.bursts = bursts.length
    start()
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

  function onScroll() {
    boundsAt = -1e9
  }

  function onReducedChange() {
    stats.reduced = reduced.matches
    if (reduced.matches) {
      stop()
      bursts = []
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
    window.removeEventListener("dusknotes:weave-shed", onWeaveShed)
    window.removeEventListener("scroll", onScroll)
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
    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("dusknotes:theme", onTheme)
    window.addEventListener("dusknotes:weave-shed", onWeaveShed)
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
