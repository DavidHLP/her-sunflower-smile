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

function stroke(
  c: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  color: string,
  weight: number
) {
  c.beginPath()
  points.forEach(([x, y]) => c.lineTo(x, y))
  c.lineWidth = weight
  c.strokeStyle = color
  c.stroke()
}

function ink(light: number, chroma: number, hue: number, alpha = 1): string {
  return `oklch(${light} ${chroma} ${hue} / ${alpha})`
}

export function drawSunflower(canvas: HTMLCanvasElement, dark: boolean): void {
  const c = canvas.getContext("2d")
  if (!c) return
  const paper = !dark
  const pen = (a: number) => ink(paper ? 0.36 : 0.84, 0.084, 76, a)
  let state = 27017
  const random = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  const vary = () => random() - 0.5

  c.setTransform(2, 0, 0, 2, 800, 732)
  c.clearRect(-400, -366, 800, 800)

  // Drafting marks behind the botanical plate.
  for (const r of [199, 310, 341]) {
    c.setLineDash(r === 310 ? [3, 6] : [])
    c.beginPath()
    c.arc(0, 0, r, 0, TAU)
    c.strokeStyle = pen(0.34)
    c.lineWidth = 0.75
    c.stroke()
  }
  c.setLineDash([])
  for (let i = 0; i < 180; i++) {
    const t = (TAU * i) / 180
    const r = 341 + (i % 15 === 0 ? 12 : i % 5 === 0 ? 7 : 3)
    stroke(
      c,
      [
        [341 * cos(t), 341 * sin(t)],
        [r * cos(t), r * sin(t)]
      ],
      pen(i % 5 ? 0.36 : 0.64),
      0.9
    )
  }
  for (const x of [-314, 314]) {
    for (const y of [-280, 280]) {
      stroke(
        c,
        [
          [x - 7, y],
          [x + 7, y]
        ],
        pen(0.65),
        1.2
      )
      stroke(
        c,
        [
          [x, y - 7],
          [x, y + 7]
        ],
        pen(0.65),
        1.2
      )
    }
  }
  c.setLineDash([5, 7])
  stroke(c, [[-382, 0], [382, 0]], pen(0.44), 0.85)
  stroke(c, [[0, -360], [0, 388]], pen(0.44), 0.85)
  c.setLineDash([])
  for (let j = 0; j < 1200; j++) {
    const t = random() * TAU
    const r = 227 + random() * 151
    ellipse(c, r * cos(t), r * sin(t), 0.35 + random(), 0.6, t, pen(0.12 + random() * 0.5))
  }

  // Stem and two veined leaves.
  for (let j = 0; j <= 92; j++) {
    const f = j / 92
    c.beginPath()
    c.moveTo(-26 + f * 35, 84)
    c.bezierCurveTo(-5 + f * 28, 212, 68 + f * 36, 296, 44 + f * 32, 447)
    c.strokeStyle = ink(0.32 + 0.26 * (1 - f) + vary() * 0.09, 0.068, 103)
    c.lineWidth = 1.1
    c.stroke()
  }

  const leaf = (x: number, y: number, side: number, size: number, tilt: number) => {
    c.save()
    c.translate(x, y)
    c.scale(side * size, size)
    c.rotate(tilt)
    const mid = (t: number) => -122 * Math.sin(t * 2.38) + 55 * t * t
    for (const s of [-1, 1]) {
      for (let i = 0; i < 560; i++) {
        const t = i / 560
        const u = 270 * t
        const v = mid(t)
        const w = Math.sin(Math.PI * t) ** 1.15 * (72 + 18 * s + vary() * 5 + 3 * Math.sin(t * 106))
        c.beginPath()
        c.moveTo(u, v)
        c.quadraticCurveTo(u + 6, v + s * w * 0.64, u + 30 * Math.sin(t * Math.PI), v + s * w)
        c.strokeStyle = ink(0.37 + 0.11 * t - 0.052 * s + vary() * 0.09, 0.063, 108 + vary() * 14)
        c.lineWidth = 1.8
        c.stroke()
      }
      for (let j = 1; j < 17; j++) {
        const t = j / 18
        const u = 270 * t
        const v = mid(t)
        const k = t + 0.13 * (1 - t)
        c.beginPath()
        c.moveTo(u, v)
        c.quadraticCurveTo(
          u + 40,
          mid(k),
          270 * k + 28 * Math.sin(k * Math.PI),
          mid(k) + s * Math.sin(k * Math.PI) ** 1.15 * (70 + 18 * s)
        )
        c.strokeStyle = ink(0.74, 0.08, 96, 0.6)
        c.lineWidth = 1.25
        c.stroke()
      }
    }
    stroke(
      c,
      Array.from({ length: 101 }, (_, i) => [i * 2.7, mid(i / 100)]),
      ink(0.73, 0.07, 99),
      2
    )
    c.restore()
  }

  leaf(60, 388, -1, 1.19, -0.13)
  leaf(60, 335, 1, 0.96, -0.38)

  const petal = (angle: number, layer: number) => {
    const length = (layer ? 155 : 186) + vary() * 52
    const width = (layer ? 27 : 25) + vary() * 11
    const bend = vary() * 54
    const curl = vary() * 22
    const fold = random() * 6
    const light = (layer ? 0.035 : -0.053) + vary() * 0.1 - 0.032 * Math.sin(angle)

    c.save()
    c.rotate(angle)
    c.translate(128 + vary() * 11, 0)

    const xy = (t: number, f: number): [number, number] => {
      const wave = Math.sin(Math.PI * t)
      const shape = Math.pow(Math.max(0, wave), 0.73) * (0.76 + 0.38 * t) + 0.14 * Math.sin(t * Math.PI * 2.9) * wave
      const spine = bend * t * t + curl * wave + 2.5 * t * Math.sin(t * 9 + fold)
      return [
        t * length + f * curl * wave * 0.6,
        spine + f * width * shape * (1 + 0.09 * Math.sin(10 * t + fold + f * 2) + 0.025 * Math.sin(36 * t + fold))
      ]
    }
    const path = (f: number) => Array.from({ length: 49 }, (_, i) => xy(i / 48, f))
    const edges = path(1).concat(path(-1).reverse())
    const grad = c.createLinearGradient(0, 0, length, 0)
    const stops: Array<[number, number, number, number]> = [
      [0, 0.36, 0.09, 48],
      [0.19, 0.59, 0.146, 55],
      [0.5, 0.762, 0.153, 73],
      [0.79, 0.825, 0.148, 82],
      [1, 0.894, 0.105, 88]
    ]
    for (const [k, l, ch, h] of stops) {
      grad.addColorStop(k, ink(l + light, ch, h))
    }
    c.beginPath()
    edges.forEach(([x, y]) => c.lineTo(x, y))
    c.closePath()
    c.fillStyle = grad
    c.fill()
    c.strokeStyle = ink(0.32, 0.07, 51, 0.85)
    c.lineWidth = 1.5
    c.stroke()
    c.save()
    c.clip()
    for (let i = 0; i < 108; i++) {
      const f = i / 54 - 1
      const shade = 0.18 * Math.sin(f * 10 + fold) + 0.12 * Math.sin(f * 18 + fold) + 0.22 * vary() + 0.16 * f
      stroke(c, path(f), shade > 0 ? ink(0.97, 0.092, 97, shade) : ink(0.34, 0.101, 43, -shade), 0.85)
    }
    for (let j = 0; j < 54; j++) {
      const f = vary() * 2
      const from = random() * 0.75
      const to = from + random() * 0.35
      const points = Array.from({ length: 11 }, (_, i) => xy(from + ((to - from) * i) / 10, f + vary() * 0.016))
      stroke(c, points, random() > 0.55 ? ink(0.97, 0.08, 94, 0.46) : ink(0.41, 0.1, 48, 0.48), random() * 0.9 + 0.2)
    }
    for (let j = 0; j < 390; j++) {
      const t = random()
      const f = vary() * 2
      const [x, y] = xy(t, f)
      ellipse(
        c,
        x,
        y,
        0.3 + random() * 1.25,
        0.35,
        0,
        random() > 0.5 ? ink(0.99, 0.046, 88, 0.45) : ink(0.36, 0.084, 47, 0.52)
      )
    }
    c.restore()
    stroke(c, path(-1), ink(0.965, 0.09, 87, 0.66), 0.86)
    c.restore()
  }

  for (let layer = 0; layer < 2; layer++) {
    const count = layer ? 29 : 37
    for (let i = 0; i < count; i++) {
      petal((TAU * (((i * 11) % count) + vary() * 0.32)) / count, layer)
    }
  }

  const heart = c.createRadialGradient(0, 0, 0, 0, 0, 169)
  heart.addColorStop(0, ink(0.24, 0.025, 52))
  heart.addColorStop(0.7, ink(0.27, 0.047, 52))
  heart.addColorStop(0.89, ink(0.41, 0.075, 61))
  heart.addColorStop(1, ink(0.54, 0.108, 61, 0))
  ellipse(c, 0, 0, 169, 169, 0, heart)

  for (let j = 0; j < 2600; j++) {
    const a = random() * TAU
    const r = 142 + random() * 17 + vary() * 8
    ellipse(c, r * cos(a), r * sin(a), random() * 4 + 1, random() * 2 + 0.65, a + vary(), ink(0.37 + random() * 0.43, 0.124, 62 + random() * 20))
  }

  for (let i = 1199; i >= 0; i--) {
    const [x, y] = point(i, GOLDEN_ANGLE, 4.16)
    const r = sqrt(i / 1200)
    const a = i * GOLDEN_ANGLE + 0.58
    const shine = 0.39 + 0.25 * r + 0.1 * Math.cos(13 * r) + vary() * 0.14
    ellipse(c, x, y, 4.2, 3.64, a, ink(0.198, 0.025, 44))
    ellipse(c, x - 0.38, y - 0.56, 3.66, 2.89, a, ink(shine, 0.094, 69))
    ellipse(c, x + 0.48, y + 0.56, 3.03, 2.51, a, ink(0.26 + 0.1 * r, 0.055, 51))
    ellipse(c, x - 0.84, y - 1.63, 1.1, 0.68, a, ink(shine + 0.2, 0.091, 82))
  }

  for (let j = 0; j < 2500; j++) {
    const t = random() * TAU
    const r = 147 + vary() * 27
    ellipse(c, r * cos(t), r * sin(t), random() * 1.7, 0.92, t, ink(0.49 + random() * 0.4, 0.128, 76))
  }
}

export function drawSeedPlot(canvas: HTMLCanvasElement, angleRad: number, dark: boolean): void {
  const c = canvas.getContext("2d")
  if (!c) return
  c.setTransform(2, 0, 0, 2, 448, 448)
  c.clearRect(-224, -224, 448, 448)
  for (let n = 0; n < 1200; n++) {
    const [x, y] = point(n, angleRad, 6)
    ellipse(c, x, y, 4, 4, 0, ink(dark ? 0.68 + (0.19 * n) / 1200 : 0.36 + (0.11 * n) / 1200, 0.12, 76))
  }
}
