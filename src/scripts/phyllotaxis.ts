import { GOLDEN_ANGLE, TAU } from "../lib/sunflower"

const SPOKE_ANGLE = (135 * TAU) / 360

interface SeedParticle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  colorIdx: number
  phase: number
}

const DARK_PALETTE = [
  "rgba(235, 141, 166, 0.92)",
  "rgba(255, 225, 39, 0.92)",
  "rgba(229, 189, 93, 0.88)",
  "rgba(129, 138, 165, 0.82)"
]

const LIGHT_PALETTE = [
  "rgba(212, 93, 126, 0.88)",
  "rgba(200, 134, 43, 0.92)",
  "rgba(217, 155, 38, 0.86)",
  "rgba(38, 28, 23, 0.76)"
]

export function initPhyllotaxisField(canvas: HTMLCanvasElement, count = 987, heroMode = false): void {
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)")
  let reducedMotion = motion?.matches ?? false

  let state = 27017
  const rand = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }

  const particles: SeedParticle[] = Array.from({ length: count }, (_, i) => {
    const f = i / count
    const roll = rand()
    let colorIdx = 2
    if (roll < 0.09) {
      colorIdx = 3
    } else {
      const horiz = Math.cos(i * GOLDEN_ANGLE) * Math.sqrt(f)
      if (horiz < -0.22) colorIdx = 0
      else if (horiz < 0.28) colorIdx = 1
      else colorIdx = 2
    }
    return {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 1.4 + Math.sqrt(f) * 2.55,
      colorIdx,
      phase: rand() * TAU
    }
  })

  let width = 0
  let height = 0
  let scale = 1
  let dpr = 1
  let initialized = false
  let visible = false
  let rafId = 0
  let holding = false
  let angleBlend = 0
  let entrance = reducedMotion ? 1 : 0
  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false }

  const computeTargets = (breathe: number) => {
    const cx = width * 0.5
    const cy = height * 0.5
    const maxR = Math.min(width, height) * (heroMode ? 0.43 : 0.44) * breathe
    scale = maxR / Math.sqrt(count - 1)
    return { cx, cy }
  }

  const resetPositions = () => {
    const { cx, cy } = computeTargets(1)
    for (let i = 0; i < count; i++) {
      const r = scale * Math.sqrt(i)
      const a = i * GOLDEN_ANGLE
      const p = particles[i]
      if (reducedMotion || initialized) {
        p.x = cx + r * Math.cos(a)
        p.y = cy + r * Math.sin(a)
      } else {
        p.x = cx + width * (0.28 + rand() * 0.42)
        p.y = cy + (rand() - 0.5) * height * 0.78
      }
      p.vx = 0
      p.vy = 0
    }
    initialized = true
  }

  const render = (timeSec: number) => {
    ctx.clearRect(0, 0, width, height)
    const isDark = document.documentElement.hasAttribute("data-night")
    const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE

    const cx = width * 0.5
    const cy = height * 0.5
    const glowR = Math.min(width, height) * 0.48
    const glow = ctx.createRadialGradient(cx + glowR * 0.14, cy - glowR * 0.1, glowR * 0.05, cx, cy, glowR)
    if (isDark) {
      glow.addColorStop(0, "rgba(255, 225, 39, 0.12)")
      glow.addColorStop(0.5, "rgba(202, 122, 85, 0.06)")
      glow.addColorStop(1, "rgba(32, 25, 20, 0)")
    } else {
      glow.addColorStop(0, "rgba(232, 185, 73, 0.18)")
      glow.addColorStop(0.52, "rgba(212, 93, 126, 0.07)")
      glow.addColorStop(1, "rgba(247, 242, 231, 0)")
    }
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, width, height)

    const ringR = Math.min(width, height) * 0.46
    ctx.strokeStyle = isDark ? "rgba(241, 227, 207, 0.14)" : "rgba(38, 28, 23, 0.18)"
    ctx.lineWidth = 0.75
    ctx.beginPath()
    ctx.moveTo(Math.max(0, cx - ringR - 42), cy)
    ctx.lineTo(Math.max(0, cx - ringR), cy)
    ctx.moveTo(Math.min(width, cx + ringR), cy)
    ctx.lineTo(Math.min(width, cx + ringR + 42), cy)
    ctx.stroke()

    const targetBlend = holding ? 1 : 0
    angleBlend += (targetBlend - angleBlend) * (holding ? 0.045 : 0.032)
    const activeAngle = GOLDEN_ANGLE + (SPOKE_ANGLE - GOLDEN_ANGLE) * angleBlend
    const breathe = reducedMotion ? 1 : 1 + Math.sin(timeSec * 0.65) * 0.012
    computeTargets(breathe)

    if (!reducedMotion && visible && entrance < 1) {
      entrance = Math.min(1, entrance + 0.016)
    }

    const brushR = Math.min(width, height) * 0.21
    const brushR2 = brushR * brushR

    for (let i = 0; i < count; i++) {
      const p = particles[i]
      const delay = (i / count) * 0.35
      const settle = reducedMotion ? 1 : Math.min(1, Math.max(0, (entrance - delay) / 0.65))
      const ease = 1 - Math.pow(1 - settle, 3)

      const rad = scale * Math.sqrt(i)
      const ang = i * activeAngle + (reducedMotion ? 0 : Math.sin(timeSec * 0.22 + p.phase) * 0.008)
      const tx = cx + rad * Math.cos(ang)
      const ty = cy + rad * Math.sin(ang)

      if (!reducedMotion) {
        const spring = 0.055 + ease * 0.045
        p.vx += (tx - p.x) * spring
        p.vy += (ty - p.y) * spring

        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const d2 = dx * dx + dy * dy
          if (d2 < brushR2 && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const falloff = 1 - d / brushR
            const push = falloff * falloff * (holding ? 0.7 : 2.1)
            p.vx += (dx / d) * push + pointer.vx * falloff * 0.08
            p.vy += (dy / d) * push + pointer.vy * falloff * 0.08
          }
        }

        p.vx *= 0.84
        p.vy *= 0.84
        p.x += p.vx
        p.y += p.vy
      } else {
        p.x = tx
        p.y = ty
        p.vx = 0
        p.vy = 0
      }

      ctx.globalAlpha = reducedMotion ? 1 : 0.45 + ease * 0.55
      ctx.fillStyle = palette[p.colorIdx]
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r * (1 + angleBlend * 0.08), 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    pointer.vx *= 0.75
    pointer.vy *= 0.75
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    dpr = Math.min(2, window.devicePixelRatio || 1)
    width = rect.width
    height = rect.height
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    resetPositions()
    render(performance.now() * 0.001)
  }

  const loop = (now: number) => {
    if (!visible || reducedMotion) {
      rafId = 0
      return
    }
    render(now * 0.001)
    rafId = window.requestAnimationFrame(loop)
  }

  const startLoop = () => {
    if (!rafId && visible && !reducedMotion) {
      rafId = window.requestAnimationFrame(loop)
    }
  }

  motion?.addEventListener?.("change", () => {
    reducedMotion = motion.matches
    if (reducedMotion) {
      if (rafId) window.cancelAnimationFrame(rafId)
      rafId = 0
      entrance = 1
      render(0)
    } else {
      startLoop()
    }
  })

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    const nx = e.clientX - rect.left
    const ny = e.clientY - rect.top
    if (pointer.active) {
      pointer.vx = Math.max(-24, Math.min(24, nx - pointer.x))
      pointer.vy = Math.max(-24, Math.min(24, ny - pointer.y))
    }
    pointer.x = nx
    pointer.y = ny
    pointer.active = true
    if (!reducedMotion) startLoop()
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return
    holding = true
    onPointerMove(e)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  const io = new IntersectionObserver(
    entries => {
      const entry = entries[entries.length - 1]
      visible = entry.isIntersecting && entry.intersectionRatio > 0
      if (visible) startLoop()
    },
    // A positive threshold also notifies us when edge contact becomes visible area.
    { threshold: Number.EPSILON }
  )
  io.observe(canvas)

  canvas.addEventListener("pointermove", onPointerMove, { passive: true })
  canvas.addEventListener("pointerleave", () => {
    pointer.active = false
    holding = false
  }, { passive: true })
  canvas.addEventListener("pointerdown", onPointerDown, { passive: true })
  window.addEventListener("pointerup", () => { holding = false }, { passive: true })
  window.addEventListener("pointercancel", () => { holding = false }, { passive: true })
  canvas.addEventListener("keydown", e => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault()
      holding = true
    }
  })
  canvas.addEventListener("keyup", e => {
    if (e.key === " " || e.key === "Enter") holding = false
  })
  window.addEventListener("dusknotes:theme", () => {
    if (reducedMotion) render(0)
  })

  resize()
  if (reducedMotion) render(0)
}

export function initDuskPlateAperture(el: HTMLElement): void {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  if (reduced) return
  const target = { x: 62, y: 34, active: 0 }
  const current = { x: 62, y: 34, active: 0 }
  let rafId = 0

  const tick = () => {
    current.x += (target.x - current.x) * 0.06
    current.y += (target.y - current.y) * 0.06
    current.active += (target.active - current.active) * 0.05
    el.style.setProperty("--lx", `${current.x.toFixed(2)}%`)
    el.style.setProperty("--ly", `${current.y.toFixed(2)}%`)
    el.style.setProperty("--la", current.active.toFixed(3))
    const done =
      Math.abs(target.x - current.x) < 0.08 &&
      Math.abs(target.y - current.y) < 0.08 &&
      Math.abs(target.active - current.active) < 0.005
    rafId = done ? 0 : window.requestAnimationFrame(tick)
  }

  el.addEventListener("pointermove", e => {
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    target.x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
    target.y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
    target.active = 1
    if (!rafId) rafId = window.requestAnimationFrame(tick)
  }, { passive: true })

  el.addEventListener("pointerleave", () => {
    target.active = 0
    if (!rafId) rafId = window.requestAnimationFrame(tick)
  }, { passive: true })
}
