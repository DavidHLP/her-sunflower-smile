export const TAU = 2 * Math.PI
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

const { cos, sin, sqrt } = Math

function point(n: number, a: number, scale: number): [number, number] {
  const r = scale * sqrt(n)
  return [r * cos(a * n), r * sin(a * n)]
}

function ellipse(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
  paint: string | CanvasGradient
) {
  c.fillStyle = paint
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, TAU)
  c.fill()
}

function traceSmooth(c: CanvasRenderingContext2D, pts: Array<[number, number]>) {
  if (pts.length < 2) return
  c.beginPath()
  c.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5
    c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my)
  }
  const last = pts[pts.length - 1]
  c.lineTo(last[0], last[1])
}

/**
 * Minimal pressed-flower / bookplate mark combining the wallpaper's sunset
 * palette (#ca7a55, #ffe127, #e5bd5d) with golden-angle phyllotaxis geometry.
 */
export function drawSunflower(canvas: HTMLCanvasElement, dark: boolean): void {
  const c = canvas.getContext("2d")
  if (!c) return

  let state = 27017
  const random = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  const vary = () => random() - 0.5

  c.setTransform(2, 0, 0, 2, 800, 800)
  c.clearRect(-400, -400, 800, 800)

  // 1. Soft off-center dusk halo dissolving smoothly into the page.
  const halo = c.createRadialGradient(54, -40, 28, 0, 0, 360)
  if (dark) {
    halo.addColorStop(0, "rgba(255, 225, 39, 0.16)")
    halo.addColorStop(0.42, "rgba(229, 189, 93, 0.09)")
    halo.addColorStop(0.74, "rgba(202, 122, 85, 0.06)")
    halo.addColorStop(1, "rgba(32, 25, 20, 0)")
  } else {
    halo.addColorStop(0, "rgba(255, 225, 39, 0.22)")
    halo.addColorStop(0.44, "rgba(229, 189, 93, 0.13)")
    halo.addColorStop(0.76, "rgba(202, 122, 85, 0.08)")
    halo.addColorStop(1, "rgba(251, 246, 238, 0)")
  }
  ellipse(c, 0, 0, 360, 360, 0, halo)

  // 2. Quiet outer ring and split horizon line echoing the sampling row (y = 474).
  const ringGrad = c.createLinearGradient(-312, 0, 312, 0)
  ringGrad.addColorStop(0, dark ? "rgba(202, 122, 85, 0.42)" : "rgba(155, 91, 50, 0.34)")
  ringGrad.addColorStop(0.5, dark ? "rgba(255, 225, 39, 0.34)" : "rgba(201, 130, 47, 0.30)")
  ringGrad.addColorStop(1, dark ? "rgba(229, 189, 93, 0.38)" : "rgba(155, 91, 50, 0.28)")

  c.lineWidth = 0.95
  c.strokeStyle = ringGrad
  c.beginPath()
  c.arc(0, 0, 308, 0, TAU)
  c.stroke()

  c.lineWidth = 0.65
  c.strokeStyle = dark ? "rgba(241, 227, 207, 0.2)" : "rgba(155, 91, 50, 0.2)"
  c.beginPath()
  c.arc(0, 0, 294, 0, TAU)
  c.stroke()

  // Split horizon line echoing the sampling row (y = 474).
  c.lineWidth = 0.95
  c.strokeStyle = dark ? "rgba(202, 122, 85, 0.55)" : "rgba(155, 91, 50, 0.45)"
  c.beginPath()
  c.moveTo(-360, 0)
  c.lineTo(-294, 0)
  c.stroke()
  c.strokeStyle = dark ? "rgba(229, 189, 93, 0.55)" : "rgba(155, 91, 50, 0.42)"
  c.beginPath()
  c.moveTo(294, 0)
  c.lineTo(360, 0)
  c.stroke()

  // 3. Soft two-tier translucent Fibonacci petals (21 back + 21 front) blooming like pressed watercolor.
  const petalCount = 21
  const drawPetalRing = (offsetAngle: number, isBack: boolean) => {
    for (let i = 0; i < petalCount; i++) {
      const angle = (TAU * i) / petalCount + offsetAngle + vary() * 0.016
      const len = (isBack ? 148 : 158) + vary() * 11
      const halfW = (isBack ? 34 : 30) + vary() * 3.5
      const bend = vary() * 7

      c.save()
      c.rotate(angle)
      c.translate(114, 0)

      const pGrad = c.createLinearGradient(0, 0, len, 0)
      if (dark) {
        if (isBack) {
          pGrad.addColorStop(0, "rgba(202, 122, 85, 0.22)")
          pGrad.addColorStop(0.58, "rgba(229, 189, 93, 0.16)")
          pGrad.addColorStop(1, "rgba(255, 225, 39, 0.08)")
        } else {
          pGrad.addColorStop(0, "rgba(202, 122, 85, 0.22)")
          pGrad.addColorStop(0.52, "rgba(229, 189, 93, 0.28)")
          pGrad.addColorStop(1, "rgba(255, 225, 39, 0.20)")
        }
      } else {
        if (isBack) {
          pGrad.addColorStop(0, "rgba(202, 122, 85, 0.24)")
          pGrad.addColorStop(0.58, "rgba(229, 189, 93, 0.20)")
          pGrad.addColorStop(1, "rgba(255, 225, 39, 0.12)")
        } else {
          pGrad.addColorStop(0, "rgba(202, 122, 85, 0.24)")
          pGrad.addColorStop(0.52, "rgba(229, 189, 93, 0.34)")
          pGrad.addColorStop(1, "rgba(255, 225, 39, 0.24)")
        }
      }

      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(len * 0.32, -halfW + bend * 0.3, len * 0.78, -halfW * 0.68 + bend, len, bend * 0.35)
      c.bezierCurveTo(len * 0.78, halfW * 0.68 + bend, len * 0.32, halfW + bend * 0.3, 0, 0)
      c.closePath()

      c.fillStyle = pGrad
      c.fill()
      c.lineWidth = isBack ? 0.55 : 0.75
      c.strokeStyle = dark
        ? isBack
          ? "rgba(202, 122, 85, 0.24)"
          : "rgba(241, 227, 207, 0.34)"
        : isBack
          ? "rgba(155, 91, 50, 0.20)"
          : "rgba(155, 91, 50, 0.30)"
      c.stroke()
      c.restore()
    }
  }
  drawPetalRing(TAU / (petalCount * 2), true)
  drawPetalRing(0, false)

  // 4. Warm dusk ground for the seed disc (crisp velvety edge).
  const discGrad = c.createRadialGradient(-20, -20, 8, 0, 0, 122)
  if (dark) {
    discGrad.addColorStop(0, "#241b15")
    discGrad.addColorStop(0.92, "#19120e")
    discGrad.addColorStop(1, "rgba(25, 18, 14, 0)")
  } else {
    discGrad.addColorStop(0, "#38281e")
    discGrad.addColorStop(0.92, "#241b15")
    discGrad.addColorStop(1, "rgba(36, 27, 21, 0)")
  }
  ellipse(c, 0, 0, 122, 122, 0, discGrad)

  // 5. Delicate parastichy spiral arcs (mod 21 and mod 34) revealing the hidden order.
  const seedCount = 377
  const scale = 5.82

  const drawParastichies = (step: number, strokeStyle: string, width: number) => {
    c.strokeStyle = strokeStyle
    c.lineWidth = width
    for (let k = 0; k < step; k++) {
      const pts: Array<[number, number]> = []
      for (let n = k; n < seedCount; n += step) {
        pts.push(point(n, GOLDEN_ANGLE, scale))
      }
      if (pts.length >= 2) {
        traceSmooth(c, pts)
        c.stroke()
      }
    }
  }

  drawParastichies(21, dark ? "rgba(202, 122, 85, 0.44)" : "rgba(202, 122, 85, 0.46)", 0.85)
  drawParastichies(34, dark ? "rgba(241, 227, 207, 0.30)" : "rgba(229, 189, 93, 0.40)", 0.65)

  // 6. 377 golden-angle seeds painted with the exact wallpaper sunset gradient.
  const seedGrad = c.createLinearGradient(-116, 0, 116, 0)
  seedGrad.addColorStop(0, "#ca7a55")
  seedGrad.addColorStop(0.5, "#ffe127")
  seedGrad.addColorStop(1, "#e5bd5d")

  for (let n = 0; n < seedCount; n++) {
    const [x, y] = point(n, GOLDEN_ANGLE, scale)
    const t = sqrt(n / seedCount)
    const r = 1.65 + 1.45 * t
    ellipse(c, x, y, r, r, 0, seedGrad)
  }

  // Quiet hairline framing the seed disc.
  c.strokeStyle = dark ? "rgba(241, 227, 207, 0.22)" : "rgba(155, 91, 50, 0.22)"
  c.lineWidth = 0.7
  c.beginPath()
  c.arc(0, 0, 120, 0, TAU)
  c.stroke()
}
