// Interactive sand-wave physics for the full-bleed × tapestries.
// Progressive enhancement: the server-rendered SVG stays the baseline and is
// only hidden once a pixel-matched canvas has drawn its resting frame.

type Tone = "ghost" | "deep" | "mid" | "gold" | "bright" | "pink" | "cream"
const TONES: Tone[] = ["ghost", "deep", "mid", "gold", "bright", "pink", "cream"]

interface Grid {
  svg: SVGSVGElement
  cols: number
  rows: number
  step: number
  padX: number
  padY: number
  r: number
  vw: number
  vh: number
  tones: Uint8Array
}

interface Band {
  el: HTMLElement
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  grids: Grid[]
  active: Grid | null
  n: number
  dx: Float32Array
  dy: Float32Array
  vx: Float32Array
  vy: Float32Array
  h: Float32Array
  vh: Float32Array
  e: Float32Array
  cssW: number
  cssH: number
  scale: number
  dpr: number
  visible: boolean
  running: boolean
  last: number
  energy: number
  calm: number
  rest: HTMLCanvasElement | null
  restKey: string
}

const RADIUS = 128
const STIFF = 78
const DAMP = 11.5
const WAVE_C = 46
const WAVE_DAMP = 5.6
const WAVE_RESTORE = 18

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
const bands: Band[] = []
let palette: Record<Tone, string> = {} as Record<Tone, string>
let pinkRGB: [number, number, number] = [242, 156, 184]
let creamRGB: [number, number, number] = [251, 246, 238]
let baseRGB: Partial<Record<Tone, [number, number, number]>> = {}

let px = -1e5
let py = -1e5
let pvx = 0
let pvy = 0
let lastMove = 0
let hasPointer = false

const counters = { frames: 0, running: 0 }
;(window as unknown as { __sandwave: typeof counters }).__sandwave = counters

function parseColor(value: string): [number, number, number] {
  const v = value.trim()
  if (v.startsWith("#")) {
    const hex = v.slice(1)
    const full = hex.length === 3 ? hex.split("").map(c => c + c).join("") : hex
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)]
  }
  const m = v.match(/[\d.]+/g)
  if (!m) return [0, 0, 0]
  return [Number(m[0]), Number(m[1]), Number(m[2])]
}

function readPalette() {
  const cs = getComputedStyle(document.documentElement)
  for (const tone of TONES) palette[tone] = cs.getPropertyValue("--weave-" + tone).trim()
  pinkRGB = parseColor(palette.pink)
  creamRGB = parseColor(palette.cream)
  baseRGB = {}
  for (const tone of TONES) baseRGB[tone] = parseColor(palette[tone])
}

function mix(tone: Tone, amount: number, night: boolean): string {
  if (amount <= 0.01) return palette[tone]
  const base = baseRGB[tone] ?? [0, 0, 0]
  // Crest warms toward blush pink, then toward the brightest highlight.
  const target = amount < 0.55 ? pinkRGB : creamRGB
  const t = amount < 0.55 ? amount / 0.55 : (amount - 0.55) / 0.45
  const from = amount < 0.55 ? base : pinkRGB
  const to = target
  const k = Math.min(1, Math.max(0, t))
  const c = [0, 1, 2].map(i => Math.round(from[i] + (to[i] - from[i]) * k))
  if (tone === "ghost") {
    const alpha = night ? 0.05 + amount * 0.5 : 0.055 + amount * 0.45
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha.toFixed(3) + ")"
  }
  return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"
}

function visibleGrid(band: Band): Grid | null {
  for (const g of band.grids) {
    if (getComputedStyle(g.svg).display !== "none") return g
  }
  return band.grids[0] ?? null
}

function setupState(band: Band, grid: Grid) {
  band.active = grid
  band.n = grid.cols * grid.rows
  band.dx = new Float32Array(band.n)
  band.dy = new Float32Array(band.n)
  band.vx = new Float32Array(band.n)
  band.vy = new Float32Array(band.n)
  band.h = new Float32Array(band.n)
  band.vh = new Float32Array(band.n)
  band.e = new Float32Array(band.n)
}

function resize(band: Band) {
  const grid = visibleGrid(band)
  if (!grid) return
  if (grid !== band.active) setupState(band, grid)
  const rect = grid.svg.getBoundingClientRect()
  const cssW = rect.width
  const cssH = rect.height
  if (cssW < 2 || cssH < 2) return
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  band.cssW = cssW
  band.cssH = cssH
  band.dpr = dpr
  band.scale = cssW / grid.vw
  band.canvas.style.width = cssW + "px"
  band.canvas.style.height = cssH + "px"
  band.canvas.width = Math.round(cssW * dpr)
  band.canvas.height = Math.round(cssH * dpr)
  draw(band)
}


