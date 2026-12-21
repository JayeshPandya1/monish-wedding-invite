import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import { weddingConfig } from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import { playIgniteChime, triggerHaptic, unlockAudio } from '@/utils/audio'

interface GlitterCurtainOpeningProps {
  guestName: string
  /** Triggered after the user parts the curtains and wants to jump/scroll down */
  onScrollToInvite: () => void
}

interface GlitterParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  twinkleSpeed: number
  phase: number
  color: string
  scattered: boolean
}

const GLITTER_COLORS = [
  '#FFFFFF',
  '#FFE7B3',
  '#F7B385',
  '#E04F62',
  '#B81B2C',
  '#FFD2C9',
  '#F2C15A',
]

/**
 * ACT 1 — Inspired by Video 1:
 * Stage 0: Deep ruby-crimson glittering veil ("An invitation is hiding under the glitter")
 *          with subtle blow/tap sparkle scatter physics on a 60fps HTML5 canvas.
 * Stage 1: Pleated crimson velvet theatre curtains smoothly part open to reveal
 *          Monish & Nandani joyfully dancing beneath a dramatic diagonal golden spotlight,
 *          complete with staggered calligraphic names, dates & venue.
 */
export function GlitterCurtainOpening({
  guestName,
  onScrollToInvite,
}: GlitterCurtainOpeningProps) {
  const reducedMotion = usePrefersReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLElement>(null)
  const dispersedRef = useRef(false)
  const scatterTimeRef = useRef(0)

  const [stage, setStage] = useState<'glitter' | 'parting' | 'revealed'>('glitter')
  const [dustMotes] = useState(() =>
    Array.from({ length: 24 }, (_, i) => ({
      id: i,
      left: `${12 + ((i * 3.7) % 76)}%`,
      bottom: `${4 + ((i * 11.3) % 62)}%`,
      size: 2 + (i % 3) * 1.4,
      dur: 4.8 + (i % 5) * 1.1,
      delay: -(i * 0.45),
    })),
  )

  // 60fps Ruby Glitter Canvas (with dramatic radial burst dispersion on tap)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let width = 0
    let height = 0
    let particles: GlitterParticle[] = []

    const initParticles = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = width < 640 ? 220 : 340
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.08 - Math.random() * 0.18,
        size: 0.9 + Math.random() * 2.9,
        alpha: 0.35 + Math.random() * 0.65,
        twinkleSpeed: 0.02 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2,
        color: GLITTER_COLORS[Math.floor(Math.random() * GLITTER_COLORS.length)],
        scattered: false,
      }))
    }

    initParticles()
    window.addEventListener('resize', initParticles)

    const render = () => {
      if (stage === 'revealed' && scatterTimeRef.current > 95) {
        ctx.clearRect(0, 0, width, height)
        return
      }

      if (!dispersedRef.current) {
        // Rich ruby-velvet dark backdrop beneath the glitter veil
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.42,
          width * 0.06,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.8,
        )
        bg.addColorStop(0, '#8C101E')
        bg.addColorStop(0.55, '#540812')
        bg.addColorStop(1, '#200306')
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, width, height)
      } else {
        scatterTimeRef.current += 1
        ctx.clearRect(0, 0, width, height)
      }

      const cx = width * 0.5
      const cy = height * 0.56

      for (const p of particles) {
        p.phase += p.twinkleSpeed
        const twinkle = 0.45 + 0.55 * Math.sin(p.phase)

        if (dispersedRef.current && !p.scattered) {
          const dx = p.x - cx
          const dy = p.y - cy
          const dist = Math.hypot(dx, dy) || 1
          const force = 5 + Math.random() * 14
          p.vx = (dx / dist) * force + (Math.random() - 0.5) * 4
          p.vy = (dy / dist) * force - 2.2 + (Math.random() - 0.5) * 4
          p.scattered = true
        }

        if (dispersedRef.current) {
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.09
          p.vx *= 0.985
          p.alpha = Math.max(0, p.alpha - 0.015)
        } else {
          p.x += p.vx
          p.y += p.vy
          if (p.y < -10) p.y = height + 10
          if (p.x < -10) p.x = width + 10
          if (p.x > width + 10) p.x = -10
        }

        if (p.alpha <= 0.01) continue

        ctx.globalAlpha = p.alpha * twinkle
        ctx.fillStyle = p.color

        // Crisp 4-point diamond sparkle on larger glints
        if (p.size > 2.6 && twinkle > 0.72) {
          const s = p.size * 1.9
          ctx.beginPath()
          ctx.moveTo(p.x, p.y - s)
          ctx.lineTo(p.x + s * 0.28, p.y - s * 0.28)
          ctx.lineTo(p.x + s, p.y)
          ctx.lineTo(p.x + s * 0.28, p.y + s * 0.28)
          ctx.lineTo(p.x, p.y + s)
          ctx.lineTo(p.x - s * 0.28, p.y + s * 0.28)
          ctx.lineTo(p.x - s, p.y)
          ctx.lineTo(p.x - s * 0.28, p.y - s * 0.28)
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.globalAlpha = 1
      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', initParticles)
    }
  }, [stage])

  const handleRevealCurtains = async () => {
    if (stage !== 'glitter') return
    dispersedRef.current = true
    scatterTimeRef.current = 0

    await unlockAudio()
    triggerHaptic([14, 24, 18])
    playIgniteChime()

    if (reducedMotion) {
      setStage('revealed')
      return
    }

    setStage('parting')
    window.setTimeout(() => {
      setStage('revealed')
    }, 1550)
  }

  const curtainsOpen = stage === 'parting' || stage === 'revealed'

  return (
    <section
      ref={containerRef}
      aria-label="Monish and Nandani Wedding Curtain Reveal"
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-[#1D0306] text-white"
    >
      {/* LAYER 1: Spotlighted Dancing Couple Illustration (Behind Curtains) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="./curtain-couple-spotlight.jpg"
          alt="Monish and Nandani dancing under a golden theatrical spotlight"
          className={`h-full w-full object-cover object-[50%_72%] transition-transform duration-[2200ms] ease-out ${
            curtainsOpen ? 'scale-[1.03]' : 'scale-[1.12]'
          }`}
        />

        {/* Subtle warm diagonal spotlight breathing overlay */}
        <div
          className="animate-spotlight-breathe absolute inset-0"
          style={{
            background:
              'linear-gradient(128deg, rgba(255,226,162,0.16) 0%, rgba(255,210,130,0.06) 28%, transparent 55%)',
          }}
        />

        {/* Upper vignette ensures crisp legibility for calligraphic names */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(24,3,6,0.78) 0%, rgba(28,4,8,0.42) 34%, rgba(20,3,6,0.08) 62%, rgba(22,3,7,0.52) 100%)',
          }}
        />

        {/* Floating ambient golden dust motes rising through the spotlight */}
        {curtainsOpen
          ? dustMotes.map((mote) => (
              <span
                key={mote.id}
                style={{
                  position: 'absolute',
                  left: mote.left,
                  bottom: mote.bottom,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  borderRadius: '9999px',
                  backgroundColor: '#FFE5A8',
                  boxShadow: '0 0 8px rgba(255, 224, 150, 0.85)',
                  animation: `dust-rise ${mote.dur}s ease-in-out ${mote.delay}s infinite`,
                }}
              />
            ))
          : null}
      </div>

      {/* LAYER 2: Staggered Editorial Opening Typography (Exact Video 1 Composition) */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center px-6 pt-12 text-center transition-all duration-[1200ms] sm:pt-16 ${
          curtainsOpen
            ? 'translate-y-0 opacity-100 delay-300'
            : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <p className="font-devanagari text-xs tracking-[0.18em] text-[#F4D99F]/90">
          {weddingConfig.couple.devanagariInvocation}
        </p>

        <p className="mt-3 font-serif text-[14px] tracking-[0.06em] italic text-[#FAF1EA]/90 sm:text-[15px]">
          Together with their families
        </p>

        <h1 className="mt-2 flex flex-col items-center leading-[0.86] drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
          <span className="font-script text-[66px] font-normal text-[#FFF8F0] sm:text-[78px]">
            {weddingConfig.couple.groom}
          </span>
          <span className="font-script my-0.5 text-[34px] text-[#F2CA7B] sm:text-[40px]">
            &amp;
          </span>
          <span className="font-script text-[66px] font-normal text-[#FFF8F0] sm:text-[78px]">
            {weddingConfig.couple.bride}
          </span>
        </h1>

        <p className="mt-3 font-serif text-[14px] tracking-[0.04em] italic text-[#F8ECE4]/88 sm:text-[15px]">
          invite you to celebrate their wedding
        </p>

        <div className="my-3 h-px w-24 bg-gradient-to-r from-transparent via-[#E5BE6A]/80 to-transparent" />

        <p className="text-[11px] font-semibold tracking-[0.26em] text-[#F5D692] uppercase">
          {weddingConfig.mainDate.dateRangeDisplay}
        </p>
        <p className="mt-1 text-[11px] tracking-[0.14em] text-[#F5EAE2]/82">
          {weddingConfig.mainDate.venueName}
        </p>
      </div>

      {/* Bottom Scroll Cue once Revealed */}
      <div
        className={`relative z-10 flex w-full flex-col items-center pb-7 transition-all duration-1000 ${
          stage === 'revealed'
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={onScrollToInvite}
          className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-full border border-[#F3D89A]/45 bg-[#2A050B]/55 px-5 py-2.5 text-[#FFF4E4] backdrop-blur-md transition-all hover:border-[#F3D89A]/85 hover:bg-[#3A0810]/75"
        >
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase">
            Unfold the Celebrations
          </span>
          <ChevronDown className="h-4 w-4 text-[#F3D89A] transition-transform group-hover:translate-y-0.5" />
        </button>
      </div>

      {/* LAYER 3: Pleated Crimson Velvet Theatre Curtains (Parting Left & Right) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 flex overflow-hidden transition-opacity duration-500 ${
          stage === 'revealed' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Left Velvet Curtain */}
        <div
          className="velvet-curtain-left relative h-full w-1/2 will-change-transform"
          style={{
            transform: curtainsOpen
              ? 'translate3d(-96%, 0, 0) skewX(-2deg)'
              : 'translate3d(0%, 0, 0)',
            transition: 'transform 1.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="absolute right-0 top-[56%] h-2.5 w-24 rounded-l-full bg-gradient-to-r from-[#8A5D14] via-[#F2D282] to-[#B7842C] shadow-[0_6px_16px_rgba(0,0,0,0.5)]" />
        </div>

        {/* Right Velvet Curtain */}
        <div
          className="velvet-curtain-right relative h-full w-1/2 will-change-transform"
          style={{
            transform: curtainsOpen
              ? 'translate3d(96%, 0, 0) skewX(2deg)'
              : 'translate3d(0%, 0, 0)',
            transition: 'transform 1.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="absolute left-0 top-[56%] h-2.5 w-24 rounded-r-full bg-gradient-to-l from-[#8A5D14] via-[#F2D282] to-[#B7842C] shadow-[0_6px_16px_rgba(0,0,0,0.5)]" />
        </div>
      </div>

      {/* LAYER 4: Interactive Ruby Glitter Veil Canvas (Stage 0) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 h-full w-full transition-opacity duration-700 ${
          stage === 'revealed' ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Stage 0 Interactive Overlay Copy & Tap/Blow Trigger */}
      {stage === 'glitter' ? (
        <button
          type="button"
          onClick={handleRevealCurtains}
          aria-label="Tap to scatter the glitter and open the wedding curtains"
          className="group absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-between px-6 py-14 text-center focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#F3DC9D]"
        >
          <div className="flex flex-col items-center">
            <p className="font-serif text-[15px] italic tracking-[0.04em] text-[#FFF1EC]/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-base">
              An invitation is hiding under the glitter
            </p>
            <p className="mt-2 text-[11px] font-semibold tracking-[0.34em] text-[#F5D692] uppercase">
              {weddingConfig.couple.monogram}
            </p>
            <p className="mt-3 rounded-full border border-[#F3DC9D]/30 bg-black/25 px-3.5 py-1 text-[10px] tracking-[0.2em] text-[#FBE8E2]/85 uppercase backdrop-blur-sm">
              For {guestName}
            </p>
          </div>

          <div className="animate-float-slow flex flex-col items-center pb-6">
            <span className="font-script text-[52px] leading-none text-[#FFF9F2] drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105 sm:text-[62px]">
              Tap to Reveal
            </span>
            <span className="mt-2 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] text-[#FCE6DC]/88">
              <Sparkles className="h-3.5 w-3.5 text-[#F5D692]" />
              one gentle tap parts the velvet curtains
            </span>
          </div>
        </button>
      ) : null}
    </section>
  )
}
