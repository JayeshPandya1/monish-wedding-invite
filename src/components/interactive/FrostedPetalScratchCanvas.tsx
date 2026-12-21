import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Physics2DPlugin } from 'gsap/Physics2DPlugin'
import { Eye, Sparkles } from 'lucide-react'
import {
  playFrostShimmer,
  playRevealChord,
  triggerHaptic,
} from '@/utils/audio'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'

gsap.registerPlugin(Physics2DPlugin)

interface PetalSpec {
  id: number
  leftPct: number
  topPct: number
  size: number
  rotation: number
  color: string
  accent: string
}

const INITIAL_PETALS: PetalSpec[] = [
  { id: 1, leftPct: 14, topPct: 20, size: 21, rotation: -24, color: '#E69B1E', accent: '#FFE08A' },
  { id: 2, leftPct: 35, topPct: 14, size: 18, rotation: 38, color: '#962426', accent: '#D86A6C' },
  { id: 3, leftPct: 68, topPct: 18, size: 22, rotation: -52, color: '#E69B1E', accent: '#FFE49C' },
  { id: 4, leftPct: 84, topPct: 30, size: 19, rotation: 16, color: '#155D63', accent: '#56A4AA' },
  { id: 5, leftPct: 20, topPct: 50, size: 22, rotation: 64, color: '#B8322E', accent: '#E88A86' },
  { id: 6, leftPct: 50, topPct: 45, size: 20, rotation: -12, color: '#E69B1E', accent: '#FFE299' },
  { id: 7, leftPct: 77, topPct: 54, size: 22, rotation: 42, color: '#C48A24', accent: '#FFF0C2' },
  { id: 8, leftPct: 28, topPct: 78, size: 19, rotation: -36, color: '#E69B1E', accent: '#FFD479' },
  { id: 9, leftPct: 58, topPct: 80, size: 21, rotation: 28, color: '#962426', accent: '#DF7A7C' },
  { id: 10, leftPct: 82, topPct: 80, size: 18, rotation: -66, color: '#D49617', accent: '#FFF0C4' },
  { id: 11, leftPct: 11, topPct: 74, size: 18, rotation: 22, color: '#155D63', accent: '#6CB8BE' },
  { id: 12, leftPct: 50, topPct: 24, size: 17, rotation: 84, color: '#962426', accent: '#E08486' },
]

interface FrostedPetalScratchCanvasProps {
  children: React.ReactNode
  onRevealed: () => void
  revealed: boolean
}

const REVEAL_THRESHOLD = 0.55

/**
 * Option 4 Kanjeevaram Gold-Leaf & Saffron Morning Mist Scratch-to-Reveal Canvas
 * Layered HTML5 canvas (`destination-out`, `touch-action: none`) with GSAP `Physics2DPlugin`
 * marigold & vermilion petal bursts, haptics, and Web Audio frost shimmer.
 */