interface RasterEntry {
  w: number
  h: number
  version: number
  canvas: HTMLCanvasElement | null
}
const rasterCache = new WeakMap<SVGSVGElement, RasterEntry>()
let rasterVersion = 0

function imageToCanvas(img: HTMLImageElement, w: number, h: number): HTMLCanvasElement | null {
  const out = document.createElement("canvas")
  out.width = w
  out.height = h
  const octx = out.getContext("2d")
  if (!octx) return null
  octx.drawImage(img, 0, 0, w, h)
  return out
}

function rasterize(svg: SVGSVGElement, w: number, h: number): HTMLCanvasElement | null {
  const cached = rasterCache.get(svg)
  if (cached && cached.w === w && cached.h === h && cached.version === rasterVersion) {
    return cached.canvas
  }
  const entry: RasterEntry = { w, h, version: rasterVersion, canvas: null }
  rasterCache.set(svg, entry)
  try {
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg")
    clone.setAttribute("width", String(w))
    clone.setAttribute("height", String(h))
    const src = [...svg.querySelectorAll("path")]
    const dst = [...clone.querySelectorAll("path")]
    src.forEach((path, i) => {
      const cs = getComputedStyle(path)
      dst[i].setAttribute("stroke", cs.stroke)
      dst[i].setAttribute("stroke-width", cs.strokeWidth)
      dst[i].setAttribute("stroke-linecap", cs.strokeLinecap)
      dst[i].setAttribute("fill", "none")
    })
    const xml = new XMLSerializer().serializeToString(clone)
    const img = new Image()
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml)
    if (!img.complete || !img.naturalWidth) {
      img.decode().then(() => {
        if (rasterCache.get(svg) !== entry || entry.version !== rasterVersion) return
        entry.canvas = imageToCanvas(img, w, h)
        for (const band of bands) {
          if (band.active?.svg === svg && band.canvas.width === w && band.canvas.height === h) {
            const night = document.documentElement.hasAttribute("data-night")
            band.rest = entry.canvas
            band.restKey = [w, h, night ? 1 : 0].join(":")
            if (!band.running) draw(band)
          }
        }
      }).catch(() => {})
      return null
    }
    entry.canvas = imageToCanvas(img, w, h)
    return entry.canvas
  } catch {
    return null
  }
}

function draw(band: Band) {
  const grid = band.active
  if (!grid || band.cssW < 2) return
  const ctx = band.ctx
  const night = document.documentElement.hasAttribute("data-night")
  ctx.setTransform(band.dpr, 0, 0, band.dpr, 0, 0)
  ctx.clearRect(0, 0, band.cssW, band.cssH)
  ctx.lineCap = "square"
  ctx.lineJoin = "miter"
  const s = band.scale
  ctx.lineWidth = 3.25 * s
  const r = grid.r * s
  const moving = band.energy > 0

  // Resting frame: the browser's own raster of the SVG, so it is pixel-identical.
  if (!moving) {
    const key = [band.canvas.width, band.canvas.height, night ? 1 : 0].join(":")
    if (!band.rest || band.restKey !== key) {
      band.rest = rasterize(grid.svg, band.canvas.width, band.canvas.height)
      band.restKey = key
    }
    if (band.rest) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(band.rest, 0, 0)
      return
    }
  }

  // Fallback resting frame if the SVG could not be rasterized.
  if (!moving) {
    for (let ti = 0; ti < TONES.length; ti++) {
      ctx.strokeStyle = palette[TONES[ti]]
      ctx.beginPath()
      let any = false
      for (let row = 0; row < grid.rows; row++) {
        for (let col = 0; col < grid.cols; col++) {
          const i = row * grid.cols + col
          if (grid.tones[i] !== ti) continue
          const x = (grid.padX + col * grid.step) * s
          const y = (grid.padY + row * grid.step) * s
          ctx.moveTo(x - r, y - r)
          ctx.lineTo(x + r, y + r)
          ctx.moveTo(x + r, y - r)
          ctx.lineTo(x - r, y + r)
          any = true
        }
      }
      if (any) ctx.stroke()
    }
    return
  }

  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const i = row * grid.cols + col
      const tone = TONES[grid.tones[i]]
      const ghost = tone === "ghost"
      const lift = band.h[i]
      const shimmer = Math.min(1, band.e[i] + Math.max(0, lift) * 0.55)
      const ox = band.dx[i] * (ghost ? 0.55 : 1)
      const oy = band.dy[i] * (ghost ? 0.55 : 1) - lift * (ghost ? 1.2 : 2.6)
      const x = (grid.padX + col * grid.step) * s + ox
      const y = (grid.padY + row * grid.step) * s + oy
      const angle = Math.max(-0.22, Math.min(0.22, band.dx[i] * 0.018 + lift * 0.08))
      const scale = 1 + (ghost ? 0.04 : 0.1) * shimmer + Math.max(0, lift) * 0.03
      const rr = r * scale
      ctx.strokeStyle = mix(tone, (ghost ? 0.45 : 0.62) * shimmer, night)
      ctx.save()
      ctx.translate(x, y)
      if (angle) ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(-rr, -rr)
      ctx.lineTo(rr, rr)
      ctx.moveTo(rr, -rr)
      ctx.lineTo(-rr, rr)
      ctx.stroke()
      ctx.restore()
    }
  }
}

