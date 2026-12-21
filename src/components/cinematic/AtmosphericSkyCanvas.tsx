import { useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'

interface AtmosphericSkyCanvasProps {
  /** Scroll camera flight progress from 0.0 (Dawn Horizon) to 1.0 (Aerial Climax) */
  progressRef: MutableRefObject<number>
}

interface Rgb {
  r: number
  g: number
  b: number
}

interface SkyStop {
  p: number
  top: Rgb
  mid: Rgb
  bot: Rgb
}

const SKY_STOPS: SkyStop[] = [
  // 0.00 — Act 0: Calm Sunlit Rajasthani Sandstone Dawn Horizon
  {
    p: 0.0,
    top: { r: 210, g: 224, b: 229 },
    mid: { r: 249, g: 236, b: 210 },
    bot: { r: 240, g: 204, b: 158 },
  },
  // 0.22 — Act 1: Morning Carnival Sunlit Marigold Clouds
  {
    p: 0.22,
    top: { r: 196, g: 218, b: 222 },
    mid: { r: 251, g: 233, b: 192 },
    bot: { r: 244, g: 203, b: 132 },
  },
  // 0.44 — Act 2: Golden-Hour Udaipur Sandstone & Mayra Amber
  {
    p: 0.44,
    top: { r: 120, g: 112, b: 128 },
    mid: { r: 226, g: 162, b: 118 },
    bot: { r: 246, g: 212, b: 152 },
  },
  // 0.62 — Act 3: Above the Cloud Deck — Royal Peacock-Teal Twilight Stratosphere
  {
    p: 0.62,
    top: { r: 10, g: 46, b: 51 },
    mid: { r: 21, g: 93, b: 99 },
    bot: { r: 196, g: 170, b: 136 },
  },
  // 0.71 — Act 4: High-Sun Royal Gold Zenith (2:00 PM Baraat)
  {
    p: 0.71,
    top: { r: 30, g: 96, b: 102 },
    mid: { r: 234, g: 192, b: 118 },
    bot: { r: 250, g: 240, b: 212 },
  },
  // 0.79 — Act 5: Bird's-Eye Aerial Climax (Deep Peacock Sky Above Sunlit Horizon)
  {
    p: 0.79,
    top: { r: 8, g: 34, b: 39 },
    mid: { r: 17, g: 76, b: 82 },
    bot: { r: 228, g: 181, b: 102 },
  },
  // 1.00 — Finale Horizon
  {
    p: 1.0,
    top: { r: 8, g: 34, b: 39 },
    mid: { r: 18, g: 80, b: 86 },
    bot: { r: 232, g: 185, b: 106 },
  },
]

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpRgb(a: Rgb, b: Rgb, t: number): string {
  const r = Math.round(lerp(a.r, b.r, t))
  const g = Math.round(lerp(a.g, b.g, t))
  const bl = Math.round(lerp(a.b, b.b, t))
  return `rgb(${r}, ${g}, ${bl})`
}

function sampleSky(p: number): { top: string; mid: string; bot: string } {
  const clamped = Math.max(0, Math.min(1, p))
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    const a = SKY_STOPS[i]
    const b = SKY_STOPS[i + 1]
    if (clamped >= a.p && clamped <= b.p) {
      const t = (clamped - a.p) / Math.max(0.0001, b.p - a.p)
      const smooth = t * t * (3 - 2 * t)
      return {
        top: lerpRgb(a.top, b.top, smooth),
        mid: lerpRgb(a.mid, b.mid, smooth),
        bot: lerpRgb(a.bot, b.bot, smooth),
      }
    }
  }
  const last = SKY_STOPS[SKY_STOPS.length - 1]
  return {
    top: lerpRgb(last.top, last.top, 0),
    mid: lerpRgb(last.mid, last.mid, 0),
    bot: lerpRgb(last.bot, last.bot, 0),
  }
}

interface CloudPuff {
  x: number
  y: number
  rx: number
  ry: number
  depth: number
  speed: number
  alpha: number
}

interface StarDot {
  x: number
  y: number
  r: number
  phase: number
}

