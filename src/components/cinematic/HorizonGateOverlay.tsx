import { useRef, useState } from 'react'
import { Flame } from 'lucide-react'
import confetti from 'canvas-confetti'
import gsap from 'gsap'
import { weddingConfig } from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import {
  playIgniteChime,
  triggerHaptic,
  unlockAudio,
} from '@/utils/audio'

interface HorizonGateOverlayProps {
  guestName: string
  onAscend: () => void
}

/**
 * Act 0 — The Sandstone Horizon Opening Gate
 * Starts head-on at a crisp matte ivory Kanjeevaram Patrika resting against the warm dawn horizon.
 * Tapping the Brass Diya ignites the sacred vermilion thread, plays a temple-bell harmonic,
 * and physically tilts the entire Patrika back into steep 3D perspective to launch the climb.
 */
export function HorizonGateOverlay({
  guestName,
  onAscend,
}: HorizonGateOverlayProps) {
  const reducedMotion = usePrefersReducedMotion()
  const overlayRef = useRef<HTMLDivElement>(null)
  const monolithRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const [ignited, setIgnited] = useState(false)

  const handleIgnite = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (ignited) return
    setIgnited(true)

    const rect = event.currentTarget.getBoundingClientRect()
    const originX = (rect.left + rect.width / 2) / window.innerWidth
    const originY = (rect.top + rect.height / 2) / window.innerHeight

    await unlockAudio()
    triggerHaptic([16, 28, 14])
    playIgniteChime()

    if (!reducedMotion) {
      confetti({
        particleCount: 26,
        spread: 62,
        startVelocity: 24,
        gravity: 0.65,
        ticks: 85,
        scalar: 0.72,
        origin: { x: originX, y: originY },
        colors: ['#E3B85A', '#962426', '#FAF3E2', '#155D63'],
        disableForReducedMotion: true,
      })
    }

    if (!overlayRef.current || !monolithRef.current) {
      onAscend()
      return
    }

    if (reducedMotion) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.35,
        onComplete: onAscend,
      })
      return
    }

    // Signature Claude-Design-inspired 3D perspective tilt-back & vermilion spine launch
    const tl = gsap.timeline({ onComplete: onAscend })

    if (threadRef.current) {
      tl.to(threadRef.current, {
        scaleY: 1,
        duration: 0.55,
        ease: 'power2.inOut',
      })
    }

    tl.to(
      monolithRef.current,
      {
        rotateX: 58,
        y: -84,
        scale: 0.86,
        transformOrigin: '50% 82%',
        duration: 0.95,
        ease: 'power3.inOut',
      },
      '-=0.28',
    ).to(
      overlayRef.current,
      {
        opacity: 0,
        duration: 0.48,
        ease: 'power2.out',
      },
      '-=0.35',
    )
  }

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Monish and Nandani Wedding Patrika Opening"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-5 py-8"
      style={{ perspective: '1100px' }}
    >
      {/* Subtle sunlit horizon glow behind the flat ivory Patrika */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(210,224,229,0.55)_0%,rgba(250,243,226,0.72)_54%,rgba(240,204,158,0.82)_100%)] backdrop-blur-[2px]"
      />

      {/* Architectural Ivory Patrika Slab — tilts sharply into 3D perspective on Diya tap */}
      <div
        ref={monolithRef}
        className="sandstone-grain relative z-10 flex w-full max-w-[366px] flex-col items-center overflow-hidden rounded-[22px] border border-zari/55 bg-silk-paper/95 px-7 pb-8 pt-7 text-center shadow-[0_30px_90px_-18px_rgba(43,20,16,0.28),0_2px_10px_rgba(181,129,31,0.18)] will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Top Woven Kanjeevaram Zari Silk Strip */}
        <div
          aria-hidden="true"
          className="zari-silk-strip absolute inset-x-0 top-0 h-2"
        />

        {/* Hairline inner frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[16px] border border-zari/28"
        />

        {/* Rising Vermilion Kumkum Spine (shoots upward on tap) */}
        <div
          ref={threadRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-[2.5px] -translate-x-1/2 origin-bottom bg-gradient-to-t from-vermilion via-vermilion to-zari-bright opacity-85"
          style={{ transform: 'scaleY(0)' }}
        />

        {/* Auspicious Devanagari Invocation */}
        <p className="font-devanagari relative z-10 text-sm font-semibold tracking-wide text-vermilion">
          {weddingConfig.couple.devanagariInvocation}
        </p>

        <div className="zari-hairline relative z-10 my-3.5 h-px w-28" />

        {/* Dynamic Personalization */}
        <p className="relative z-10 text-[10px] font-semibold tracking-[0.28em] text-peacock uppercase">
          Dear {guestName}
        </p>
        <p className="relative z-10 mt-1 font-serif text-base italic text-ink-muted">
          {weddingConfig.couple.blessingHeader}
        </p>

        {/* Minimalist Rajasthani Lotus Monogram Medallion */}
        <div className="relative z-10 my-5 flex h-28 w-28 items-center justify-center rounded-full border border-zari/65 bg-silk-ivory shadow-[inset_0_0_24px_rgba(181,129,31,0.14)]">
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="#B5811F"
              strokeWidth="0.8"
              strokeDasharray="2 3.5"
              strokeOpacity="0.7"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M60 10 Q64 20 60 28 Q56 20 60 10 Z"
                fill="#E3B85A"
                fillOpacity="0.34"
                stroke="#B5811F"
                strokeWidth="0.6"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
          </svg>
          <span className="relative font-serif text-[24px] font-semibold tracking-wider text-vermilion">
            {weddingConfig.couple.monogram}
          </span>
        </div>

        {/* Couple Names */}
        <h1 className="relative z-10 font-serif text-[44px] leading-[1.02] font-normal tracking-wide text-vermilion">
          {weddingConfig.couple.groom}
          <span className="mx-2 text-3xl italic text-zari">&amp;</span>
          {weddingConfig.couple.bride}
        </h1>

        <p className="relative z-10 mt-2.5 text-[10px] font-semibold tracking-[0.24em] text-peacock uppercase">
          {weddingConfig.mainDate.dateRangeDisplay}
        </p>
        <p className="relative z-10 mt-0.5 text-[11px] font-medium text-ink-muted">
          {weddingConfig.mainDate.venueName}
        </p>

        <div className="zari-hairline relative z-10 my-5 h-px w-36" />

        {/* Beloved Brass Diya Tap-In Control */}
        <button
          type="button"
          onClick={handleIgnite}
          disabled={ignited}
          aria-label="Tap to ignite the brass diya and launch the wedding Patrika ascent"
          className="group relative z-10 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 border-zari/75 bg-silk-ivory shadow-[0_12px_34px_rgba(181,129,31,0.24)] transition-all duration-400 hover:border-vermilion hover:shadow-[0_14px_40px_rgba(150,36,38,0.24)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion active:scale-95"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-full border border-zari-bright/70 transition-transform duration-700 ${
              ignited
                ? 'scale-150 opacity-0'
                : reducedMotion
                  ? 'opacity-40'
                  : 'animate-ping opacity-35'
            }`}
            style={{ animationDuration: '3s' }}
          />

          <svg
            viewBox="0 0 120 120"
            className="relative z-10 h-16 w-16 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="gateDiyaGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5DDA0" />
                <stop offset="50%" stopColor="#C48A24" />
                <stop offset="100%" stopColor="#82550E" />
              </linearGradient>
              <radialGradient id="gateFlameHalo" cx="50%" cy="60%" r="55%">
                <stop offset="0%" stopColor="#FFFCE0" />
                <stop offset="48%" stopColor="#FFB838" />
                <stop offset="100%" stopColor="#E65D1C" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g
              className={`origin-[60px_60px] transition-all duration-500 ${
                ignited
                  ? 'scale-125 opacity-100'
                  : 'scale-85 opacity-80 group-hover:scale-105 group-hover:opacity-100'
              }`}
            >
              <ellipse
                cx="60"
                cy="39"
                rx={ignited ? '24' : '15'}
                ry={ignited ? '28' : '17'}
                fill="url(#gateFlameHalo)"
                className={reducedMotion ? '' : 'animate-pulse'}
              />
              <path
                d="M60 17 C66 31, 72 40, 68 51 C65.5 57, 54.5 57, 52 51 C48 40, 54 31, 60 17 Z"
                fill="#EE8E1A"
              />
              <path
                d="M60 28 C63.5 36, 66 43, 64 50 C62.5 53.5, 57.5 53.5, 56 50 C54 43, 56.5 36, 60 28 Z"
                fill="#FFF4C2"
              />
            </g>

            <path
              d="M60 54 L60 66"
              stroke="#5C3515"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M22 68 Q60 62 98 68 Q94 92 60 95 Q26 92 22 68 Z"
              fill="url(#gateDiyaGold)"
              stroke="#962426"
              strokeWidth="1.2"
            />
            <path
              d="M26 70 Q60 76 94 70"
              fill="none"
              stroke="#6E1719"
              strokeWidth="1.1"
              strokeOpacity="0.45"
            />
            <path
              d="M42 92 Q60 99 78 92 L72 100 Q60 103 48 100 Z"
              fill="#962426"
              fillOpacity="0.82"
            />
          </svg>
        </button>

        <div className="relative z-10 mt-4 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] text-vermilion uppercase">
          <Flame className="h-3.5 w-3.5 text-zari" />
          <span>{ignited ? 'Ascending Into Celebration…' : 'Tap Diya to Begin Ascent'}</span>
        </div>
        <p className="relative z-10 mt-1 text-[10px] text-ink-muted">
          Temple bell chimes &amp; haptics unlock on tap
        </p>

        {/* Bottom Woven Zari Strip */}
        <div
          aria-hidden="true"
          className="zari-silk-strip absolute inset-x-0 bottom-0 h-2"
        />
      </div>
    </div>
  )
}
