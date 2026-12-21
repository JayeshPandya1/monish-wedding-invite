import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Volume2, VolumeX } from 'lucide-react'
import {
  AerialClimaxSection,
  AltitudeRailHud,
  AtmosphericSkyCanvas,
  HorizonGateOverlay,
  PatrikaMonolithStage,
} from '@/components/cinematic'
import { getPersonalizedGuestName } from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import {
  getAudioMuted,
  setAudioMuted,
  triggerHaptic,
  unlockAudio,
} from '@/utils/audio'

gsap.registerPlugin(ScrollTrigger)

const SECTION_IDS = [
  'ascent-start',
  'ceremony-carnival',
  'ceremony-mayra',
  'ceremony-sangeet',
  'ceremony-baraat',
  'ceremony-reception',
]

export function App() {
  const reducedMotion = usePrefersReducedMotion()
  const guestName = useMemo(() => getPersonalizedGuestName(), [])
  const [ascended, setAscended] = useState(false)
  const [muted, setMuted] = useState(() => getAudioMuted())
  const [activeSection, setActiveSection] = useState('ascent-start')

  // Continuous normalized scroll progress (0.0 -> 1.0) consumed by the 60fps sky canvas
  const skyProgressRef = useRef(0)

  // Lock page scrolling while the Horizon Opening Gate is active
  useEffect(() => {
    document.body.style.overflow = ascended ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [ascended])

  // Sync scroll progress to AtmosphericSkyCanvas + active Altitude HUD
  useEffect(() => {
    if (!ascended) {
      skyProgressRef.current = 0
      return
    }

    const updateProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      skyProgressRef.current = Math.max(
        0,
        Math.min(1, window.scrollY / maxScroll),
      )

      // Determine current active altitude waypoint
      let current = SECTION_IDS[0]
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= window.innerHeight * 0.48) {
            current = id
          }
        }
      }
      setActiveSection(current)
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })

    if (reducedMotion) {
      return () => {
        window.removeEventListener('scroll', updateProgress)
        window.removeEventListener('resize', updateProgress)
      }
    }

    const lenis = new Lenis({
      duration: 1.18,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.25,
    })

    lenis.on('scroll', () => {
      ScrollTrigger.update()
      updateProgress()
    })

    const rafCb = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(rafCb)
    gsap.ticker.lagSmoothing(0)

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh()
      updateProgress()
    }, 140)

    return () => {
      window.clearTimeout(refreshTimer)
      gsap.ticker.remove(rafCb)
      lenis.destroy()
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [ascended, reducedMotion])

  const handleToggleMute = async () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    setAudioMuted(nextMuted)
    triggerHaptic(8)
    if (!nextMuted) {
      await unlockAudio()
    }
  }

  const handleReplayAscent = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    skyProgressRef.current = 0
    setActiveSection('ascent-start')
    setAscended(false)
  }

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-background text-foreground">
      {/* Continuous 60fps Atmospheric Sky, Volumetric Clouds, Stepwell Ribs & Aerial Horizon */}
      <AtmosphericSkyCanvas progressRef={skyProgressRef} />

      {/* Minimal Floating Audio Toggle + Desktop Altitude Rail */}
      {ascended ? (
        <>
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="fixed right-3.5 top-3.5 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-zari/55 bg-silk-paper/90 text-vermilion shadow-[0_8px_24px_rgba(43,20,16,0.18)] backdrop-blur-md transition-colors hover:border-vermilion"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-ink-muted" />
            ) : (
              <Volume2 className="h-4 w-4 text-vermilion" />
            )}
          </button>

          <AltitudeRailHud activeId={activeSection} />
        </>
      ) : null}

      {/* Act 0: Horizon Opening Gate (Brass Diya -> 3D Perspective Tilt Launch) */}
      {!ascended ? (
        <HorizonGateOverlay
          guestName={guestName}
          onAscend={() => setAscended(true)}
        />
      ) : null}

      {/* Main Continuous 3D Atmospheric Ascent */}
      <main
        className={`relative z-10 transition-opacity duration-700 ${
          ascended ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!ascended}
      >
        {/* Acts 0.5 → 4: Towering Ivory Kanjeevaram Monolith Climb */}
        <PatrikaMonolithStage guestName={guestName} isReady={ascended} />

        {/* Act 5: Bird's-Eye Aerial Climax (22 Feb Reception) + VIP Pass & WhatsApp RSVP */}
        <AerialClimaxSection
          guestName={guestName}
          onReplayAscent={handleReplayAscent}
        />
      </main>
    </div>
  )
}

export default App
