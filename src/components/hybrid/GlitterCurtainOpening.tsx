import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import confetti from 'canvas-confetti'
import {
  DEFAULT_GENERIC_GREETING,
  weddingConfig,
} from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import {
  playIgniteChime,
  playRevealChord,
  triggerHaptic,
  unlockAudio,
} from '@/utils/audio'

interface GlitterCurtainOpeningProps {
  /** Personalized guest name from `?i=` or `?guest=`, or null for generic link */
  customGuestName: string | null
  /** Called once the dancing couple stage is revealed so page scrolling can unlock */
  onRevealComplete: () => void
  /** Triggered when user taps "Unfold the Celebrations" */
  onScrollToInvite: () => void
}

type OpeningStage =
  | 'envelope'
  | 'opening'
  | 'welcome'
  | 'curtain-in'
  | 'parting'
  | 'revealed'

interface WelcomeSparkle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  speed: number
  kind: 'sparkle' | 'petal'
  color: string
  rotation: number
  rotSpeed: number
}

const WELCOME_SPARKLE_COLORS = [
  '#E5BE6A',
  '#F4D992',
  '#E8A3B5',
  '#F4C6D2',
  '#FFF6DC',
  '#C75A75',
]

/** Delicate SVG corner floral cluster for the Blush-Ivory Welcome & Envelope stages */
function CornerFloralSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Flowing antique-gold stems */}
      <path
        d="M8 150 C24 108 58 62 128 18"
        stroke="#C89742"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      <path
        d="M22 128 C54 114 96 92 142 56"
        stroke="#C89742"
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      {/* Soft sage-gold botanical leaves */}
      <ellipse
        cx="46"
        cy="98"
        rx="14"
        ry="5.5"
        transform="rotate(-38 46 98)"
        fill="#DEC497"
        fillOpacity="0.45"
      />
      <ellipse
        cx="84"
        cy="62"
        rx="13"
        ry="5"
        transform="rotate(-28 84 62)"
        fill="#DEC497"
        fillOpacity="0.4"
      />
      <ellipse
        cx="112"
        cy="78"
        rx="11"
        ry="4.5"
        transform="rotate(-12 112 78)"
        fill="#E5C89A"
        fillOpacity="0.38"
      />

      {/* Soft blush & wine watercolor blooms */}
      <g transform="translate(36, 44)">
        <circle cx="0" cy="-10" r="10" fill="#F2B8C6" fillOpacity="0.72" />
        <circle cx="10" cy="-2" r="10" fill="#EBA3B6" fillOpacity="0.7" />
        <circle cx="6" cy="9" r="10" fill="#F5C7D3" fillOpacity="0.72" />
        <circle cx="-7" cy="9" r="10" fill="#E89CB0" fillOpacity="0.68" />
        <circle cx="-10" cy="-2" r="10" fill="#F4C2CF" fillOpacity="0.7" />
        <circle cx="0" cy="0" r="5" fill="#D9A84E" fillOpacity="0.85" />
      </g>

      <g transform="translate(88, 28) scale(0.72)">
        <circle cx="0" cy="-10" r="10" fill="#F6CDD7" fillOpacity="0.72" />
        <circle cx="10" cy="-2" r="10" fill="#E397AA" fillOpacity="0.66" />
        <circle cx="6" cy="9" r="10" fill="#F5C4D0" fillOpacity="0.7" />
        <circle cx="-7" cy="9" r="10" fill="#D98399" fillOpacity="0.6" />
        <circle cx="-10" cy="-2" r="10" fill="#F7D3DC" fillOpacity="0.72" />
        <circle cx="0" cy="0" r="4.5" fill="#C89742" fillOpacity="0.88" />
      </g>

      <g transform="translate(26, 98) scale(0.62)">
        <circle cx="0" cy="-9" r="9" fill="#F3BDCB" fillOpacity="0.72" />
        <circle cx="9" cy="0" r="9" fill="#E598AC" fillOpacity="0.68" />
        <circle cx="0" cy="9" r="9" fill="#F5C7D3" fillOpacity="0.72" />
        <circle cx="-9" cy="0" r="9" fill="#DF8CA2" fillOpacity="0.66" />
        <circle cx="0" cy="0" r="4" fill="#C89742" fillOpacity="0.9" />
      </g>

      {/* Tiny wine buds & gold dots */}
      <circle cx="122" cy="34" r="3.5" fill="#9E2D4C" fillOpacity="0.52" />
      <circle cx="64" cy="78" r="2.6" fill="#C89742" fillOpacity="0.75" />
      <circle cx="104" cy="52" r="2.2" fill="#E5BE6A" fillOpacity="0.85" />
    </svg>
  )
}