interface FloatingPetal {
  x: number
  y: number
  size: number
  rot: number
  speedX: number
  speedY: number
  color: string
}

/**
 * Full-viewport 60fps procedural atmospheric world engine.
 * Evolves seamlessly with scroll progress (`0.0 -> 1.0`) without React re-renders:
 * Dawn Rajasthani Horizon -> Sunlit Morning Clouds -> Golden-Hour Jharokha ->
 * Cloud-Break into Peacock-Teal Stratosphere -> Royal Gold Baraat Zenith ->
 * Curved Bird's-Eye Aerial Horizon Climax.
 */
export function AtmosphericSkyCanvas({
  progressRef,
}: AtmosphericSkyCanvasProps) {
  const reducedMotion = usePrefersReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let rafId = 0
    let alive = true

    // Deterministic organic cloud puffs across multiple parallax altitude layers
    const clouds: CloudPuff[] = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 137.5) % 120) / 100 - 0.1,
      y: ((i * 53.7) % 140) / 100 - 0.2,
      rx: 0.22 + (i % 5) * 0.08,
      ry: 0.065 + (i % 4) * 0.025,
      depth: 0.4 + (i % 5) * 0.28,
      speed: 0.002 + (i % 3) * 0.0014,
      alpha: 0.26 + (i % 4) * 0.11,
    }))

    // Pichwai golden twilight stars for Peacock Stratosphere & Aerial Climax
    const stars: StarDot[] = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.7) % 62) / 100,
      r: 0.8 + (i % 3) * 0.65,
      phase: i * 0.7,
    }))

    // Drifting sunlit marigold & vermilion petals in Acts 1 & 4
    const petals: FloatingPetal[] = Array.from({ length: 14 }, (_, i) => ({
      x: ((i * 67.3) % 100) / 100,
      y: ((i * 89.1) % 100) / 100,
      size: 5 + (i % 4) * 2.2,
      rot: i * 0.9,
      speedX: (i % 2 === 0 ? 1 : -1) * (0.00025 + (i % 3) * 0.00012),
      speedY: 0.00055 + (i % 3) * 0.00025,
      color: i % 3 === 0 ? '#E69F24' : i % 3 === 1 ? '#C84B31' : '#F2C96B',
    }))

    const resize = () => {
      // Cap pixel ratio at 1.5 for rock-solid 60fps on mobile WebViews
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    let time = 0

    const draw = () => {
      if (!alive) return
      if (!reducedMotion) time += 0.012
      const p = Math.max(0, Math.min(1, progressRef.current))
      const sky = sampleSky(p)

      // 1. Base Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height)
      skyGrad.addColorStop(0, sky.top)
      skyGrad.addColorStop(0.54, sky.mid)
      skyGrad.addColorStop(1, sky.bot)
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, width, height)

      // 2. Radiant Sun / Golden Zenith Glow (Acts 0, 1, 2, 4)
      const sunVisibility =
        p < 0.54
          ? 1 - Math.max(0, (p - 0.42) / 0.12)
          : p > 0.65 && p < 0.76
            ? Math.sin(((p - 0.65) / 0.11) * Math.PI)
            : 0

      if (sunVisibility > 0.02) {
        const sunY =
          p < 0.55
            ? height * (0.72 - p * 0.45)
            : height * (0.28 + (p - 0.72) * 0.4)
        const sunR = Math.max(width, height) * 0.52
        const sunGrad = ctx.createRadialGradient(
          width * 0.5,
          sunY,
          8,
          width * 0.5,
          sunY,
          sunR,
        )
        sunGrad.addColorStop(0, `rgba(255, 250, 232, ${0.65 * sunVisibility})`)
        sunGrad.addColorStop(0.32, `rgba(243, 206, 122, ${0.34 * sunVisibility})`)
        sunGrad.addColorStop(1, 'rgba(243, 206, 122, 0)')
        ctx.fillStyle = sunGrad
        ctx.fillRect(0, 0, width, height)

        // Subtle rotating sunrise shafts (GodRays feel)
        if (!reducedMotion) {
          ctx.save()
          ctx.translate(width * 0.5, sunY)
          ctx.rotate(time * 0.04)
          for (let i = 0; i < 8; i++) {
            ctx.rotate(Math.PI / 4)
            const rayGrad = ctx.createLinearGradient(0, 0, 0, sunR * 0.9)
            rayGrad.addColorStop(
              0,
              `rgba(255, 245, 214, ${0.12 * sunVisibility})`,
            )
            rayGrad.addColorStop(1, 'rgba(255, 245, 214, 0)')
            ctx.fillStyle = rayGrad
            ctx.beginPath()
            ctx.moveTo(-14, 0)
            ctx.lineTo(14, 0)
            ctx.lineTo(54, sunR * 0.9)
            ctx.lineTo(-54, sunR * 0.9)
            ctx.closePath()
            ctx.fill()
          }
          ctx.restore()
        }
      }

      // 3. Pichwai Golden Stars (Peacock Stratosphere Act 3 & Aerial Climax Act 5)
      const starAlpha =
        p > 0.52 && p < 0.68
          ? Math.sin(((p - 0.52) / 0.16) * Math.PI) * 0.85
          : p > 0.74
            ? Math.min(1, (p - 0.74) / 0.08) * 0.92
            : 0

      if (starAlpha > 0.02) {
        for (const s of stars) {
          const twinkle = reducedMotion
            ? 0.75
            : 0.45 + 0.55 * Math.sin(time * 2.2 + s.phase)
          ctx.fillStyle = `rgba(246, 224, 162, ${starAlpha * twinkle})`
          ctx.beginPath()
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 4. Distant Rajasthani Palace Silhouette at Act 0 Dawn Horizon (p < 0.16)
      if (p < 0.18) {
        const horizAlpha = Math.max(0, 1 - p / 0.18) * 0.32
        const baseY = height * (0.86 + p * 0.9)
        ctx.save()
        ctx.fillStyle = `rgba(150, 36, 38, ${horizAlpha})`
        ctx.beginPath()
        ctx.moveTo(0, height)
        ctx.lineTo(0, baseY)
        ctx.lineTo(width * 0.14, baseY)
        ctx.quadraticCurveTo(width * 0.2, baseY - 24, width * 0.26, baseY)
        ctx.lineTo(width * 0.4, baseY)
        ctx.quadraticCurveTo(width * 0.5, baseY - 42, width * 0.6, baseY)
        ctx.lineTo(width * 0.74, baseY)
        ctx.quadraticCurveTo(width * 0.8, baseY - 24, width * 0.86, baseY)
        ctx.lineTo(width, baseY)
        ctx.lineTo(width, height)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }

      // 5. Parallax Volumetric Clouds (sweeping downward as camera climbs UP!)
      const cloudTint =
        p > 0.54 && p < 0.74
          ? '235, 244, 242' // luminous silver-ivory cloud deck in peacock sky
          : p > 0.34 && p <= 0.54
            ? '252, 222, 186' // golden-hour sandstone clouds
            : '255, 250, 238' // sunlit morning cream clouds

      for (const cl of clouds) {
        const cx = ((cl.x + time * cl.speed + 1.4) % 1.4 - 0.2) * width
        // Camera climbs upward -> clouds move smoothly downward relative to progress
        const rawY = (cl.y + p * 1.95 * cl.depth) % 1.45
        const cy = (rawY - 0.22) * height
        const rx = cl.rx * width
        const ry = cl.ry * height

        const g = ctx.createRadialGradient(cx, cy, rx * 0.12, cx, cy, rx)
        const boost = p > 0.48 && p < 0.6 ? 1.35 : 1 // denser cloud-break veil
        g.addColorStop(0, `rgba(${cloudTint}, ${Math.min(0.85, cl.alpha * boost)})`)
        g.addColorStop(0.55, `rgba(${cloudTint}, ${cl.alpha * 0.42 * boost})`)
        g.addColorStop(1, `rgba(${cloudTint}, 0)`)
        ctx.save()
        ctx.translate(cx, cy)
        ctx.scale(1, ry / Math.max(1, rx))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, rx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 6. Subtle Rajasthani Chand Baori Stepwell Geometry Ribs during Act 2 Mayra (0.30..0.52)
      if (p > 0.28 && p < 0.54) {
        const baoriAlpha =
          Math.sin(((p - 0.28) / 0.26) * Math.PI) * 0.16
        ctx.save()
        ctx.strokeStyle = `rgba(150, 36, 38, ${baoriAlpha})`
        ctx.lineWidth = 1.2
        const steps = 6
        for (let i = 0; i < steps; i++) {
          const y = ((i / steps + p * 2.2) % 1) * height
          // Stepped chevron architectural rhythm on left & right flanks
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(width * 0.11, y + 18)
          ctx.lineTo(0, y + 36)
          ctx.moveTo(width, y)
          ctx.lineTo(width * 0.89, y + 18)
          ctx.lineTo(width, y + 36)
          ctx.stroke()
        }
        ctx.restore()
      }

      // 7. Curved Bird's-Eye Aerial Horizon Dome (Act 5 Climax, p > 0.73)
      if (p > 0.73) {
        const climaxT = Math.min(1, (p - 0.73) / 0.14)
        const domeRadius = Math.max(width, height) * 1.48
        const domeCenterY = height * (1.28 - climaxT * 0.26) + domeRadius * 0.84

        // Glowing sunlit gold atmospheric rim (echoing orbital Earth limb, reimagined in Kanjeevaram Gold)
        ctx.save()
        ctx.beginPath()
        ctx.arc(width * 0.5, domeCenterY, domeRadius, Math.PI * 1.15, Math.PI * 1.85)
        ctx.strokeStyle = `rgba(243, 209, 134, ${0.78 * climaxT})`
        ctx.lineWidth = 16
        ctx.shadowColor = 'rgba(232, 185, 106, 0.9)'
        ctx.shadowBlur = 32
        ctx.stroke()

        // Luminous cloud-blanketed earth dome beneath the horizon rim
        const domeGrad = ctx.createRadialGradient(
          width * 0.5,
          domeCenterY - domeRadius * 0.92,
          20,
          width * 0.5,
          domeCenterY,
          domeRadius,
        )
        domeGrad.addColorStop(0, `rgba(250, 243, 226, ${0.95 * climaxT})`)
        domeGrad.addColorStop(0.22, `rgba(236, 211, 162, ${0.88 * climaxT})`)
        domeGrad.addColorStop(0.65, `rgba(21, 93, 99, ${0.72 * climaxT})`)
        domeGrad.addColorStop(1, `rgba(11, 46, 51, ${0.92 * climaxT})`)
        ctx.fillStyle = domeGrad
        ctx.beginPath()
        ctx.arc(width * 0.5, domeCenterY, domeRadius, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 8. Subtle Drifting Marigold Petals during Carnival (Act 1) & Baraat (Act 4)
      const petalVisibility =
        p > 0.1 && p < 0.34
          ? Math.sin(((p - 0.1) / 0.24) * Math.PI) * 0.72
          : p > 0.66 && p < 0.76
            ? Math.sin(((p - 0.66) / 0.1) * Math.PI) * 0.8
            : 0

      if (petalVisibility > 0.02) {
        for (const pt of petals) {
          if (!reducedMotion) {
            pt.x = (pt.x + pt.speedX + 1) % 1
            pt.y = (pt.y + pt.speedY) % 1
            pt.rot += 0.015
          }
          ctx.save()
          ctx.translate(pt.x * width, pt.y * height)
          ctx.rotate(pt.rot)
          ctx.globalAlpha = petalVisibility
          ctx.fillStyle = pt.color
          ctx.beginPath()
          ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
        ctx.globalAlpha = 1
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()

    // In reduced motion mode, still redraw cleanly on scroll without looping RAF
    let onScrollRedraw: (() => void) | null = null
    if (reducedMotion) {
      onScrollRedraw = () => draw()
      window.addEventListener('scroll', onScrollRedraw, { passive: true })
    }

    return () => {
      alive = false
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      if (onScrollRedraw) window.removeEventListener('scroll', onScrollRedraw)
    }
  }, [progressRef, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full"
    />
  )
}
