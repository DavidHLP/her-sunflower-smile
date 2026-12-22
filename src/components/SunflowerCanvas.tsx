import { useEffect, useRef } from "react"
import { drawSunflower } from "../lib/sunflower"
import { useSite } from "../context/SiteContext"

interface SunflowerCanvasProps {
  id?: string
  ariaHidden?: boolean
  ariaLabel?: string
}

export function SunflowerCanvas({ id, ariaHidden, ariaLabel }: SunflowerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { theme } = useSite()

  useEffect(() => {
    if (canvasRef.current) {
      drawSunflower(canvasRef.current, theme === "dark")
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      id={id}
      width={1600}
      height={1600}
      role={ariaHidden ? undefined : "img"}
      aria-hidden={ariaHidden || undefined}
      aria-label={ariaHidden ? undefined : ariaLabel}
    />
  )
}
