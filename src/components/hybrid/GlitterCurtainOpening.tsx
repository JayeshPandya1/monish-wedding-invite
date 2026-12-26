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
 * Ornate Baroque scalloped embossed plaque (`TAP TO OPEN`) rendered identically
 * inside the left & right gatefold door halves so it literally splits cleanly
 * down the center seam as the embossed doors glide apart!
 */
function BaroqueTapPlaque({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 z-20 h-[196px] w-[156px] -translate-y-1/2 drop-shadow-[0_14px_24px_rgba(76,18,32,0.34)] sm:h-[214px] sm:w-[172px] ${
        side === 'left'
          ? 'right-0 translate-x-1/2'
          : 'left-0 -translate-x-1/2'
      }`}
    >
      <svg
        viewBox="0 0 180 226"
        className="h-full w-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id={`plaquePaper-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF7EE" />
            <stop offset="52%" stopColor="#F8E7D6" />
            <stop offset="100%" stopColor="#EED4BE" />
          </linearGradient>
          <linearGradient id={`plaqueGold-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DFB66A" />
            <stop offset="50%" stopColor="#B48132" />
            <stop offset="100%" stopColor="#8A5D19" />
          </linearGradient>
        </defs>

        {/* Outer Baroque Scalloped Cartouche Shape */}
        <path
          d="M90 6
             C104 6, 112 18, 125 18
             C140 18, 152 29, 152 44
             C152 57, 166 64, 166 80
             C166 93, 174 102, 174 113
             C174 124, 166 133, 166 146
             C166 162, 152 169, 152 182
             C152 197, 140 208, 125 208
             C112 208, 104 220, 90 220
             C76 220, 68 208, 55 208
             C40 208, 28 197, 28 182
             C28 169, 14 162, 14 146
             C14 133, 6 124, 6 113
             C6 102, 14 93, 14 80
             C14 64, 28 57, 28 44
             C28 29, 40 18, 55 18
             C68 18, 76 6, 90 6 Z"
          fill={`url(#plaquePaper-${side})`}
          stroke={`url(#plaqueGold-${side})`}
          strokeWidth="2.4"
        />

        {/* Inner Filigree Scalloped Frame */}
        <path
          d="M90 17
             C101 17, 108 27, 120 27
             C133 27, 142 36, 142 49
             C142 60, 154 67, 154 81
             C154 93, 162 103, 162 113
             C162 123, 154 133, 154 145
             C154 159, 142 166, 142 177
             C142 190, 133 199, 120 199
             C108 199, 101 209, 90 209
             C79 209, 72 199, 60 199
             C47 199, 38 190, 38 177
             C38 166, 26 159, 26 145
             C26 133, 18 123, 18 113
             C18 103, 26 93, 26 81
             C26 67, 38 60, 38 49
             C38 36, 47 27, 60 27
             C72 27, 79 17, 90 17 Z"
          fill="none"
          stroke={`url(#plaqueGold-${side})`}
          strokeWidth="1.25"
          strokeOpacity="0.85"
        />

        {/* Top Botanical Floral Sprig */}
        <g transform="translate(90, 62)" fill="#9E6F2B" fillOpacity="0.82">
          <path d="M0 -14 C4 -8 4 -2 0 4 C-4 -2 -4 -8 0 -14 Z" />
          <path d="M-2 2 C-10 -2 -14 -8 -16 -12 C-9 -10 -4 -5 -2 2 Z" />
          <path d="M2 2 C10 -2 14 -8 16 -12 C9 -10 4 -5 2 2 Z" />
          <circle cx="0" cy="9" r="1.8" />
        </g>

        {/* Bottom Botanical Floral Sprig */}
        <g transform="translate(90, 164) rotate(180)" fill="#9E6F2B" fillOpacity="0.82">
          <path d="M0 -14 C4 -8 4 -2 0 4 C-4 -2 -4 -8 0 -14 Z" />
          <path d="M-2 2 C-10 -2 -14 -8 -16 -12 C-9 -10 -4 -5 -2 2 Z" />
          <path d="M2 2 C10 -2 14 -8 16 -12 C9 -10 4 -5 2 2 Z" />
          <circle cx="0" cy="9" r="1.8" />
        </g>

        {/* Delicate Horizontal Hairlines around text */}
        <line x1="48" y1="90" x2="132" y2="90" stroke="#C5984E" strokeWidth="0.7" strokeOpacity="0.6" />
        <line x1="48" y1="136" x2="132" y2="136" stroke="#C5984E" strokeWidth="0.7" strokeOpacity="0.6" />

        {/* Crisp Luxury Label */}
        <text
          x="90"
          y="110"
          textAnchor="middle"
          fill="#6E4424"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="16"
          fontWeight="600"
          letterSpacing="2.4"
        >
          TAP TO OPEN
        </text>
        <text
          x="90"
          y="128"
          textAnchor="middle"
          fill="#9E6F3A"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="11.5"
          fontStyle="italic"
          letterSpacing="1.6"
        >
          {weddingConfig.couple.monogram}
        </text>

        {/* Center vertical gold split crease line */}
        <line
          x1="90"
          y1="6"
          x2="90"
          y2="220"
          stroke="#9A6C24"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
      </svg>
    </div>
  )
}

/**
 * ACT 1 — Extravagant Luxury Gatefold Doors → Beaded Silk Curtains → Courtyard Card → Dancing Couple
 * --------------------------------------------------------------------------------------------------
 * Inspired directly by the reference video (reimagined in our Dusty Blush-Pink & Champagne-Gold theme):
 * 1. Full-screen 3D Embossed Blush-Pink Botanical Gatefold Doors with center antique-gold seam
 *    and ornate Baroque `TAP TO OPEN` plaque (no guest name shown — complete surprise!).
 * 2. Tap `TAP TO OPEN` → Embossed doors split the Baroque plaque cleanly down the middle & slide apart
 *    → Closed Champagne-Blush Pearl-Beaded Silk Curtains automatically sweep open seamlessly
 *    → Reveals the Extravagant Silk-Draped Rose-Garden Fountain Courtyard Card with surprise guest name!
 * 3. Tap the Courtyard Card → Smooth Golden Lotus Arch Iris Bloom directly into Monish & Nandini
 *    dancing under the golden spotlight. Everything below remains untouched.
 */
export function GlitterCurtainOpening({
  customGuestName,
  onRevealComplete,
  onScrollToInvite,
}: GlitterCurtainOpeningProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [phase, setPhase] = useState<OpeningPhase>('doors')

  // Persistent GPU refs (zero unmounts mid-animation → 60fps locked!)
  const sparkleCanvasRef = useRef<HTMLCanvasElement>(null)
  const activeCanvasRef = useRef(true)

  const coupleImgRef = useRef<HTMLImageElement>(null)
  const coupleTextRef = useRef<HTMLDivElement>(null)
  const scrollCueRef = useRef<HTMLDivElement>(null)

  const cardStageRef = useRef<HTMLDivElement>(null)
  const cardBgRef = useRef<HTMLImageElement>(null)
  const cardHaloRef = useRef<HTMLDivElement>(null)
  const cardCopyRef = useRef<HTMLDivElement>(null)
  const cardTapCueRef = useRef<HTMLDivElement>(null)

  const curtainsWrapperRef = useRef<HTMLDivElement>(null)
  const curtainLeftRef = useRef<HTMLDivElement>(null)
  const curtainRightRef = useRef<HTMLDivElement>(null)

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

  // Preload all 4 luxury artworks immediately so zero decode hiccups occur on mobile
  useEffect(() => {
    const urls = [
      './envelope-doors-blush.jpg',
      './silk-curtains-closed.jpg',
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
    const ctx = gsap.context(() => {
      gsap.set(coupleImgRef.current, { scale: 1.09 })
      gsap.set(coupleTextRef.current, { opacity: 0, y: -16 })
      gsap.set(scrollCueRef.current, { opacity: 0, y: 14 })
      gsap.set(cardHaloRef.current, { opacity: 0, scale: 0.72 })
      gsap.set(cardTapCueRef.current, { opacity: 0, y: 10 })
      if (cardCopyRef.current) {
        gsap.set(cardCopyRef.current.children, { opacity: 0, y: 14 })
      }
    })
    return () => {
      activeTimelineRef.current?.kill()
      ctx.revert()
    }
  }, [])

  // Single Persistent 60fps Drifting Blush Petals & Gold Sparkles Canvas over Courtyard Card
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

      items = Array.from({ length: 52 }, (_, idx) => {
        const isPetal = idx % 3 === 0
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isPetal ? 0.34 : 0.14),
          vy: isPetal
            ? 0.24 + Math.random() * 0.4
            : -0.12 - Math.random() * 0.2,
          size: isPetal ? 3.8 + Math.random() * 4.6 : 1.2 + Math.random() * 2.2,
          alpha: 0.28 + Math.random() * 0.45,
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
  // STEP 1 → STEP 2: Embossed Doors Split → Beaded Silk Curtains Sweep Open
  //                  → Courtyard Fountain Welcome Card Blooms In (~2.6s)
  // =========================================================================
  const handleOpenDoors = async () => {
    if (phase !== 'doors') return
    setPhase('unveiling-card')

    await unlockAudio()
    triggerHaptic([14, 24, 14])
    playIgniteChime()

    if (!reducedMotion) {
      confetti({
        particleCount: 34,
        spread: 76,
        startVelocity: 22,
        gravity: 0.52,
        ticks: 135,
        scalar: 0.8,
        origin: { x: 0.5, y: 0.5 },
        colors: ['#E5BE6A', '#F3DC9D', '#E8A3B5', '#F9DCE4', '#7D1935'],
        disableForReducedMotion: true,
      })
    }

    if (reducedMotion) {
      gsap.set([doorsWrapperRef.current, curtainsWrapperRef.current], {
        autoAlpha: 0,
      })
      if (cardCopyRef.current) {
        gsap.set(cardCopyRef.current.children, { opacity: 1, y: 0 })
      }
      gsap.set(cardTapCueRef.current, { opacity: 1, y: 0 })
      setPhase('card')
      return
    }

    const tl = gsap.timeline({
      onComplete: () => setPhase('card'),
    })
    activeTimelineRef.current = tl

    // Beat 1 (0.00s – 1.35s): Left & Right embossed botanical doors slide apart,
    // cleanly splitting the ornate Baroque `TAP TO OPEN` plaque down its center!
    tl.to(
      doorLeftRef.current,
      {
        xPercent: -104,
        duration: 1.35,
        ease: 'power3.inOut',
      },
      0,
    )
      .to(
        doorRightRef.current,
        {
          xPercent: 104,
          duration: 1.35,
          ease: 'power3.inOut',
        },
        0,
      )
      .set(doorsWrapperRef.current, { autoAlpha: 0 }, 1.36)

      // Beat 2 (0.92s – 2.38s): Closed champagne-blush pearl-beaded silk curtains
      // smoothly sweep outward & draw up toward the sculpted upper swags!
      .to(
        curtainLeftRef.current,
        {
          xPercent: -102,
          scaleX: 0.52,
          skewX: 5,
          transformOrigin: 'left top',
          duration: 1.46,
          ease: 'power3.inOut',
        },
        0.92,
      )
      .to(
        curtainRightRef.current,
        {
          xPercent: 102,
          scaleX: 0.52,
          skewX: -5,
          transformOrigin: 'right top',
          duration: 1.46,
          ease: 'power3.inOut',
        },
        0.92,
      )
      .to(
        curtainsWrapperRef.current,
        {
          autoAlpha: 0,
          duration: 0.45,
          ease: 'power2.out',
        },
        2.02,
      )

      // Subtle gentle settle on the revealed courtyard garden fountain background
      .fromTo(
        cardBgRef.current,
        { scale: 1.04 },
        { scale: 1, duration: 1.45, ease: 'power2.out' },
        1.05,
      )

      // Beat 3 (1.72s – 2.65s): Surprise Guest Name & Monish & Nandini typography
      // stagger cleanly into the uncluttered warm ivory parchment center!
      .to(
        cardCopyRef.current ? Array.from(cardCopyRef.current.children) : [],
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.085,
          ease: 'power3.out',
        },
        1.72,
      )
      .to(
        cardTapCueRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        2.25,
      )
  }

  // =========================================================================
  // STEP 2 → STEP 3: Tap Courtyard Card → Golden Iris Portal Bloom
  //                  → Monish & Nandini Dancing Under Golden Spotlight (~1.45s)
  // =========================================================================
  const handleRevealCouple = async () => {
    if (phase !== 'card') return
    setPhase('blooming')

    await unlockAudio()
    triggerHaptic([12, 22, 16])
    playRevealChord()

    if (!reducedMotion) {
      confetti({
        particleCount: 34,
        spread: 112,
        startVelocity: 26,
        gravity: 0.42,
        ticks: 120,
        scalar: 0.8,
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

    // 1. Center typography gently fades so nothing stretches during iris expansion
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
      // 2. Warm golden spotlight halo blooms from the center of the silk-draped courtyard
      .to(
        cardHaloRef.current,
        {
          opacity: 0.92,
          scale: 1.5,
          duration: 0.54,
          ease: 'power2.out',
        },
        0.06,
      )
      // 3. Courtyard card portal dilates smoothly outward like stepping through royal drapes
      .to(
        cardStageRef.current,
        {
          scale: 2.35,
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
      // 4. Dancing couple settles into crisp focus + names glide in smoothly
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
          PERSISTENT LAYER 0: Spotlighted Dancing Couple (Always Mounted!)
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
          PERSISTENT LAYERS 1, 2 & 3: Luxury Opening Theatre Wrapper
          Full-bleed edge-to-edge on mobile; elegantly centered 9:16 portrait
          framing on wide desktop monitors so swags & fountain never crop!
         ===================================================================== */}
      <div
        ref={cardStageRef}
        className={`absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#2C1219] will-change-transform ${
          phase === 'revealed' ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {/* 9:16 Portrait Luxury Stage (100% full-bleed on phones, refined frame on desktop) */}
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
              ? 'Tap the wedding invitation card to reveal Monish and Nandini'
              : undefined
          }
          className={`relative h-full w-full max-w-[520px] overflow-hidden bg-[#F4E6DA] text-[#3B1B24] shadow-[0_0_80px_rgba(0,0,0,0.65)] ${
            phase === 'card' ? 'cursor-pointer' : ''
          }`}
        >
          {/* LAYER 1: Extravagant Silk-Draped Rose-Garden Fountain Courtyard Card */}
          <img
            ref={cardBgRef}
            src="./courtyard-card-frame.jpg"
            alt="Champagne-blush silk draped royal garden fountain wedding card"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />

          {/* 60fps Drifting Blush Petals & Gold Sparkles Canvas */}
          <canvas
            ref={sparkleCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Expanding Golden Spotlight Halo (ignites when user taps Courtyard Card) */}
          <div
            ref={cardHaloRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_48%,rgba(255,232,168,0.95)_0%,rgba(229,182,92,0.52)_42%,rgba(125,25,53,0.16)_76%,transparent_100%)] will-change-transform"
          />

          {/* Centered Typography inside the clean ivory parchment heart of the Courtyard Card */}
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-8 pb-[24%] pt-[22%] text-center">
            <div
              ref={cardCopyRef}
              className="flex flex-col items-center will-change-transform"
            >
              <p className="font-devanagari text-[11px] font-semibold tracking-[0.16em] text-[#7D1935]">
                {weddingConfig.couple.devanagariInvocation}
              </p>

              <p className="mt-2.5 text-[10px] font-semibold tracking-[0.26em] text-[#8F5B67] uppercase">
                {customGuestName ? 'Warmly Welcoming You' : 'Warmly Welcoming'}
              </p>

              <h2 className="mt-1.5 font-script text-[44px] leading-[1.06] text-[#7D1935] sm:text-[50px]">
                {customGuestName ?? DEFAULT_GENERIC_GREETING}
              </h2>

              <div className="my-2.5 h-px w-20 bg-gradient-to-r from-transparent via-[#C89742]/80 to-transparent" />

              <p className="max-w-[260px] font-serif text-[14.5px] leading-snug italic text-[#5F3C46]">
                We&rsquo;re getting married &amp; joyfully invite you to celebrate
              </p>

              <p className="mt-2 font-script text-[42px] leading-[0.95] text-[#6B172F] sm:text-[48px]">
                {weddingConfig.couple.groom}
                <span className="mx-2 text-[28px] text-[#B8832E]">&amp;</span>
                {weddingConfig.couple.bride}
              </p>

              <p className="mt-2 text-[10px] font-semibold tracking-[0.24em] text-[#7D4B55] uppercase">
                {weddingConfig.mainDate.dateRangeDisplay}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7A565D]">
                {weddingConfig.mainDate.city}
              </p>
            </div>

            <div ref={cardTapCueRef} className="mt-5">
              <span className="animate-float-slow inline-flex items-center gap-1.5 rounded-full border border-[#D4B07A]/70 bg-[#7D1935] px-5 py-2 text-[10px] font-semibold tracking-[0.22em] text-[#FFF8F0] uppercase shadow-[0_10px_24px_-6px_rgba(125,25,53,0.48)]">
                <Sparkles className="h-3 w-3 text-[#F3DC9D]" />
                Tap to Reveal
              </span>
            </div>
          </div>

          {/* =================================================================
              LAYER 2: Closed Champagne-Blush Pearl-Beaded Silk Curtains
              Automatically sweep outward right after embossed doors part!
             ================================================================= */}
          <div
            ref={curtainsWrapperRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex overflow-hidden"
          >
            {/* Left Beaded Silk Curtain Half */}
            <div
              ref={curtainLeftRef}
              className="relative h-full w-1/2 overflow-hidden shadow-[14px_0_32px_rgba(48,18,22,0.34)] will-change-transform"
            >
              <img
                src="./silk-curtains-closed.jpg"
                alt=""
                className="absolute inset-y-0 left-0 h-full w-[200%] max-w-none object-cover object-center"
              />
              {/* Soft warm rose-blush harmonization veil matching courtyard swags */}
              <div className="absolute inset-0 bg-[#F2C3CA]/18 mix-blend-soft-light" />
            </div>

            {/* Right Beaded Silk Curtain Half */}
            <div
              ref={curtainRightRef}
              className="relative h-full w-1/2 overflow-hidden shadow-[-14px_0_32px_rgba(48,18,22,0.34)] will-change-transform"
            >
              <img
                src="./silk-curtains-closed.jpg"
                alt=""
                className="absolute inset-y-0 right-0 h-full w-[200%] max-w-none object-cover object-center"
              />
              <div className="absolute inset-0 bg-[#F2C3CA]/18 mix-blend-soft-light" />
            </div>
          </div>

          {/* =================================================================
              LAYER 3: Full-Screen 3D Embossed Blush-Pink Botanical Gatefold Doors
                       + Split Ornate Baroque `TAP TO OPEN` Plaque!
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
              className="relative h-full w-1/2 overflow-hidden shadow-[16px_0_36px_rgba(52,16,26,0.38)] will-change-transform"
            >
              <img
                src="./envelope-doors-blush.jpg"
                alt=""
                className="pointer-events-none absolute inset-y-0 left-0 h-full w-[200%] max-w-none object-cover object-center"
              />
              <BaroqueTapPlaque side="left" />
            </div>

            {/* Right Embossed Gatefold Door Half */}
            <div
              ref={doorRightRef}
              className="relative h-full w-1/2 overflow-hidden shadow-[-16px_0_36px_rgba(52,16,26,0.38)] will-change-transform"
            >
              <img
                src="./envelope-doors-blush.jpg"
                alt=""
                className="pointer-events-none absolute inset-y-0 right-0 h-full w-[200%] max-w-none object-cover object-center"
              />
              <BaroqueTapPlaque side="right" />
            </div>

            {/* Full-screen Accessible Tap Surface over Doors & Plaque */}
            {phase === 'doors' ? (
              <button
                type="button"
                onClick={handleOpenDoors}
                aria-label="Tap to open the luxury embossed wedding invitation doors"
                className="group absolute inset-0 z-30 flex cursor-pointer flex-col items-center justify-between py-10 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#C89742]"
              >
                <span className="rounded-full border border-white/55 bg-[#FFF7F2]/70 px-4 py-1 font-devanagari text-[11px] font-semibold tracking-[0.16em] text-[#7D1935] shadow-xs backdrop-blur-xs">
                  {weddingConfig.couple.devanagariInvocation}
                </span>

                {/* Subtle breathing golden ring centered directly behind the plaque */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none h-24 w-24 rounded-full border border-[#E5BE6A]/65 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                <span className="animate-float-slow rounded-full border border-[#DFC0A8]/80 bg-[#FFF8F2]/80 px-4 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#6E3E2E] uppercase shadow-xs backdrop-blur-xs">
                  Tap anywhere to open
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
