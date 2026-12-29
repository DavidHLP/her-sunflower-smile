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
 * Botanical pressed-flower / cross-stitch bookplate mark combining
 * deep forest green (#132E23), spring sage (#4FA368), and dusk sunflower gold (#E8B949 / #F4CF6A)
 * with golden-angle phyllotaxis geometry.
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

  // 1. Soft off-center dusk sunflower halo dissolving smoothly into the canvas.
  const halo = c.createRadialGradient(54, -40, 28, 0, 0, 360)
  if (dark) {
    halo.addColorStop(0, "rgba(244, 207, 106, 0.18)")
    halo.addColorStop(0.45, "rgba(232, 185, 73, 0.10)")
    halo.addColorStop(0.75, "rgba(79, 163, 104, 0.07)")
    halo.addColorStop(1, "rgba(19, 46, 35, 0)")
  } else {
    halo.addColorStop(0, "rgba(244, 207, 106, 0.24)")
    halo.addColorStop(0.45, "rgba(232, 185, 73, 0.13)")
    halo.addColorStop(0.75, "rgba(79, 163, 104, 0.07)")
    halo.addColorStop(1, "rgba(247, 242, 231, 0)")
  }
  ellipse(c, 0, 0, 360, 360, 0, halo)

  // 2. Quiet outer ring and split registration horizon line.
  const ringGrad = c.createLinearGradient(-312, 0, 312, 0)
  ringGrad.addColorStop(0, dark ? "rgba(79, 163, 104, 0.45)" : "rgba(44, 110, 73, 0.34)")
  ringGrad.addColorStop(0.5, dark ? "rgba(232, 185, 73, 0.52)" : "rgba(196, 136, 23, 0.38)")
  ringGrad.addColorStop(1, dark ? "rgba(244, 207, 106, 0.42)" : "rgba(44, 110, 73, 0.30)")

  c.lineWidth = 0.95
  c.strokeStyle = ringGrad
  c.beginPath()
  c.arc(0, 0, 308, 0, TAU)
  c.stroke()

  c.lineWidth = 0.65
  c.strokeStyle = dark ? "rgba(245, 240, 227, 0.2)" : "rgba(19, 46, 35, 0.18)"
  c.beginPath()
  c.arc(0, 0, 294, 0, TAU)
  c.stroke()

  c.lineWidth = 0.95
  c.strokeStyle = dark ? "rgba(232, 185, 73, 0.55)" : "rgba(196, 136, 23, 0.45)"
  c.beginPath()
  c.moveTo(-360, 0)
  c.lineTo(-294, 0)
  c.moveTo(294, 0)
  c.lineTo(360, 0)
  c.stroke()

  // 3. Two-tier translucent Fibonacci petals (21 back + 21 front) in Dusk Sunflower Gold.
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
          pGrad.addColorStop(0, "rgba(79, 163, 104, 0.20)")
          pGrad.addColorStop(0.56, "rgba(217, 155, 38, 0.22)")
          pGrad.addColorStop(1, "rgba(244, 207, 106, 0.14)")
        } else {
          pGrad.addColorStop(0, "rgba(217, 155, 38, 0.24)")
          pGrad.addColorStop(0.54, "rgba(232, 185, 73, 0.34)")
          pGrad.addColorStop(1, "rgba(244, 207, 106, 0.26)")
        }
      } else {
        if (isBack) {
          pGrad.addColorStop(0, "rgba(44, 110, 73, 0.18)")
          pGrad.addColorStop(0.58, "rgba(217, 155, 38, 0.22)")
          pGrad.addColorStop(1, "rgba(244, 207, 106, 0.16)")
        } else {
          pGrad.addColorStop(0, "rgba(196, 136, 23, 0.24)")
          pGrad.addColorStop(0.54, "rgba(232, 185, 73, 0.36)")
          pGrad.addColorStop(1, "rgba(244, 207, 106, 0.28)")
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
          ? "rgba(125, 155, 139, 0.28)"
          : "rgba(244, 207, 106, 0.42)"
        : isBack
          ? "rgba(44, 110, 73, 0.20)"
          : "rgba(196, 136, 23, 0.34)"
      c.stroke()
      c.restore()
    }
  }
  drawPetalRing(TAU / (petalCount * 2), true)
  drawPetalRing(0, false)

  // 4. Deep botanical forest ground for the seed disc.
  const discGrad = c.createRadialGradient(-20, -20, 8, 0, 0, 122)
  if (dark) {
    discGrad.addColorStop(0, "#18382b")
    discGrad.addColorStop(0.92, "#0f241b")
    discGrad.addColorStop(1, "rgba(15, 36, 27, 0)")
  } else {
    discGrad.addColorStop(0, "#1e4635")
    discGrad.addColorStop(0.92, "#132e23")
    discGrad.addColorStop(1, "rgba(19, 46, 35, 0)")
  }
  ellipse(c, 0, 0, 122, 122, 0, discGrad)

  // 5. Parastichy spiral arcs (mod 21 and mod 34).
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

  drawParastichies(21, dark ? "rgba(79, 163, 104, 0.44)" : "rgba(79, 163, 104, 0.46)", 0.85)
  drawParastichies(34, dark ? "rgba(244, 207, 106, 0.34)" : "rgba(232, 185, 73, 0.42)", 0.65)

  // 6. 377 golden-angle seeds painted with Dusk Sunflower Gold + spring sage gradient.
  const seedGrad = c.createLinearGradient(-116, 0, 116, 0)
  seedGrad.addColorStop(0, "#4fa368")
  seedGrad.addColorStop(0.45, "#f4cf6a")
  seedGrad.addColorStop(1, "#d99b26")

  for (let n = 0; n < seedCount; n++) {
    const [x, y] = point(n, GOLDEN_ANGLE, scale)
    const t = sqrt(n / seedCount)
    const r = 1.65 + 1.45 * t
    ellipse(c, x, y, r, r, 0, seedGrad)
  }

  c.strokeStyle = dark ? "rgba(245, 240, 227, 0.24)" : "rgba(196, 136, 23, 0.26)"
  c.lineWidth = 0.7
  c.beginPath()
  c.arc(0, 0, 120, 0, TAU)
  c.stroke()
}