/**
 * ACT 1 — 3-Step Royal Opening:
 * Step 1: Sealed Blush-Ivory & Wine-Crimson Envelope with Antique Gold `M & N` Wax Seal.
 * Step 2: Tapping the seal opens the envelope into a Flowery & Sparkly Welcome Page
 *         greeting the guest (personalized via `?i=` or "Dear Family & Friends").
 * Step 3: Tapping the welcome page parts the Pleated Crimson Velvet Theatre Curtains
 *         to reveal Monish & Nandini dancing under a golden spotlight with names & dates.
 */
export function GlitterCurtainOpening({
  customGuestName,
  onRevealComplete,
  onScrollToInvite,
}: GlitterCurtainOpeningProps) {
  const reducedMotion = usePrefersReducedMotion()
  const sparkleCanvasRef = useRef<HTMLCanvasElement>(null)
  const timersRef = useRef<number[]>([])

  const [stage, setStage] = useState<OpeningStage>('envelope')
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

  // Clear pending timers on unmount
  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  // 60fps Blush Floral Petals & Golden Sparkles Canvas for Envelope + Welcome stages
  useEffect(() => {
    if (stage === 'parting' || stage === 'revealed') return
    const canvas = sparkleCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let width = 0
    let height = 0
    let items: WelcomeSparkle[] = []

    const init = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = stage === 'welcome' ? 78 : 42
      items = Array.from({ length: count }, (_, idx) => {
        const isPetal = idx % 3 === 0
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isPetal ? 0.45 : 0.16),
          vy: isPetal
            ? 0.35 + Math.random() * 0.55
            : -0.15 - Math.random() * 0.25,
          size: isPetal ? 4.5 + Math.random() * 5.5 : 1.4 + Math.random() * 2.8,
          alpha: 0.35 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.025 + Math.random() * 0.045,
          kind: isPetal ? 'petal' : 'sparkle',
          color:
            WELCOME_SPARKLE_COLORS[
              Math.floor(Math.random() * WELCOME_SPARKLE_COLORS.length)
            ],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.022,
        }
      })
    }

    init()
    window.addEventListener('resize', init)

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      for (const item of items) {
        item.phase += item.speed
        item.x += item.vx + (item.kind === 'petal' ? Math.sin(item.phase) * 0.32 : 0)
        item.y += item.vy
        item.rotation += item.rotSpeed

        if (item.y > height + 18) {
          item.y = -14
          item.x = Math.random() * width
        }
        if (item.y < -18) {
          item.y = height + 14
          item.x = Math.random() * width
        }
        if (item.x < -18) item.x = width + 14
        if (item.x > width + 18) item.x = -14

        const twinkle = 0.45 + 0.55 * Math.sin(item.phase)
        ctx.save()
        ctx.globalAlpha = item.alpha * twinkle
        ctx.fillStyle = item.color

        if (item.kind === 'petal') {
          ctx.translate(item.x, item.y)
          ctx.rotate(item.rotation)
          ctx.beginPath()
          ctx.ellipse(0, 0, item.size * 0.65, item.size, 0, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // 4-point golden sparkle star
          const s = item.size * 2.1
          ctx.beginPath()
          ctx.moveTo(item.x, item.y - s)
          ctx.lineTo(item.x + s * 0.28, item.y - s * 0.28)
          ctx.lineTo(item.x + s, item.y)
          ctx.lineTo(item.x + s * 0.28, item.y + s * 0.28)
          ctx.lineTo(item.x, item.y + s)
          ctx.lineTo(item.x - s * 0.28, item.y + s * 0.28)
          ctx.lineTo(item.x - s, item.y)
          ctx.lineTo(item.x - s * 0.28, item.y - s * 0.28)
          ctx.closePath()
          ctx.fill()
        }

        ctx.restore()
      }

      rafId = window.requestAnimationFrame(draw)
    }

    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', init)
    }
  }, [stage])

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
  }

  // Step 1 → Step 2: Guest taps the antique gold wax seal on the closed envelope
  const handleOpenSeal = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stage !== 'envelope') return
    const rect = e.currentTarget.getBoundingClientRect()
    const originX = (rect.left + rect.width / 2) / window.innerWidth
    const originY = (rect.top + rect.height / 2) / window.innerHeight

    await unlockAudio()
    triggerHaptic([14, 24, 14])
    playIgniteChime()

    if (!reducedMotion) {
      confetti({
        particleCount: 42,
        spread: 78,
        startVelocity: 24,
        gravity: 0.58,
        ticks: 130,
        scalar: 0.85,
        origin: { x: originX, y: originY },
        colors: ['#E5BE6A', '#F3DC9D', '#E8A3B5', '#7D1935', '#F9DCE4'],
        disableForReducedMotion: true,
      })
    }

    if (reducedMotion) {
      setStage('welcome')
      return
    }

    setStage('opening')
    schedule(() => {
      setStage('welcome')
    }, 950)
  }

  // Step 2 → Step 3: Guest taps the flowery welcome page → crimson velvet curtains part!
  const handleEnterCurtains = async () => {
    if (stage !== 'welcome') return
    await unlockAudio()
    triggerHaptic([12, 22, 16])
    playRevealChord()

    if (reducedMotion) {
      setStage('revealed')
      onRevealComplete()
      return
    }

    setStage('curtain-in')
    schedule(() => {
      setStage('parting')
    }, 360)
    schedule(() => {
      setStage('revealed')
      onRevealComplete()
    }, 1820)
  }

  const showSpotlightStage =
    stage === 'curtain-in' || stage === 'parting' || stage === 'revealed'
  const curtainsVisible = stage === 'curtain-in' || stage === 'parting'
  const curtainsOpen = stage === 'parting' || stage === 'revealed'
  const envelopeOpening = stage === 'opening'

  return (
    <section
      aria-label="Monish and Nandini Wedding Opening"
      className={`relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden ${
        showSpotlightStage
          ? 'bg-[#1D0306] text-white'
          : 'blush-ivory-canvas text-[#2B1410]'
      }`}
    >
      {/* =====================================================================
          STEP 3 LAYER: Spotlighted Dancing Couple Illustration (Behind Curtains)
         ===================================================================== */}
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${
          showSpotlightStage ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src="./curtain-couple-spotlight.jpg"
          alt="Monish and Nandini dancing under a golden theatrical spotlight"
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

      {/* Dancing Couple Editorial Typography */}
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

      {/* =====================================================================
          PLEATED CRIMSON VELVET CURTAINS (Parting Transition: Welcome → Couple)
         ===================================================================== */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 flex overflow-hidden transition-opacity duration-400 ${
          curtainsVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="velvet-curtain-left relative h-full w-1/2 will-change-transform"
          style={{
            transform: curtainsOpen
              ? 'translate3d(-98%, 0, 0) skewX(-2deg)'
              : 'translate3d(0%, 0, 0)',
            transition: 'transform 1.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="absolute right-0 top-[56%] h-2.5 w-24 rounded-l-full bg-gradient-to-r from-[#8A5D14] via-[#F2D282] to-[#B7842C] shadow-[0_6px_16px_rgba(0,0,0,0.5)]" />
        </div>

        <div
          className="velvet-curtain-right relative h-full w-1/2 will-change-transform"
          style={{
            transform: curtainsOpen
              ? 'translate3d(98%, 0, 0) skewX(2deg)'
              : 'translate3d(0%, 0, 0)',
            transition: 'transform 1.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="absolute left-0 top-[56%] h-2.5 w-24 rounded-r-full bg-gradient-to-l from-[#8A5D14] via-[#F2D282] to-[#B7842C] shadow-[0_6px_16px_rgba(0,0,0,0.5)]" />
        </div>
      </div>

      {/* =====================================================================
          STEP 1 & STEP 2 CONTAINER: Blush-Ivory Envelope → Floral Sparkly Welcome
         ===================================================================== */}
      {!showSpotlightStage ? (
        <div className="blush-ivory-canvas absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden px-5 py-10">
          {/* 60fps Drifting Blush Petals & Golden Sparkles Canvas */}
          <canvas
            ref={sparkleCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Botanical Watercolor Corner Bouquets */}
          <CornerFloralSprig className="pointer-events-none absolute -left-3 -top-3 h-40 w-40 opacity-90 sm:h-48 sm:w-48" />
          <CornerFloralSprig className="pointer-events-none absolute -right-3 -top-3 h-40 w-40 -scale-x-100 opacity-90 sm:h-48 sm:w-48" />
          <CornerFloralSprig className="pointer-events-none absolute -bottom-3 -left-3 h-40 w-40 -scale-y-100 opacity-85 sm:h-48 sm:w-48" />
          <CornerFloralSprig className="pointer-events-none absolute -bottom-3 -right-3 h-40 w-40 -scale-x-100 -scale-y-100 opacity-85 sm:h-48 sm:w-48" />

          {/* -----------------------------------------------------------------
              STEP 1: SEALED BLUSH-IVORY & WINE-CRIMSON ENVELOPE
             ----------------------------------------------------------------- */}
          {stage === 'envelope' || stage === 'opening' ? (
            <div className="relative z-10 flex w-full max-w-[368px] flex-col items-center text-center">
              <p className="font-devanagari text-xs font-medium tracking-[0.16em] text-[#7D1935]">
                {weddingConfig.couple.devanagariInvocation}
              </p>
              <p className="mt-2 text-[10px] font-semibold tracking-[0.28em] text-[#9A6070] uppercase">
                A Wedding Invitation
              </p>

              {/* Addressed Guest Pill */}
              <div className="mt-3 rounded-full border border-[#E6CCD1] bg-white/80 px-4 py-1 text-[11px] font-medium text-[#7D1935] shadow-xs backdrop-blur-xs">
                {customGuestName
                  ? `For ${customGuestName}`
                  : `For Family & Friends`}
              </div>

              {/* 3D Blush-Ivory Envelope with Wine-Crimson Liner & Gold Wax Seal */}
              <div
                className="relative mt-7 w-full max-w-[328px]"
                style={{ perspective: '1200px' }}
              >
                <div
                  className={`relative aspect-[1.36/1] w-full rounded-[16px] border border-[#E1C4C8] bg-[linear-gradient(155deg,#FFFDFB_0%,#FAF0ED_52%,#F2E1DF_100%)] shadow-[0_28px_60px_-16px_rgba(92,24,42,0.28),0_2px_10px_rgba(181,129,31,0.16)] transition-all duration-700 ${
                    envelopeOpening ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
                  }`}
                  style={{
                    transitionDelay: envelopeOpening ? '480ms' : '0ms',
                  }}
                >
                  {/* Wine-Crimson Velvet Interior Liner (visible as flap lifts) */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-2 overflow-hidden rounded-[11px] bg-[linear-gradient(160deg,#6E132B_0%,#8E1D3B_55%,#4C0B1D_100%)]"
                  >
                    <div
                      className="h-full w-full opacity-20"
                      style={{
                        backgroundImage:
                          'radial-gradient(#F3DC9D 1px, transparent 1px)',
                        backgroundSize: '12px 12px',
                      }}
                    />
                  </div>

                  {/* Rising Floral Welcome Letter Preview (glides up when seal breaks) */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-3 top-5 flex flex-col items-center justify-center rounded-[10px] border border-[#DFC085]/70 bg-[#FFFDFB] px-4 text-center shadow-md transition-transform duration-700 ease-out"
                    style={{
                      transform: envelopeOpening
                        ? 'translateY(-44%)'
                        : 'translateY(0%)',
                    }}
                  >
                    <p className="font-script text-[26px] leading-none text-[#7D1935]">
                      {weddingConfig.couple.groom} &amp; {weddingConfig.couple.bride}
                    </p>
                    <p className="mt-1 text-[9px] tracking-[0.22em] text-[#9A6E76] uppercase">
                      18 – 22 Feb 2027
                    </p>
                  </div>

                  {/* Envelope Front Side & Bottom Folds */}
                  <svg
                    viewBox="0 0 328 240"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full rounded-[15px]"
                    aria-hidden="true"
                  >
                    {/* Left fold */}
                    <polygon
                      points="0,0 164,132 0,240"
                      fill="#FAF0EE"
                      stroke="#E5C8CD"
                      strokeWidth="1"
                    />
                    {/* Right fold */}
                    <polygon
                      points="328,0 164,132 328,240"
                      fill="#F6E8E6"
                      stroke="#E5C8CD"
                      strokeWidth="1"
                    />
                    {/* Bottom fold */}
                    <polygon
                      points="0,240 164,118 328,240"
                      fill="#FFFBF9"
                      stroke="#E3C3C9"
                      strokeWidth="1.2"
                    />
                    {/* Delicate antique gold inner trim line */}
                    <rect
                      x="8"
                      y="8"
                      width="312"
                      height="224"
                      rx="10"
                      fill="none"
                      stroke="#C89742"
                      strokeWidth="0.8"
                      strokeOpacity="0.45"
                    />
                  </svg>

                  {/* 3D Animated Top Envelope Flap */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[58%] origin-top will-change-transform"
                    style={{
                      transform: envelopeOpening
                        ? 'rotateX(-176deg)'
                        : 'rotateX(0deg)',
                      transition: 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <svg
                      viewBox="0 0 328 140"
                      preserveAspectRatio="none"
                      className="h-full w-full drop-shadow-[0_6px_12px_rgba(92,24,42,0.14)]"
                    >
                      <defs>
                        <linearGradient
                          id="envelopeFlapGrad"
                          x1="0%"
                          y1="0%"
                          x2="0%"
                          y2="100%"
                        >
                          <stop offset="0%" stopColor="#FFFDFC" />
                          <stop offset="100%" stopColor="#F4E3E1" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M2,2 L326,2 L174,132 Q164,140 154,132 Z"
                        fill="url(#envelopeFlapGrad)"
                        stroke="#DFBEC4"
                        strokeWidth="1.2"
                      />
                      {/* Wine-crimson delicate V-edge trim */}
                      <path
                        d="M14,8 L164,126 L314,8"
                        fill="none"
                        stroke="#7D1935"
                        strokeWidth="0.9"
                        strokeOpacity="0.32"
                      />
                    </svg>
                  </div>

                  {/* Interactive Antique Gold Wax Seal (`M & N`) */}
                  <button
                    type="button"
                    onClick={handleOpenSeal}
                    disabled={envelopeOpening}
                    aria-label="Tap the antique gold wax seal to open the wedding invitation"
                    className={`antique-wax-seal animate-seal-pulse group absolute left-1/2 top-[53%] z-30 flex h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#F5DF9F]/85 transition-all duration-500 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D1935] active:scale-95 ${
                      envelopeOpening
                        ? 'scale-125 opacity-0'
                        : 'opacity-100'
                    }`}
                  >
                    {/* Inner embossed metallic seal ring */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 rounded-full border border-[#734A0E]/45 shadow-[inset_0_1px_2px_rgba(255,248,220,0.65)]"
                    />
                    <span className="relative font-serif text-[19px] font-semibold tracking-wider text-[#5A3606] drop-shadow-[0_1px_0_rgba(255,246,214,0.7)]">
                      {weddingConfig.couple.monogram}
                    </span>
                  </button>
                </div>
              </div>

              {/* Tap Seal Prompt */}
              <div className="animate-float-slow mt-7 flex flex-col items-center">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#7D1935] uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#C89742]" />
                  {envelopeOpening
                    ? 'Opening your invitation…'
                    : 'Tap the wax seal to open'}
                </p>
              </div>
            </div>
          ) : null}

          {/* -----------------------------------------------------------------
              STEP 2: FLOWERY & SPARKLY WELCOME PAGE (Tap anywhere → Curtains!)
             ----------------------------------------------------------------- */}
          {stage === 'welcome' ? (
            <button
              type="button"
              onClick={handleEnterCurtains}
              aria-label="Tap anywhere on the welcome page to reveal Monish and Nandini"
              className="group relative z-10 flex h-full min-h-[82dvh] w-full max-w-[410px] cursor-pointer flex-col items-center justify-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D1935]"
            >
              {/* Arched Ivory-Blush Floral Welcome Card */}
              <div className="relative flex w-full flex-col items-center overflow-hidden rounded-t-[190px] rounded-b-[28px] border border-[#E4C6CC] bg-white/86 px-7 pb-10 pt-14 shadow-[0_30px_70px_-20px_rgba(92,24,42,0.24)] backdrop-blur-md">
                {/* Inner Antique-Gold Hairline Arch */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-t-[178px] rounded-b-[20px] border border-[#D4AF6A]/65"
                />

                {/* Soft floral glow behind crest */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 h-36 w-56 rounded-full bg-[radial-gradient(circle,rgba(242,188,202,0.45),transparent_70%)]"
                />

                <p className="font-devanagari relative z-10 text-xs font-semibold tracking-[0.16em] text-[#7D1935]">
                  {weddingConfig.couple.devanagariInvocation}
                </p>

                <div className="relative z-10 my-3.5 h-px w-20 bg-gradient-to-r from-transparent via-[#C89742]/80 to-transparent" />

                <p className="relative z-10 text-[10.5px] font-semibold tracking-[0.28em] text-[#9A6070] uppercase">
                  {customGuestName ? 'Warmly Welcoming You' : 'Warmly Welcoming'}
                </p>

                <h2 className="relative z-10 mt-2 font-script text-[48px] leading-[1.06] text-[#7D1935] sm:text-[54px]">
                  {customGuestName ?? DEFAULT_GENERIC_GREETING}
                </h2>

                <p className="relative z-10 mt-4 max-w-[270px] font-serif text-[16px] leading-relaxed italic text-[#6B464F]">
                  With the blessings of our families, we joyfully welcome you to
                  celebrate the wedding of
                </p>

                <p className="relative z-10 mt-3 font-serif text-[28px] font-semibold tracking-wide text-[#7D1935]">
                  {weddingConfig.couple.groom}
                  <span className="mx-2 font-script text-[30px] font-normal text-[#C89742]">
                    &amp;
                  </span>
                  {weddingConfig.couple.bride}
                </p>

                <div className="relative z-10 my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#D7B377] to-transparent" />

                <p className="relative z-10 text-[10.5px] font-semibold tracking-[0.24em] text-[#8F5B67] uppercase">
                  {weddingConfig.mainDate.dateRangeDisplay}
                </p>
                <p className="relative z-10 mt-1 text-[11.5px] text-[#7D5E64]">
                  {weddingConfig.mainDate.venueName}
                </p>

                {/* Tap to Unveil Pill */}
                <div className="animate-float-slow relative z-10 mt-7 inline-flex items-center gap-2 rounded-full bg-[#7D1935] px-6 py-2.5 text-[10.5px] font-semibold tracking-[0.22em] text-white uppercase shadow-[0_12px_26px_-8px_rgba(125,25,53,0.48)] transition-transform group-hover:scale-105">
                  <Sparkles className="h-3.5 w-3.5 text-[#F3DC9D]" />
                  <span>Tap to Unveil</span>
                </div>
              </div>
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
