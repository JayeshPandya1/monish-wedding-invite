import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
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

type OpeningPhase =
  | 'envelope'
  | 'opening'
  | 'welcome'
  | 'blooming'
  | 'revealed'

interface FloatingParticle {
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

const PARTICLE_COLORS = [
  '#E5BE6A',
  '#F4D992',
  '#E8A3B5',
  '#F4C6D2',
  '#FFF6DC',
  '#C75A75',
]

/** Delicate watercolor-style botanical floral corner sprig */
function CornerFloralSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      fill="none"
      aria-hidden="true"
    >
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
      <circle cx="122" cy="34" r="3.5" fill="#9E2D4C" fillOpacity="0.52" />
      <circle cx="64" cy="78" r="2.6" fill="#C89742" fillOpacity="0.75" />
      <circle cx="104" cy="52" r="2.2" fill="#E5BE6A" fillOpacity="0.85" />
    </svg>
  )
}

/**
 * ACT 1 — Butter-Smooth Single-Stage GSAP Opening:
 * Step 1: Sealed Blush-Ivory & Wine-Crimson Envelope (no guest name shown — pure surprise!)
 * Step 2: 4-Beat Unrushed GSAP Letter-Pull (~1.85s):
 *         Wax seal melts → 3D top flap swings open → floral Welcome Card glides up out of pocket
 *         → envelope eases gently down → surprise guest name fades in with petals & gold shimmer.
 * Step 3: Lotus Arch Iris Portal Bloom (~1.45s):
 *         Glowing antique-gold arch dilates outward like a palace portal, revealing Monish & Nandini
 *         already dancing in the golden spotlight underneath with zero flicker or DOM swaps.
 */