function cellCenter(band: Band, col: number, row: number): [number, number] {
  const grid = band.active!
  const rect = band.canvas.getBoundingClientRect()
  const s = band.scale
  return [
    rect.left + (grid.padX + col * grid.step) * s,
    rect.top + (grid.padY + row * grid.step) * s
  ]
}

function disturb(band: Band, cx: number, cy: number, dirX: number, dirY: number, strength: number, radial: boolean) {
  const grid = band.active
  if (!grid) return
  const rect = band.canvas.getBoundingClientRect()
  if (cy < rect.top - RADIUS || cy > rect.bottom + RADIUS) return
  const radius = radial ? RADIUS * 1.15 : RADIUS
  const r2 = radius * radius
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const i = row * grid.cols + col
      const [x, y] = cellCenter(band, col, row)
      const ddx = x - cx
      const ddy = y - cy
      const d2 = ddx * ddx + ddy * ddy
      if (d2 > r2) continue
      const d = Math.sqrt(d2) || 0.001
      const q = 1 - d2 / r2
      const fall = q * q * (3 - 2 * q) * Math.exp(-d2 / (radius * radius * 0.55))
      const ghost = grid.tones[i] === 0
      const w = fall * (ghost ? 0.45 : 1)
      if (radial) {
        const push = strength * w
        band.vx[i] += (ddx / d) * push
        band.vy[i] += (ddy / d) * push * 0.7
        band.vh[i] += strength * 0.055 * w * (d < radius * 0.35 ? -0.6 : 1)
        band.e[i] = Math.min(1, band.e[i] + w * 0.8)
      } else {
        // Directional sand wake: dragged along travel, parted outward across it.
        const along = strength * w
        const side = (ddx * -dirY + ddy * dirX) >= 0 ? 1 : -1
        const part = strength * 0.42 * w * Math.min(1, d / 18)
        band.vx[i] += dirX * along + -dirY * side * part
        band.vy[i] += dirY * along * 0.8 + dirX * side * part * 0.8
        // Crest forms just ahead of and beside the sweep.
        band.vh[i] += strength * 0.05 * w
        band.e[i] = Math.min(1, band.e[i] + w * Math.min(1, strength / 90))
      }
    }
  }
  wake(band)
}

function wake(band: Band) {
  if (!band.visible) return
  if (!band.running) {
    band.running = true
    band.el.classList.add("sandwave-live")
    band.canvas.style.visibility = "visible"
    band.last = performance.now()
    band.calm = 0
    counters.running++
    requestAnimationFrame(t => step(band, t))
  }
}

