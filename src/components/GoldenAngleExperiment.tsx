import { useEffect, useRef, useState } from "react"
import { GOLDEN_ANGLE, TAU, drawSeedPlot } from "../lib/sunflower"
import { useSite } from "../context/SiteContext"

export function GoldenAngleExperiment() {
  const { theme, t } = useSite()
  const [angleRad, setAngleRad] = useState(GOLDEN_ANGLE)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const degrees = ((angleRad * 360) / TAU).toFixed(3)
  const displayValue = `${degrees}°`

  useEffect(() => {
    if (canvasRef.current) {
      drawSeedPlot(canvasRef.current, angleRad, theme === "dark")
    }
  }, [angleRad, theme])

  return (
    <figure className="experiment" data-od-id="interactive-figure">
      <div className="lab-box">
        <div className="panel row">
          <label htmlFor="angle">{t("每粒转角", "Angle per seed")}</label>
          <output htmlFor="angle" id="degrees">
            {displayValue}
          </output>
          <div className="presets">
            <button
              type="button"
              className="minor"
              data-od-id="angle-135"
              id="spokes"
              onClick={() => setAngleRad((135 * TAU) / 360)}
            >
              {t("试试 135°", "Try 135°")}
            </button>
            <button
              type="button"
              className="minor"
              data-od-id="angle-reset"
              id="reset"
              onClick={() => setAngleRad(GOLDEN_ANGLE)}
            >
              {t("恢复黄金角", "Reset to golden angle")}
            </button>
          </div>
          <input
            data-od-id="angle-input"
            id="angle"
            type="range"
            min={135}
            max={140}
            step={0.001}
            value={degrees}
            aria-valuetext={displayValue}
            onChange={e => setAngleRad((Number(e.target.value) * TAU) / 360)}
          />
        </div>
        <canvas
          ref={canvasRef}
          id="seeds"
          role="img"
          width={896}
          height={896}
          aria-label={t(`转角为 ${displayValue} 时的种子分布`, `Seed pattern at ${displayValue}`)}
        />
      </div>
      <figcaption className="small">
        {t("1,200 粒种子，每一步都转过相同的角度。", "All 1,200 seeds use the same turn angle.")}
      </figcaption>
    </figure>
  )
}