export function FrostedPetalScratchCanvas({
  children,
  onRevealed,
  revealed,
}: FrostedPetalScratchCanvasProps) {
  const reducedMotion = usePrefersReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const petalRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const scatteredIdsRef = useRef<Set<number>>(new Set())
  const isDrawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const lastMeasureAtRef = useRef(0)
  const hasCompletedRef = useRef(revealed)
  const [progress, setProgress] = useState(revealed ? 100 : 0)
  const [maskHidden, setMaskHidden] = useState(revealed)

  const paintGoldMistSurface = useCallback((canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const w = rect.width
    const h = rect.height

    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, w, h)

    // Burnished Temple Gold-Leaf & Warm Saffron Mist Gradient
    const baseGrad = ctx.createLinearGradient(0, 0, w, h)
    baseGrad.addColorStop(0, '#EED69C')
    baseGrad.addColorStop(0.32, '#DFBC6C')
    baseGrad.addColorStop(0.66, '#E8CA82')
    baseGrad.addColorStop(1, '#CFA44C')
    ctx.fillStyle = baseGrad
    ctx.fillRect(0, 0, w, h)

    // Soft sunlit mist plumes
    const plumes = [
      { x: w * 0.25, y: h * 0.28, r: w * 0.44, a: 0.48 },
      { x: w * 0.78, y: h * 0.26, r: w * 0.36, a: 0.38 },
      { x: w * 0.5, y: h * 0.78, r: w * 0.5, a: 0.42 },
    ]
    plumes.forEach((p) => {
      const rg = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r)
      rg.addColorStop(0, `rgba(255, 250, 232, ${p.a})`)
      rg.addColorStop(1, 'rgba(255, 250, 232, 0)')
      ctx.fillStyle = rg
      ctx.fillRect(0, 0, w, h)
    })

    // Fine hammered gold-leaf micro-sparkles
    for (let i = 0; i < 340; i++) {
      const x = Math.random() * w
      const y = Math.random() * h
      const r = 0.6 + Math.random() * 1.8
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(255, 252, 240, 0.62)'
          : 'rgba(150, 36, 38, 0.14)'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Subtle double zari frame
    ctx.strokeStyle = 'rgba(255, 250, 236, 0.78)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(10, 10, w - 20, h - 20)
    ctx.strokeStyle = 'rgba(150, 36, 38, 0.35)'
    ctx.lineWidth = 1
    ctx.strokeRect(16, 16, w - 32, h - 32)

    // Etched editorial prompt
    ctx.textAlign = 'center'
    ctx.fillStyle = '#6E1719'
    ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('BRUSH AWAY THE GOLD MIST', w / 2, h / 2 - 12)

    ctx.fillStyle = '#301A14'
    ctx.font = 'italic 23px "Cormorant Garamond", Georgia, serif'
    ctx.fillText('to unveil the Baraat zenith', w / 2, h / 2 + 16)
  }, [])

  useEffect(() => {
    if (hasCompletedRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    paintGoldMistSurface(canvas)

    const onResize = () => {
      if (!hasCompletedRef.current && canvasRef.current) {
        paintGoldMistSurface(canvasRef.current)
      }
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [paintGoldMistSurface])

  const launchPetal = useCallback(
    (id: number, impulseAngleDeg?: number, speedBoost = 1) => {
      if (scatteredIdsRef.current.has(id)) return
      const el = petalRefs.current.get(id)
      if (!el) return
      scatteredIdsRef.current.add(id)

      if (reducedMotion) {
        gsap.to(el, { opacity: 0, duration: 0.35 })
        return
      }

      const angle =
        impulseAngleDeg !== undefined
          ? impulseAngleDeg + (Math.random() - 0.5) * 70
          : -150 + Math.random() * 120
      const velocity = (165 + Math.random() * 195) * speedBoost
      const spin = (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 240)

      gsap.to(el, {
        duration: 1.45 + Math.random() * 0.45,
        physics2D: {
          velocity,
          angle,
          gravity: 340,
          friction: 0.018,
        },
        rotation: `+=${spin}`,
        scale: 0.65,
        opacity: 0,
        ease: 'none',
      })
    },
    [reducedMotion],
  )

  const scatterNearPoint = useCallback(
    (localX: number, localY: number) => {
      const container = containerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()

      INITIAL_PETALS.forEach((petal) => {
        if (scatteredIdsRef.current.has(petal.id)) return
        const px = (petal.leftPct / 100) * rect.width
        const py = (petal.topPct / 100) * rect.height
        const dist = Math.hypot(localX - px, localY - py)
        if (dist < 62) {
          const angleDeg =
            (Math.atan2(py - localY, px - localX) * 180) / Math.PI
          launchPetal(petal.id, angleDeg, 1.05)
        }
      })
    },
    [launchPetal],
  )

  const completeReveal = useCallback(() => {
    if (hasCompletedRef.current) return
    hasCompletedRef.current = true
    setProgress(100)

    triggerHaptic([18, 35, 24])
    playRevealChord()

    INITIAL_PETALS.forEach((petal, idx) => {
      window.setTimeout(() => {
        launchPetal(petal.id, undefined, 1.2)
      }, idx * 18)
    })

    if (canvasRef.current) {
      gsap.to(canvasRef.current, {
        opacity: 0,
        duration: reducedMotion ? 0.25 : 0.72,
        ease: 'power2.out',
        onComplete: () => setMaskHidden(true),
      })
    } else {
      setMaskHidden(true)
    }

    onRevealed()
  }, [launchPetal, onRevealed, reducedMotion])

  const measureClearedRatio = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || hasCompletedRef.current) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height
    if (!w || !h) return

    const data = ctx.getImageData(0, 0, w, h).data
    const step = 16
    let total = 0
    let cleared = 0

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        total++
        if (data[(y * w + x) * 4 + 3] < 60) cleared++
      }
    }

    const ratio = total > 0 ? cleared / total : 0
    setProgress(Math.min(100, Math.round((ratio / REVEAL_THRESHOLD) * 100)))

    if (ratio >= REVEAL_THRESHOLD) {
      completeReveal()
    }
  }, [completeReveal])

  const eraseAt = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current
      if (!canvas || hasCompletedRef.current) return
      const rect = canvas.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return

      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      const brushRadius = 32
      if (lastPointRef.current) {
        ctx.lineWidth = brushRadius * 2
        ctx.beginPath()
        ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y)
        ctx.lineTo(x, y)
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.arc(x, y, brushRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      const grad = ctx.createRadialGradient(
        x,
        y,
        brushRadius * 0.4,
        x,
        y,
        brushRadius * 1.25,
      )
      grad.addColorStop(0, 'rgba(0,0,0,1)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(x, y, brushRadius * 1.25, 0, Math.PI * 2)
      ctx.fill()

      lastPointRef.current = { x, y }
      scatterNearPoint(x, y)
      playFrostShimmer()

      const now = performance.now()
      if (now - lastMeasureAtRef.current > 85) {
        lastMeasureAtRef.current = now
        triggerHaptic(6)
        measureClearedRatio()
      }
    },
    [measureClearedRatio, scatterNearPoint],
  )

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (hasCompletedRef.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    isDrawingRef.current = true
    lastPointRef.current = null
    eraseAt(e.clientX, e.clientY)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || hasCompletedRef.current) return
    eraseAt(e.clientX, e.clientY)
  }

  const handlePointerUp = () => {
    isDrawingRef.current = false
    lastPointRef.current = null
    measureClearedRatio()
  }

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="relative mx-auto min-h-[256px] w-full overflow-hidden rounded-2xl border-2 border-zari/65 bg-silk-ivory shadow-[0_16px_42px_rgba(43,20,16,0.14)]"
      >
        <div className="relative z-0 flex min-h-[256px] flex-col items-center justify-center px-5 py-7 text-center">
          {children}
        </div>

        {!maskHidden ? (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label="Brush off the gold mist to reveal the wedding date"
            className="absolute inset-0 z-10 h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
          />
        ) : null}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-visible"
        >
          {INITIAL_PETALS.map((petal) => (
            <div
              key={petal.id}
              ref={(node) => {
                if (node) petalRefs.current.set(petal.id, node)
                else petalRefs.current.delete(petal.id)
              }}
              className="absolute will-change-transform"
              style={{
                left: `${petal.leftPct}%`,
                top: `${petal.topPct}%`,
                width: petal.size,
                height: petal.size * 1.28,
                transform: `translate(-50%, -50%) rotate(${petal.rotation}deg)`,
              }}
            >
              <svg
                viewBox="0 0 28 36"
                className="h-full w-full drop-shadow-[0_3px_5px_rgba(43,20,16,0.22)]"
              >
                <defs>
                  <linearGradient id={`petal-k-${petal.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={petal.accent} />
                    <stop offset="100%" stopColor={petal.color} />
                  </linearGradient>
                </defs>
                <path
                  d="M14 2 C24 8, 27 22, 18 32 C15.5 34.5, 12.5 34.5, 10 32 C1 22, 4 8, 14 2 Z"
                  fill={`url(#petal-k-${petal.id})`}
                />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Reveal Meter & Accessible Tap-to-Reveal Fallback */}
      <div className="mt-3 flex items-center justify-between gap-3 px-0.5">
        {!revealed ? (
          <>
            <div className="flex flex-1 items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-zari" />
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-silk-cream">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-vermilion via-zari to-zari-bright transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="min-w-[32px] text-right text-[10px] font-bold tabular-nums text-vermilion">
                {progress}%
              </span>
            </div>

            <button
              type="button"
              onClick={completeReveal}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-zari/60 bg-silk-ivory px-3 py-1 text-[10px] font-bold tracking-wider text-vermilion uppercase transition-colors hover:bg-vermilion hover:text-silk-paper"
            >
              <Eye className="h-3 w-3" />
              Reveal
            </button>
          </>
        ) : (
          <p className="mx-auto text-[10px] font-bold tracking-[0.22em] text-peacock uppercase">
            Unveiled · Save 20 Feb to your calendar
          </p>
        )}
      </div>
    </div>
  )
}