function step(band: Band, now: number) {
  if (!band.running) return
  const dt = Math.min(0.032, Math.max(0.001, (now - band.last) / 1000))
  band.last = now
  const grid = band.active
  if (!grid) {
    band.running = false
    counters.running--
    return
  }
  const { cols, rows } = grid
  const sub = dt > 0.02 ? 2 : 1
  const h = dt / sub
  let energy = 0

  for (let s = 0; s < sub; s++) {
    // Coupled sand-ripple: height diffuses/propagates across 4-neighbours.
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col
        const c = band.h[i]
        const l = col > 0 ? band.h[i - 1] : c
        const rr = col < cols - 1 ? band.h[i + 1] : c
        const u = row > 0 ? band.h[i - cols] : c
        const d = row < rows - 1 ? band.h[i + cols] : c
        const lap = l + rr + u + d - 4 * c
        band.vh[i] += (WAVE_C * lap * 0.25 - WAVE_DAMP * band.vh[i] - WAVE_RESTORE * c) * h
      }
    }
    for (let i = 0; i < band.n; i++) {
      band.h[i] += band.vh[i] * h
      band.vx[i] += (-STIFF * band.dx[i] - DAMP * band.vx[i]) * h
      band.vy[i] += (-STIFF * band.dy[i] - DAMP * band.vy[i]) * h
      band.dx[i] += band.vx[i] * h
      band.dy[i] += band.vy[i] * h
      band.e[i] *= Math.exp(-3.4 * h)
      // Soft clamp keeps fast flicks fluid rather than chaotic.
      if (band.dx[i] > 16) band.dx[i] = 16
      else if (band.dx[i] < -16) band.dx[i] = -16
      if (band.dy[i] > 12) band.dy[i] = 12
      else if (band.dy[i] < -12) band.dy[i] = -12
      if (band.h[i] > 1.4) band.h[i] = 1.4
      else if (band.h[i] < -1.4) band.h[i] = -1.4
      if (!Number.isFinite(band.h[i])) band.h[i] = 0
      if (!Number.isFinite(band.vh[i])) band.vh[i] = 0
    }
  }

  for (let i = 0; i < band.n; i++) {
    const local = Math.abs(band.dx[i]) + Math.abs(band.dy[i]) + Math.abs(band.vx[i]) * 0.02 +
      Math.abs(band.h[i]) * 2 + Math.abs(band.vh[i]) * 0.05 + band.e[i]
    if (local > energy) energy = local
  }
  band.energy = energy
  counters.frames++
  draw(band)

  if (energy < 0.012) {
    band.calm++
  } else {
    band.calm = 0
  }
  if (band.calm > 8 || !band.visible) {
    // Settle exactly onto the resting frame, then sleep.
    band.dx.fill(0); band.dy.fill(0); band.vx.fill(0); band.vy.fill(0)
    band.h.fill(0); band.vh.fill(0); band.e.fill(0)
    band.energy = 0
    band.running = false
    counters.running--
    band.el.classList.remove("sandwave-live")
    band.canvas.style.visibility = "hidden"
    return
  }
  requestAnimationFrame(t => step(band, t))
}

function onPointerMove(ev: PointerEvent) {
  const now = performance.now()
  if (!hasPointer) {
    px = ev.clientX
    py = ev.clientY
    hasPointer = true
    lastMove = now
    return
  }
  const mx = ev.clientX - px
  const my = ev.clientY - py
  const dist = Math.hypot(mx, my)
  const dt = Math.max(8, now - lastMove) / 1000
  px = ev.clientX
  py = ev.clientY
  lastMove = now
  if (dist < 0.4) return
  const ivx = mx / dt
  const ivy = my / dt
  pvx = pvx * 0.55 + ivx * 0.45
  pvy = pvy * 0.55 + ivy * 0.45
  const speed = Math.hypot(pvx, pvy)
  if (speed < 12) return
  const shedSpeed = speed
  const dirX = pvx / speed
  const dirY = pvy / speed
  // Clamp so fast flicks stay fluid.
  const strength = Math.min(95, 18 + speed * 0.045) * Math.min(1, dist / 6 + 0.35)
  for (const band of bands) {
    if (!band.visible || !band.active) continue
    disturb(band, px, py, dirX, dirY, strength, false)
    maybeShed(band, px, py, shedSpeed)
  }
}

// Article pages: a pointer sweeping across a weave band shakes loose a few
// drifting × stitches (handled by article-petals.ts). Throttled per band.
const shedAt = new WeakMap<Band, number>()
function maybeShed(band: Band, cx: number, cy: number, speed: number) {
  if (speed < 140) return
  const rect = band.canvas.getBoundingClientRect()
  if (cx < rect.left || cx > rect.right || cy < rect.top - 12 || cy > rect.bottom + 12) return
  const now = performance.now()
  if (now - (shedAt.get(band) ?? -1e9) < 140) return
  shedAt.set(band, now)
  const role = band.el.closest(".article-interlude") ? "bottom" : "top"
  window.dispatchEvent(new CustomEvent("dusknotes:weave-shed", {
    detail: { clientX: cx, clientY: cy, vx: pvx, vy: pvy, role }
  }))
}