export function GlitterCurtainOpening({
  customGuestName,
  onRevealComplete,
  onScrollToInvite,
}: GlitterCurtainOpeningProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [phase, setPhase] = useState<OpeningPhase>('envelope')

  // Persistent DOM refs (never unmounted mid-animation!)
  const sparkleCanvasRef = useRef<HTMLCanvasElement>(null)
  const activeCanvasRef = useRef(true)

  const coupleImgRef = useRef<HTMLImageElement>(null)
  const coupleTextRef = useRef<HTMLDivElement>(null)
  const scrollCueRef = useRef<HTMLDivElement>(null)

  const blushStageRef = useRef<HTMLDivElement>(null)
  const cornerFloralsRef = useRef<HTMLDivElement>(null)
  const welcomeCardRef = useRef<HTMLDivElement>(null)
  const archHaloRef = useRef<HTMLDivElement>(null)
  const welcomeSurpriseRef = useRef<HTMLDivElement>(null)
  const welcomeTapCueRef = useRef<HTMLDivElement>(null)

  const envelopeLayerRef = useRef<HTMLDivElement>(null)
  const envelopeHeaderRef = useRef<HTMLDivElement>(null)
  const envelopeShellRef = useRef<HTMLDivElement>(null)
  const flapRef = useRef<HTMLDivElement>(null)
  const pocketCardRef = useRef<HTMLDivElement>(null)
  const sealRef = useRef<HTMLButtonElement>(null)
  const envelopePromptRef = useRef<HTMLDivElement>(null)

  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null)

  const [dustMotes] = useState(() =>
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: `${12 + ((i * 3.9) % 76)}%`,
      bottom: `${4 + ((i * 11.3) % 62)}%`,
      size: 2 + (i % 3) * 1.4,
      dur: 4.8 + (i % 5) * 1.1,
      delay: -(i * 0.45),
    })),
  )

  // Preload dancing couple spotlight image immediately so GPU decode is done before reveal
  useEffect(() => {
    const img = new Image()
    img.src = './curtain-couple-spotlight.jpg'
  }, [])

  // Initialize starting GPU states cleanly on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(coupleImgRef.current, { scale: 1.1 })
      gsap.set(coupleTextRef.current, { opacity: 0, y: -16 })
      gsap.set(scrollCueRef.current, { opacity: 0, y: 14 })
      gsap.set(welcomeCardRef.current, { opacity: 0, y: 84, scale: 0.58 })
      gsap.set(archHaloRef.current, { opacity: 0, scale: 0.72 })
      gsap.set(welcomeTapCueRef.current, { opacity: 0, y: 10 })
      if (welcomeSurpriseRef.current) {
        gsap.set(welcomeSurpriseRef.current.children, { opacity: 0, y: 14 })
      }
    })
    return () => {
      activeTimelineRef.current?.kill()
      ctx.revert()
    }
  }, [])

  // Single Persistent 60fps Drifting Blush Petals & Gold Sparkles Canvas (never restarts!)
  useEffect(() => {
    const canvas = sparkleCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let width = 0
    let height = 0
    let items: FloatingParticle[] = []

    const init = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      items = Array.from({ length: 64 }, (_, idx) => {
        const isPetal = idx % 3 === 0
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isPetal ? 0.38 : 0.14),
          vy: isPetal
            ? 0.28 + Math.random() * 0.45
            : -0.14 - Math.random() * 0.22,
          size: isPetal ? 4 + Math.random() * 5 : 1.3 + Math.random() * 2.5,
          alpha: 0.32 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.02 + Math.random() * 0.04,
          kind: isPetal ? 'petal' : 'sparkle',
          color:
            PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.02,
        }
      })
    }

    init()
    window.addEventListener('resize', init)

    const render = () => {
      if (!activeCanvasRef.current) return
      ctx.clearRect(0, 0, width, height)

      for (const item of items) {
        item.phase += item.speed
        item.x +=
          item.vx + (item.kind === 'petal' ? Math.sin(item.phase) * 0.28 : 0)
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
          const s = item.size * 2.05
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

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', init)
    }
  }, [])

  // =========================================================================
  // STEP 1 → STEP 2: 4-Beat Unrushed GSAP Envelope Unboxing (~1.85s)
  // =========================================================================
  const handleOpenSeal = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (phase !== 'envelope') return
    setPhase('opening')

    const rect = e.currentTarget.getBoundingClientRect()
    const originX = (rect.left + rect.width / 2) / window.innerWidth
    const originY = (rect.top + rect.height / 2) / window.innerHeight

    await unlockAudio()
    triggerHaptic([14, 24, 14])
    playIgniteChime()

    if (!reducedMotion) {
      confetti({
        particleCount: 38,
        spread: 74,
        startVelocity: 22,
        gravity: 0.56,
        ticks: 135,
        scalar: 0.82,
        origin: { x: originX, y: originY },
        colors: ['#E5BE6A', '#F3DC9D', '#E8A3B5', '#7D1935', '#F9DCE4'],
        disableForReducedMotion: true,
      })
    }

    if (reducedMotion) {
      gsap.set(envelopeLayerRef.current, { autoAlpha: 0 })
      gsap.set(welcomeCardRef.current, { opacity: 1, y: 0, scale: 1 })
      if (welcomeSurpriseRef.current) {
        gsap.set(welcomeSurpriseRef.current.children, { opacity: 1, y: 0 })
      }
      gsap.set(welcomeTapCueRef.current, { opacity: 1, y: 0 })
      setPhase('welcome')
      return
    }

    const tl = gsap.timeline({
      onComplete: () => setPhase('welcome'),
    })
    activeTimelineRef.current = tl

    // Beat 1 (0.00s–0.42s): Wax seal glows & dissolves cleanly; envelope prompt fades softly
    tl.to(
      sealRef.current,
      {
        scale: 1.38,
        opacity: 0,
        duration: 0.42,
        ease: 'power2.out',
      },
      0,
    )
      .to(
        [envelopeHeaderRef.current, envelopePromptRef.current],
        {
          opacity: 0,
          y: -10,
          duration: 0.38,
          ease: 'power2.out',
        },
        0.04,
      )
      // Beat 2 (0.18s–1.00s): 3D top flap unfolds all the way back first
      .to(
        flapRef.current,
        {
          rotateX: -178,
          duration: 0.82,
          ease: 'power3.inOut',
        },
        0.18,
      )
      // Drop flap behind rising letter cleanly at the 90° vertical midpoint
      .set(flapRef.current, { zIndex: 5 }, 0.56)
      // Beat 3 (0.72s–1.46s): Inner floral card glides upward out of envelope pocket
      .to(
        pocketCardRef.current,
        {
          y: '-66%',
          duration: 0.72,
          ease: 'power3.out',
        },
        0.72,
      )
      // Envelope gently drifts down & dissolves while full Arched Welcome Card rises seamlessly
      .to(
        envelopeShellRef.current,
        {
          y: 125,
          scale: 0.9,
          opacity: 0,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        0.92,
      )
      .to(
        envelopeLayerRef.current,
        {
          autoAlpha: 0,
          duration: 0.38,
          ease: 'power2.out',
        },
        1.32,
      )
      .to(
        welcomeCardRef.current,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.96,
          ease: 'expo.out',
        },
        0.88,
      )
      // Beat 4 (1.26s–1.92s): Surprise Guest Name + florals stagger in gently!
      .to(
        welcomeSurpriseRef.current
          ? Array.from(welcomeSurpriseRef.current.children)
          : [],
        {
          opacity: 1,
          y: 0,
          duration: 0.66,
          stagger: 0.085,
          ease: 'power3.out',
        },
        1.26,
      )
      .to(
        welcomeTapCueRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        1.64,
      )
  }

  // =========================================================================
  // STEP 2 → STEP 3: Lotus Arch Iris Portal Bloom (~1.5s)
  // =========================================================================
  const handleIrisBloom = async () => {
    if (phase !== 'welcome') return
    setPhase('blooming')

    await unlockAudio()
    triggerHaptic([12, 22, 16])
    playRevealChord()

    if (!reducedMotion) {
      confetti({
        particleCount: 34,
        spread: 110,
        startVelocity: 26,
        gravity: 0.42,
        ticks: 120,
        scalar: 0.8,
        origin: { x: 0.5, y: 0.46 },
        colors: ['#F3DC9D', '#E5BE6A', '#F4C6D2', '#FFF6DC'],
        disableForReducedMotion: true,
      })
    }

    if (reducedMotion) {
      activeCanvasRef.current = false
      gsap.set(blushStageRef.current, { autoAlpha: 0 })
      gsap.set(coupleImgRef.current, { scale: 1.02 })
      gsap.set(coupleTextRef.current, { opacity: 1, y: 0 })
      gsap.set(scrollCueRef.current, { opacity: 1, y: 0 })
      setPhase('revealed')
      onRevealComplete()
      return
    }

    const tl = gsap.timeline({
      onComplete: () => {
        activeCanvasRef.current = false
        setPhase('revealed')
        onRevealComplete()
      },
    })
    activeTimelineRef.current = tl

    // 1. Inner welcome copy softens cleanly so nothing stretches during arch expansion
    tl.to(
      [welcomeSurpriseRef.current, welcomeTapCueRef.current],
      {
        opacity: 0,
        scale: 0.94,
        duration: 0.36,
        ease: 'power2.inOut',
      },
      0,
    )
      // 2. Warm golden spotlight halo blooms inside the antique-gold arch doorway
      .to(
        archHaloRef.current,
        {
          opacity: 0.95,
          scale: 1.35,
          duration: 0.52,
          ease: 'power2.out',
        },
        0.06,
      )
      // 3. Royal Arch Portal dilates outward like stepping through a palace doorway!
      .to(
        welcomeCardRef.current,
        {
          scale: 3.15,
          duration: 1.18,
          ease: 'power3.inOut',
        },
        0.18,
      )
      .to(
        welcomeCardRef.current,
        {
          opacity: 0,
          duration: 0.62,
          ease: 'power2.in',
        },
        0.58,
      )
      // 4. Corner florals drift outward past the edges + blush veil dissolves smoothly
      .to(
        cornerFloralsRef.current,
        {
          scale: 1.32,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.inOut',
        },
        0.2,
      )
      .to(
        blushStageRef.current,
        {
          autoAlpha: 0,
          duration: 0.78,
          ease: 'power2.inOut',
        },
        0.48,
      )
      // 5. Dancing couple gently settles into focus underneath + names glide in
      .to(
        coupleImgRef.current,
        {
          scale: 1.02,
          duration: 1.45,
          ease: 'power2.out',
        },
        0.25,
      )
      .to(
        coupleTextRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: 'power3.out',
        },
        0.72,
      )
      .to(
        scrollCueRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: 'power2.out',
        },
        1.05,
      )
  }

  return (
    <section
      aria-label="Monish and Nandini Wedding Opening"
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-[#1D0306] text-white"
    >
      {/* =====================================================================
          PERSISTENT LAYER 0: Spotlighted Dancing Couple (Always Mounted!)
         ===================================================================== */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          ref={coupleImgRef}
          src="./curtain-couple-spotlight.jpg"
          alt="Monish and Nandini dancing under a golden theatrical spotlight"
          className="h-full w-full object-cover object-[50%_72%] will-change-transform"
        />

        {/* Warm diagonal spotlight breathing overlay */}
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

        {/* Floating golden dust motes rising through the spotlight */}
        {phase === 'blooming' || phase === 'revealed'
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
        ref={coupleTextRef}
        className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center px-6 pt-12 text-center will-change-transform sm:pt-16"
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
          {weddingConfig.mainDate.city}
        </p>
      </div>

      {/* Bottom Scroll Cue once Revealed */}
      <div
        ref={scrollCueRef}
        className={`relative z-10 flex w-full flex-col items-center pb-7 ${
          phase === 'revealed' ? 'pointer-events-auto' : 'pointer-events-none'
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
          PERSISTENT LAYER 1 & 2: Blush-Ivory Stage (Envelope + Floral Welcome)
          Never unmounts during animations → ZERO flicker!
         ===================================================================== */}
      <div
        ref={blushStageRef}
        className={`blush-ivory-canvas absolute inset-0 z-20 flex items-center justify-center overflow-hidden text-[#2B1410] ${
          phase === 'revealed' ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {/* Single Persistent 60fps Drifting Blush Petals & Gold Sparkles Canvas */}
        <canvas
          ref={sparkleCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Corner Watercolor Botanical Bouquets */}
        <div
          ref={cornerFloralsRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <CornerFloralSprig className="absolute -left-3 -top-3 h-40 w-40 opacity-90 sm:h-48 sm:w-48" />
          <CornerFloralSprig className="absolute -right-3 -top-3 h-40 w-40 -scale-x-100 opacity-90 sm:h-48 sm:w-48" />
          <CornerFloralSprig className="absolute -bottom-3 -left-3 h-40 w-40 -scale-y-100 opacity-85 sm:h-48 sm:w-48" />
          <CornerFloralSprig className="absolute -bottom-3 -right-3 h-40 w-40 -scale-x-100 -scale-y-100 opacity-85 sm:h-48 sm:w-48" />
        </div>

        {/* -----------------------------------------------------------------
            STEP 2: FLOWERY & SPARKLY SURPRISE WELCOME ARCH (Lotus Arch Iris!)
           ----------------------------------------------------------------- */}
        <div
          onClick={phase === 'welcome' ? handleIrisBloom : undefined}
          role={phase === 'welcome' ? 'button' : undefined}
          tabIndex={phase === 'welcome' ? 0 : -1}
          onKeyDown={(e) => {
            if (phase === 'welcome' && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              void handleIrisBloom()
            }
          }}
          aria-label={
            phase === 'welcome'
              ? 'Tap to bloom the lotus arch and reveal Monish and Nandini'
              : undefined
          }
          className={`relative z-10 flex w-full max-w-[404px] flex-col items-center justify-center px-5 ${
            phase === 'welcome'
              ? 'cursor-pointer pointer-events-auto'
              : 'pointer-events-none'
          }`}
        >
          <div
            ref={welcomeCardRef}
            className="relative flex w-full flex-col items-center overflow-hidden rounded-t-[196px] rounded-b-[28px] border border-[#E4C6CC] bg-white/88 px-7 pb-10 pt-14 text-center shadow-[0_32px_74px_-20px_rgba(92,24,42,0.24)] backdrop-blur-md will-change-transform"
          >
            {/* Expanding Golden Spotlight Portal Halo (ignites on tap!) */}
            <div
              ref={archHaloRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-t-[180px] rounded-b-[22px] bg-[radial-gradient(circle_at_50%_46%,rgba(255,232,168,0.92)_0%,rgba(229,182,92,0.52)_42%,rgba(125,25,53,0.16)_78%,transparent_100%)] will-change-transform"
            />

            {/* Inner Antique-Gold Hairline Royal Arch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-t-[182px] rounded-b-[20px] border border-[#D4AF6A]/75"
            />

            {/* Soft permanent floral blush glow near arch crown */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 h-36 w-56 rounded-full bg-[radial-gradient(circle,rgba(242,188,202,0.45),transparent_70%)]"
            />

            {/* Surprise Welcome Copy (staggers in AFTER envelope opens!) */}
            <div
              ref={welcomeSurpriseRef}
              className="relative z-10 flex flex-col items-center"
            >
              <p className="font-devanagari text-xs font-semibold tracking-[0.16em] text-[#7D1935]">
                {weddingConfig.couple.devanagariInvocation}
              </p>

              <div className="my-3.5 h-px w-20 bg-gradient-to-r from-transparent via-[#C89742]/80 to-transparent" />

              <p className="text-[10.5px] font-semibold tracking-[0.28em] text-[#9A6070] uppercase">
                {customGuestName ? 'Warmly Welcoming You' : 'Warmly Welcoming'}
              </p>

              <h2 className="mt-2 font-script text-[48px] leading-[1.06] text-[#7D1935] sm:text-[54px]">
                {customGuestName ?? DEFAULT_GENERIC_GREETING}
              </h2>

              <p className="mt-4 max-w-[270px] font-serif text-[16px] leading-relaxed italic text-[#6B464F]">
                With the blessings of our families, we joyfully invite you to
                celebrate the wedding of
              </p>

              <p className="mt-3 font-serif text-[28px] font-semibold tracking-wide text-[#7D1935]">
                {weddingConfig.couple.groom}
                <span className="mx-2 font-script text-[30px] font-normal text-[#C89742]">
                  &amp;
                </span>
                {weddingConfig.couple.bride}
              </p>

              <div className="my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#D7B377] to-transparent" />

              <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#8F5B67] uppercase">
                {weddingConfig.mainDate.dateRangeDisplay}
              </p>
              <p className="mt-1 text-[11.5px] text-[#7D5E64]">
                {weddingConfig.mainDate.city}
              </p>
            </div>

            {/* Interactive Tap Prompt */}
            <div ref={welcomeTapCueRef} className="relative z-10 mt-7">
              <span className="animate-float-slow inline-flex items-center gap-2 rounded-full bg-[#7D1935] px-6 py-2.5 text-[10.5px] font-semibold tracking-[0.22em] text-white uppercase shadow-[0_12px_26px_-8px_rgba(125,25,53,0.48)]">
                <Sparkles className="h-3.5 w-3.5 text-[#F3DC9D]" />
                Tap to Unveil
              </span>
            </div>
          </div>
        </div>

        {/* -----------------------------------------------------------------
            STEP 1: SEALED BLUSH-IVORY & WINE-CRIMSON ENVELOPE (Surprise!)
            No guest name displayed here — revealed only when unsealed.
           ----------------------------------------------------------------- */}
        <div
          ref={envelopeLayerRef}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-5 py-10 text-center ${
            phase === 'envelope' ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div ref={envelopeHeaderRef} className="flex flex-col items-center">
            <p className="font-devanagari text-xs font-medium tracking-[0.16em] text-[#7D1935]">
              {weddingConfig.couple.devanagariInvocation}
            </p>
            <p className="mt-2 text-[10.5px] font-semibold tracking-[0.28em] text-[#9A6070] uppercase">
              A Wedding Invitation
            </p>
          </div>

          {/* 3D Blush-Ivory & Wine-Crimson Envelope Assembly */}
          <div
            ref={envelopeShellRef}
            className="relative mt-7 w-full max-w-[332px] will-change-transform"
            style={{ perspective: '1200px' }}
          >
            <div
              className="relative aspect-[1.36/1] w-full rounded-[16px] border border-[#E1C4C8] bg-[linear-gradient(155deg,#FFFDFB_0%,#FAF0ED_52%,#F2E1DF_100%)] shadow-[0_28px_60px_-16px_rgba(92,24,42,0.28),0_2px_10px_rgba(181,129,31,0.16)]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Wine-Crimson Velvet Interior Liner (revealed when flap opens) */}
              <div
                aria-hidden="true"
                className="absolute inset-2 overflow-hidden rounded-[11px] bg-[linear-gradient(160deg,#6E132B_0%,#8E1D3B_55%,#4C0B1D_100%)]"
              >
                <div
                  className="h-full w-full opacity-22"
                  style={{
                    backgroundImage:
                      'radial-gradient(#F3DC9D 1px, transparent 1px)',
                    backgroundSize: '12px 12px',
                  }}
                />
              </div>

              {/* Inner Floral Letter Sneak Peek (glides up smoothly after flap opens) */}
              <div
                ref={pocketCardRef}
                aria-hidden="true"
                className="absolute inset-x-4 bottom-3 top-5 z-10 flex flex-col items-center justify-center rounded-[10px] border border-[#DFC085]/75 bg-[#FFFDFB] px-4 text-center shadow-md will-change-transform"
              >
                <p className="font-script text-[26px] leading-none text-[#7D1935]">
                  {weddingConfig.couple.groom} &amp; {weddingConfig.couple.bride}
                </p>
                <p className="mt-1 text-[9px] tracking-[0.22em] text-[#9A6E76] uppercase">
                  18 &amp; 20 Feb 2027
                </p>
              </div>

              {/* Envelope Front Pocket Folds */}
              <svg
                viewBox="0 0 328 240"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-[15px]"
                aria-hidden="true"
              >
                <polygon
                  points="0,0 164,132 0,240"
                  fill="#FAF0EE"
                  stroke="#E5C8CD"
                  strokeWidth="1"
                />
                <polygon
                  points="328,0 164,132 328,240"
                  fill="#F6E8E6"
                  stroke="#E5C8CD"
                  strokeWidth="1"
                />
                <polygon
                  points="0,240 164,118 328,240"
                  fill="#FFFBF9"
                  stroke="#E3C3C9"
                  strokeWidth="1.2"
                />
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
                ref={flapRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[58%] origin-top will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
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
                ref={sealRef}
                type="button"
                onClick={handleOpenSeal}
                disabled={phase !== 'envelope'}
                aria-label="Tap the antique gold wax seal to open the wedding invitation"
                className="antique-wax-seal animate-seal-pulse group absolute left-1/2 top-[53%] z-40 flex h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#F5DF9F]/85 will-change-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D1935] active:scale-95"
              >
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

          <div
            ref={envelopePromptRef}
            className="animate-float-slow mt-7 flex flex-col items-center"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#7D1935] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#C89742]" />
              Tap the wax seal to open
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
