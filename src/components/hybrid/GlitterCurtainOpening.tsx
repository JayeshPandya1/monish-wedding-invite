import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ChevronDown, Sparkles } from 'lucide-react'
import confetti from 'canvas-confetti'
import { weddingConfig } from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import {
  playIgniteChime,
  playRevealChord,
  triggerHaptic,
  unlockAudio,
} from '@/utils/audio'
import { WebGLSilkCurtains } from './WebGLSilkCurtains'

interface GlitterCurtainOpeningProps {
  /** Personalized guest name from `?i=` or `?guest=`, or null for generic link */
  customGuestName: string | null
  /** Called once the dancing couple stage is revealed so page scrolling can unlock */
  onRevealComplete: () => void
  /** Triggered when user taps "Unfold the Celebrations" */
  onScrollToInvite: () => void
}

type OpeningPhase =
  | 'doors'
  | 'unveiling-card'
  | 'card'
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

/**
 * Luxury Frosted Rose-Glass & Liquid-Gold Medallion Stamp (`TAP TO OPEN`)
 * Rendered identically inside both left & right gatefold door halves so the
 * frosted glass crystal plaque splits razor-cleanly down the center gold seam!
 */
function FrostedGlassStamp({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 z-20 flex h-[222px] w-[178px] -translate-y-1/2 items-center justify-center sm:h-[238px] sm:w-[192px] ${
        side === 'left'
          ? 'right-0 translate-x-1/2'
          : 'left-0 -translate-x-1/2'
      }`}
    >
      {/* Outer Frosted Champagne-Rose Glassmorphism Arched Plaque */}
      <div className="frosted-baroque-glass relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[96px] border border-[#FFF4E0]/80 px-5 text-center">
        {/* Sweeping Diagonal Crystal Glass Light Sheen */}
        <div className="animate-glass-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />

        {/* Subtle Inner Antique-Gold Filigree Rim */}
        <div className="pointer-events-none absolute inset-[7px] rounded-[88px] border border-[#C89742]/75 shadow-[inset_0_0_16px_rgba(255,244,216,0.45)]" />
        <div className="pointer-events-none absolute inset-[12px] rounded-[82px] border border-[#C89742]/35 border-dashed" />

        {/* Top Miniature Liquid-Gold Wax Seal Jewel (`M & N`) */}
        <div className="antique-wax-seal relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#FFF1C7]/90">
          <span className="pointer-events-none absolute inset-1 rounded-full border border-[#734A0E]/45" />
          <span className="font-serif text-[13px] font-semibold tracking-wider text-[#543105] drop-shadow-[0_1px_0_rgba(255,245,212,0.75)]">
            {weddingConfig.couple.monogram}
          </span>
        </div>

        {/* Ornamental Filigree Divider */}
        <div className="relative z-10 my-3 flex items-center gap-1.5">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#A97828]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#C89742]" />
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#A97828]" />
        </div>

        {/* Crisp Luxury Stamp Typography */}
        <p className="relative z-10 font-serif text-[16px] font-semibold tracking-[0.22em] text-[#5B172B] uppercase drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
          Tap to Open
        </p>
        <p className="relative z-10 mt-1 font-serif text-[11px] italic tracking-[0.08em] text-[#7D4552]">
          The Vachheta Family
        </p>

        {/* Bottom Tiny Diamond Star */}
        <span className="relative z-10 mt-3 h-1.5 w-1.5 rotate-45 bg-[#B8842E]/80" />

        {/* Subtle Center Split Seam Line */}
        <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#A67524]/55 to-transparent" />
      </div>
    </div>
  )
}

/**
 * ACT 1 — Luxury Frosted-Glass Embossed Gatefold → WebGL2 Curved Silk Curtains
 *          → Vachheta Family Surprise Welcome → Grand Dancing Couple Announcement
 * -------------------------------------------------------------------------------
 * 1. Embossed Dusty Blush-Pink Botanical Gatefold Doors with animated gold seam glint
 *    & multi-layered Frosted Champagne-Glass `TAP TO OPEN` medallion stamp (no guest name shown!).
 * 2. Tap → Doors split the frosted glass stamp cleanly down the middle & slide apart
 *    → WebGL2 44×72 cloth-mesh heavy silk curtains sweep open BOTTOM-FIRST along a real
 *      catenary tie-back curve with live fold shadows, pearl glint & cast shadow!
 * 3. Courtyard Fountain Welcome Card focuses purely on the Guest's Name & The Vachheta Family
 *    (saving Monish & Nandini's names & dates for the grand reveal!).
 * 4. Tap the Welcome Card → Luminous Golden Iris Portal Bloom directly into the Grand Announcement
 *    of Monish & Nandini dancing under the golden spotlight.
 */
export function GlitterCurtainOpening({
  customGuestName,
  onRevealComplete,
  onScrollToInvite,
}: GlitterCurtainOpeningProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [phase, setPhase] = useState<OpeningPhase>('doors')

  // Persistent GPU refs (zero DOM unmounts → 60–120fps locked!)
  const sparkleCanvasRef = useRef<HTMLCanvasElement>(null)
  const activeCanvasRef = useRef(true)
  const curtainProgressRef = useRef(0)

  const coupleImgRef = useRef<HTMLImageElement>(null)
  const coupleTextRef = useRef<HTMLDivElement>(null)
  const scrollCueRef = useRef<HTMLDivElement>(null)

  const cardStageRef = useRef<HTMLDivElement>(null)
  const cardBgRef = useRef<HTMLImageElement>(null)
  const cardHaloRef = useRef<HTMLDivElement>(null)
  const cardCopyRef = useRef<HTMLDivElement>(null)
  const cardTapCueRef = useRef<HTMLDivElement>(null)

  const doorsWrapperRef = useRef<HTMLDivElement>(null)
  const doorLeftRef = useRef<HTMLDivElement>(null)
  const doorRightRef = useRef<HTMLDivElement>(null)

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

  // Preload all 4 luxury artworks on mount for instant zero-hitch mobile playback
  useEffect(() => {
    const urls = [
      './envelope-doors-blush.jpg',
      './silk-curtains-luxury.jpg',
      './courtyard-card-frame.jpg',
      './curtain-couple-spotlight.jpg',
    ]
    urls.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Initial GPU transform setup
  useEffect(() => {
    curtainProgressRef.current = 0
    const ctx = gsap.context(() => {
      gsap.set(coupleImgRef.current, { scale: 1.09 })
      gsap.set(coupleTextRef.current, { opacity: 0, y: -16 })
      gsap.set(scrollCueRef.current, { opacity: 0, y: 14 })
      gsap.set(cardHaloRef.current, { opacity: 0, scale: 0.72 })
      gsap.set(cardTapCueRef.current, { opacity: 0, y: 10 })
      if (cardCopyRef.current) {
        gsap.set(cardCopyRef.current.children, { opacity: 0, y: 16 })
      }
    })
    return () => {
      activeTimelineRef.current?.kill()
      ctx.revert()
    }
  }, [])

  // Persistent 60fps Drifting Blush Petals & Gold Sparkles Canvas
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

      items = Array.from({ length: 54 }, (_, idx) => {
        const isPetal = idx % 3 === 0
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isPetal ? 0.34 : 0.14),
          vy: isPetal
            ? 0.24 + Math.random() * 0.4
            : -0.12 - Math.random() * 0.2,
          size: isPetal ? 3.8 + Math.random() * 4.6 : 1.2 + Math.random() * 2.2,
          alpha: 0.3 + Math.random() * 0.48,
          phase: Math.random() * Math.PI * 2,
          speed: 0.02 + Math.random() * 0.036,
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
          item.vx + (item.kind === 'petal' ? Math.sin(item.phase) * 0.25 : 0)
        item.y += item.vy
        item.rotation += item.rotSpeed

        if (item.y > height + 16) {
          item.y = -12
          item.x = Math.random() * width
        }
        if (item.y < -16) {
          item.y = height + 12
          item.x = Math.random() * width
        }
        if (item.x < -16) item.x = width + 12
        if (item.x > width + 16) item.x = -12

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
          const s = item.size * 2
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
  // STEP 1 → STEP 2: Frosted Glass Doors Part → WebGL2 Bottom-First Curved
  //                  Silk Curtains Sweep Open → Vachheta Family Welcome Card!
  // =========================================================================
  const handleOpenDoors = async () => {
    if (phase !== 'doors') return
    setPhase('unveiling-card')

    await unlockAudio()
    triggerHaptic([14, 24, 14])
    playIgniteChime()

    if (!reducedMotion) {
      confetti({
        particleCount: 36,
        spread: 78,
        startVelocity: 22,
        gravity: 0.5,
        ticks: 140,
        scalar: 0.82,
        origin: { x: 0.5, y: 0.5 },
        colors: ['#E5BE6A', '#F3DC9D', '#E8A3B5', '#F9DCE4', '#7D1935'],
        disableForReducedMotion: true,
      })
    }

    if (reducedMotion) {
      curtainProgressRef.current = 1
      gsap.set(doorsWrapperRef.current, { autoAlpha: 0 })
      if (cardCopyRef.current) {
        gsap.set(cardCopyRef.current.children, { opacity: 1, y: 0 })
      }
      gsap.set(cardTapCueRef.current, { opacity: 1, y: 0 })
      setPhase('card')
      return
    }

    const curtainProxy = { p: 0 }
    const tl = gsap.timeline({
      onComplete: () => setPhase('card'),
    })
    activeTimelineRef.current = tl

    // Beat 1 (0.00s – 1.38s): Embossed Blush Doors glide gracefully apart,
    // splitting the frosted rose-glass medallion plaque cleanly down its seam!
    tl.to(
      doorLeftRef.current,
      {
        xPercent: -104,
        duration: 1.38,
        ease: 'power3.inOut',
      },
      0,
    )
      .to(
        doorRightRef.current,
        {
          xPercent: 104,
          duration: 1.38,
          ease: 'power3.inOut',
        },
        0,
      )
      .set(doorsWrapperRef.current, { autoAlpha: 0 }, 1.4)

      // Beat 2 (0.78s – 2.98s): Custom WebGL2 Heavy Silk Curtains sweep open
      // BOTTOM-FIRST along a true catenary tie-back curve, casting live curved
      // shadows across the rose-garden courtyard before settling into the swags!
      .to(
        curtainProxy,
        {
          p: 1,
          duration: 2.2,
          ease: 'power2.inOut',
          onUpdate: () => {
            curtainProgressRef.current = curtainProxy.p
          },
        },
        0.78,
      )

      // Gentle breathing settle on the revealed courtyard fountain background
      .fromTo(
        cardBgRef.current,
        { scale: 1.045 },
        { scale: 1, duration: 1.85, ease: 'power2.out' },
        1.15,
      )

      // Beat 3 (2.05s – 3.05s): Guest's Surprise Name & Vachheta Family Welcome
      // stagger cleanly into the uncluttered warm ivory heart of the courtyard!
      .to(
        cardCopyRef.current ? Array.from(cardCopyRef.current.children) : [],
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.1,
          ease: 'power3.out',
        },
        2.05,
      )
      .to(
        cardTapCueRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.58,
          ease: 'power2.out',
        },
        2.68,
      )
  }

  // =========================================================================
  // STEP 2 → STEP 3: Tap Welcome Card → Golden Iris Portal Bloom
  //                  → GRAND ANNOUNCEMENT of Monish & Nandini Dancing (~1.45s)
  // =========================================================================
  const handleRevealCouple = async () => {
    if (phase !== 'card') return
    setPhase('blooming')

    await unlockAudio()
    triggerHaptic([12, 22, 16])
    playRevealChord()

    if (!reducedMotion) {
      confetti({
        particleCount: 36,
        spread: 114,
        startVelocity: 26,
        gravity: 0.42,
        ticks: 125,
        scalar: 0.82,
        origin: { x: 0.5, y: 0.48 },
        colors: ['#F3DC9D', '#E5BE6A', '#F4C6D2', '#FFF6DC'],
        disableForReducedMotion: true,
      })
    }

    if (reducedMotion) {
      activeCanvasRef.current = false
      gsap.set(cardStageRef.current, { autoAlpha: 0 })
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

    // 1. Welcome copy softens gently before portal bloom
    tl.to(
      [cardCopyRef.current, cardTapCueRef.current],
      {
        opacity: 0,
        scale: 0.94,
        duration: 0.36,
        ease: 'power2.inOut',
      },
      0,
    )
      // 2. Warm golden spotlight halo blooms out of the silk-framed courtyard
      .to(
        cardHaloRef.current,
        {
          opacity: 0.94,
          scale: 1.55,
          duration: 0.54,
          ease: 'power2.out',
        },
        0.06,
      )
      // 3. Courtyard portal dilates smoothly outward into the dancing couple spotlight!
      .to(
        cardStageRef.current,
        {
          scale: 2.38,
          duration: 1.18,
          ease: 'power3.inOut',
        },
        0.16,
      )
      .to(
        cardStageRef.current,
        {
          autoAlpha: 0,
          duration: 0.68,
          ease: 'power2.inOut',
        },
        0.52,
      )
      // 4. Grand Announcement: Monish & Nandini settle into crisp golden spotlight
      .to(
        coupleImgRef.current,
        {
          scale: 1.02,
          duration: 1.45,
          ease: 'power2.out',
        },
        0.24,
      )
      .to(
        coupleTextRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: 'power3.out',
        },
        0.7,
      )
      .to(
        scrollCueRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          ease: 'power2.out',
        },
        1.04,
      )
  }

  return (
    <section
      aria-label="Monish and Nandini Wedding Opening"
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-[#1D0306] text-white"
    >
      {/* =====================================================================
          PERSISTENT LAYER 0: GRAND ANNOUNCEMENT — Dancing Couple Spotlight
         ===================================================================== */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          ref={coupleImgRef}
          src="./curtain-couple-spotlight.jpg"
          alt="Monish and Nandini dancing under a golden theatrical spotlight"
          className="h-full w-full object-cover object-[50%_72%] will-change-transform"
        />

        <div
          className="animate-spotlight-breathe absolute inset-0"
          style={{
            background:
              'linear-gradient(128deg, rgba(255,226,162,0.16) 0%, rgba(255,210,130,0.06) 28%, transparent 55%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(24,3,6,0.78) 0%, rgba(28,4,8,0.42) 34%, rgba(20,3,6,0.08) 62%, rgba(22,3,7,0.52) 100%)',
          }}
        />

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

      {/* Grand Announcement Typography (First time Monish & Nandini are announced!) */}
      <div
        ref={coupleTextRef}
        className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center px-6 pt-12 text-center will-change-transform sm:pt-16"
      >
        <p className="font-devanagari text-xs tracking-[0.18em] text-[#F4D99F]/90">
          {weddingConfig.couple.devanagariInvocation}
        </p>

        <p className="mt-3 font-serif text-[14px] tracking-[0.06em] italic text-[#FAF1EA]/90 sm:text-[15px]">
          The Vachheta Family joyfully announces the wedding of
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

        <div className="my-3.5 h-px w-24 bg-gradient-to-r from-transparent via-[#E5BE6A]/80 to-transparent" />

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
          PERSISTENT LAYERS 1, 2 & 3: Luxury Opening Theatre Wrapper
         ===================================================================== */}
      <div
        ref={cardStageRef}
        className={`absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#2C1219] will-change-transform ${
          phase === 'revealed' ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        <div
          onClick={phase === 'card' ? handleRevealCouple : undefined}
          role={phase === 'card' ? 'button' : undefined}
          tabIndex={phase === 'card' ? 0 : -1}
          onKeyDown={(e) => {
            if (phase === 'card' && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              void handleRevealCouple()
            }
          }}
          aria-label={
            phase === 'card'
              ? 'Tap the welcome invitation card to unveil Monish and Nandini'
              : undefined
          }
          className={`relative h-full w-full max-w-[520px] overflow-hidden bg-[#F4E6DA] text-[#3B1B24] shadow-[0_0_80px_rgba(0,0,0,0.65)] ${
            phase === 'card' ? 'cursor-pointer' : ''
          }`}
        >
          {/* LAYER 1: Silk-Draped Rose-Garden Fountain Courtyard Card */}
          <img
            ref={cardBgRef}
            src="./courtyard-card-frame.jpg"
            alt="Champagne-blush silk draped royal garden fountain welcome card"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />

          {/* Persistent 60fps Drifting Blush Petals & Gold Sparkles Canvas */}
          <canvas
            ref={sparkleCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Expanding Golden Spotlight Halo on Tap */}
          <div
            ref={cardHaloRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_48%,rgba(255,232,168,0.95)_0%,rgba(229,182,92,0.52)_42%,rgba(125,25,53,0.16)_76%,transparent_100%)] will-change-transform"
          />

          {/* STAGE 1 CONTENT: Dedicated Guest Name + Vachheta Family Welcome!
              (Couple names & dates intentionally held back for Stage 2's Grand Reveal!) */}
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-8 pb-[25%] pt-[22%] text-center">
            <div
              ref={cardCopyRef}
              className="flex flex-col items-center will-change-transform"
            >
              <p className="font-devanagari text-[12px] font-semibold tracking-[0.16em] text-[#7D1935]">
                {weddingConfig.couple.devanagariInvocation}
              </p>

              <div className="my-3 h-px w-20 bg-gradient-to-r from-transparent via-[#C89742]/80 to-transparent" />

              <p className="font-serif text-[15px] italic tracking-[0.06em] text-[#8F5B67]">
                Dear
              </p>

              {/* Hero Focal Element: The Guest's Surprise Name! */}
              <h2 className="mt-1 font-script text-[54px] leading-[1.04] text-[#7D1935] drop-shadow-[0_2px_10px_rgba(125,25,53,0.12)] sm:text-[62px]">
                {customGuestName ?? 'Family & Friends'}
              </h2>

              <p className="mt-4 max-w-[272px] font-serif text-[16px] leading-relaxed italic text-[#5C3741]">
                You are cordially invited to join the wedding celebrations of
              </p>

              <p className="mt-2 font-serif text-[21px] font-semibold tracking-[0.16em] text-[#7D1935] uppercase sm:text-[23px]">
                The Vachheta Family
              </p>

              <p className="mt-3 max-w-[252px] text-[11.5px] leading-relaxed text-[#7E5A62]">
                Your gracious presence and heartfelt blessings will make our
                auspicious occasion truly unforgettable.
              </p>
            </div>

            <div ref={cardTapCueRef} className="mt-6">
              <span className="animate-float-slow inline-flex items-center gap-2 rounded-full border border-[#DFBE82]/80 bg-[#7D1935] px-6 py-2.5 text-[10.5px] font-semibold tracking-[0.2em] text-[#FFF8F0] uppercase shadow-[0_12px_26px_-6px_rgba(125,25,53,0.5)]">
                <Sparkles className="h-3.5 w-3.5 text-[#F3DC9D]" />
                Tap to Unveil the Celebration
              </span>
            </div>
          </div>

          {/* =================================================================
              LAYER 2: Custom WebGL2 Bottom-First Curved Heavy Silk Curtains!
              Bottom sweeps outward FIRST in a catenary tie-back arc with live
              3D silk fold depth, pearl-trim gold glint & curved wall shadows!
             ================================================================= */}
          <WebGLSilkCurtains
            textureSrc="./silk-curtains-luxury.jpg"
            progressRef={curtainProgressRef}
            active={phase === 'doors' || phase === 'unveiling-card'}
          />

          {/* =================================================================
              LAYER 3: Full-Screen 3D Embossed Blush-Pink Botanical Gatefold Doors
                       + Elevated Frosted Champagne-Rose Glassmorphism Stamp!
             ================================================================= */}
          <div
            ref={doorsWrapperRef}
            className={`absolute inset-0 z-30 flex overflow-hidden ${
              phase === 'doors' ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {/* Left Embossed Gatefold Door Half */}
            <div
              ref={doorLeftRef}
              className="relative h-full w-1/2 overflow-hidden shadow-[18px_0_42px_rgba(44,12,22,0.48)] will-change-transform"
            >
              <img
                src="./envelope-doors-blush.jpg"
                alt=""
                className="pointer-events-none absolute inset-y-0 left-0 h-full w-[200%] max-w-none object-cover object-center"
              />
              {/* Subtle luxury warm vignette + beveled gold inner trim */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_50%,rgba(255,244,232,0.16),rgba(68,18,32,0.14)_100%)]" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-[2.5px] bg-gradient-to-b from-[#A87826] via-[#F6DD9C] to-[#9E6E20]" />
              <FrostedGlassStamp side="left" />
            </div>

            {/* Right Embossed Gatefold Door Half */}
            <div
              ref={doorRightRef}
              className="relative h-full w-1/2 overflow-hidden shadow-[-18px_0_42px_rgba(44,12,22,0.48)] will-change-transform"
            >
              <img
                src="./envelope-doors-blush.jpg"
                alt=""
                className="pointer-events-none absolute inset-y-0 right-0 h-full w-[200%] max-w-none object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(255,244,232,0.16),rgba(68,18,32,0.14)_100%)]" />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-[2.5px] bg-gradient-to-b from-[#A87826] via-[#F6DD9C] to-[#9E6E20]" />
              <FrostedGlassStamp side="right" />
            </div>

            {/* Live Travelling Liquid-Gold Glint Down the Center Metallic Seam */}
            {phase === 'doors' ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[3px] -translate-x-1/2 overflow-hidden"
              >
                <div className="animate-seam-glint h-1/3 w-full bg-gradient-to-b from-transparent via-[#FFF9DC] to-transparent" />
              </div>
            ) : null}

            {/* Full-screen Accessible Tap Surface over Doors & Frosted Glass Stamp */}
            {phase === 'doors' ? (
              <button
                type="button"
                onClick={handleOpenDoors}
                aria-label="Tap the frosted glass stamp to open the wedding invitation doors"
                className="group absolute inset-0 z-30 flex cursor-pointer flex-col items-center justify-between py-10 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#C89742]"
              >
                {/* Frosted Glass Top Blessing Pill */}
                <span className="rounded-full border border-white/65 bg-[#FFF7F3]/50 px-4 py-1 font-devanagari text-[11px] font-semibold tracking-[0.16em] text-[#6E172E] shadow-sm backdrop-blur-md">
                  {weddingConfig.couple.devanagariInvocation}
                </span>

                <span
                  aria-hidden="true"
                  className="pointer-events-none h-32 w-32 rounded-full border border-[#F5DDA0]/55 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />

                {/* Frosted Glass Bottom Hint Pill */}
                <span className="animate-float-slow rounded-full border border-white/65 bg-[#FFF7F3]/55 px-5 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#5B172B] uppercase shadow-sm backdrop-blur-md">
                  ✦ Tap Stamp to Open ✦
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