// Article pages: a falling × stitch landing in a weave band ripples it gently.
function onSandwaveImpulse(ev: Event) {
  if (reduced.matches) return
  const d = (ev as CustomEvent).detail as { clientX: number; clientY: number; strength?: number } | undefined
  if (!d || !Number.isFinite(d.clientX) || !Number.isFinite(d.clientY)) return
  for (const band of bands) {
    if (!band.visible || !band.active) continue
    const rect = band.canvas.getBoundingClientRect()
    if (d.clientX < rect.left || d.clientX > rect.right) continue
    if (d.clientY < rect.top - 4 || d.clientY > rect.bottom + 4) continue
    const strength = Math.min(60, Math.max(8, d.strength ?? 32))
    disturb(band, d.clientX, d.clientY, 0, 0, strength, true)
  }
}

function onPointerDown(ev: PointerEvent) {
  if (ev.button !== 0 && ev.pointerType === "mouse") return
  for (const band of bands) {
    if (!band.visible || !band.active) continue
    const rect = band.canvas.getBoundingClientRect()
    if (ev.clientY < rect.top - 20 || ev.clientY > rect.bottom + 20) continue
    disturb(band, ev.clientX, ev.clientY, 0, 0, 120, true)
  }
}

function mount(el: HTMLElement) {
  const svgs = [...el.querySelectorAll<SVGSVGElement>("svg[data-weave-cells]")]
  if (!svgs.length) return
  const canvas = document.createElement("canvas")
  canvas.className = "sandwave-canvas"
  canvas.setAttribute("aria-hidden", "true")
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const grids: Grid[] = svgs.map(svg => {
    const vb = (svg.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(Number)
    return {
      svg,
      cols: Number(svg.dataset.weaveCols),
      rows: Number(svg.dataset.weaveRows),
      step: Number(svg.dataset.weaveStep),
      padX: Number(svg.dataset.weavePadx),
      padY: Number(svg.dataset.weavePady),
      r: Number(svg.dataset.weaveR),
      vw: vb[2],
      vh: vb[3],
      tones: Uint8Array.from(svg.dataset.weaveCells || "", ch => Number(ch))
    }
  })
  el.appendChild(canvas)
  const band: Band = {
    el, canvas, ctx, grids, active: null, n: 0,
    dx: new Float32Array(0), dy: new Float32Array(0), vx: new Float32Array(0), vy: new Float32Array(0),
    h: new Float32Array(0), vh: new Float32Array(0), e: new Float32Array(0),
    cssW: 0, cssH: 0, scale: 1, dpr: 1, visible: true, running: false, last: 0, energy: 0, calm: 0,
    rest: null, restKey: ""
  }
  bands.push(band)
  resize(band)
  el.classList.add("sandwave-ready")
  canvas.style.visibility = "hidden"

  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      band.visible = entry.isIntersecting
      if (!band.visible && band.running) {
        band.running = false
        counters.running--
        band.energy = 0
        band.el.classList.remove("sandwave-live")
        band.canvas.style.visibility = "hidden"
      }
    }
  }, { rootMargin: "120px 0px" })
  io.observe(el)

  const ro = new ResizeObserver(() => resize(band))
  ro.observe(el)
}


function alignPattern() {
  for (const el of document.querySelectorAll<HTMLElement>(".stitch-wave--hero, .stitch-wave--scattered, .stitch-wave--arch, .stitch-wave--article")) {
    const rect = el.getBoundingClientRect()
    const x = -(rect.left + window.scrollX)
    const y = -(rect.top + window.scrollY)
    el.style.backgroundPosition = x + "px " + y + "px"
  }
}

function init() {
  alignPattern()
  window.addEventListener("resize", alignPattern, { passive: true })
  if (reduced.matches) return
  const els = [...document.querySelectorAll<HTMLElement>(
    ".stitch-wave--hero, .stitch-wave--scattered, .stitch-wave--arch, .stitch-wave--article"
  )]
  if (!els.length) return
  readPalette()
  alignPattern()
  for (const el of els) mount(el)

  window.addEventListener("pointermove", onPointerMove, { passive: true })
  window.addEventListener("pointerdown", onPointerDown, { passive: true })
  window.addEventListener("dusknotes:sandwave-impulse", onSandwaveImpulse)
  window.addEventListener("pointerleave", () => { hasPointer = false }, { passive: true })

  const redrawAll = () => {
    readPalette()
    rasterVersion++
    for (const band of bands) {
      band.rest = null
      draw(band)
    }
  }
  new MutationObserver(redrawAll).observe(document.documentElement, { attributes: true, attributeFilter: ["data-night"] })
  window.addEventListener("dusknotes:theme", redrawAll)
  window.addEventListener("resize", () => { for (const band of bands) resize(band) }, { passive: true })
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init)
else init()
