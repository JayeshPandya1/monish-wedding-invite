import { useEffect, useMemo, useRef, useState } from 'react'
import { AudioLines, VolumeX } from 'lucide-react'
import {
  FestivitiesCarousel,
  FloatingPetalsBackdrop,
  GlitterCurtainOpening,
  HostInviteSender,
  OurStoryArchCarousel,
  PullToRevealScroll,
  RsvpAndPassSection,
  VenueMapSection,
} from '@/components/hybrid'
import {
  getCustomGuestName,
  getPersonalizedGuestName,
  isHostShareMode,
} from '@/data/weddingConfig'
import {
  getAudioMuted,
  setAudioMuted,
  triggerHaptic,
  unlockAudio,
} from '@/utils/audio'

/**
 * Monish & Nandini — Hybrid Wedding Invitation
 * --------------------------------------------
 * - Dedicated Host Link (`?host=mn2027`): opens the Host Invite Sender directly.
 * - Guest Flow:
 *   1. Sealed Blush-Ivory & Wine-Crimson Envelope with Antique Gold Wax Seal
 *   2. Flowery & Sparkly Personalized Welcome Page
 *   3. Crimson Velvet Curtain Reveal → Dancing Couple Spotlight (Monish & Nandini)
 *   4. Pull to Reveal Scroll → 3D Festivities Deck → Our Story → Venue Map → RSVP & VIP Pass
 */
export function App() {
  const hostMode = useMemo(() => isHostShareMode(), [])
  const customGuestName = useMemo(() => getCustomGuestName(), [])
  const guestName = useMemo(() => getPersonalizedGuestName(), [])
  const [muted, setMuted] = useState(() => getAudioMuted())
  const [replayKey, setReplayKey] = useState(0)
  const [openingRevealed, setOpeningRevealed] = useState(false)
  const [scrolledPastHero, setScrolledPastHero] = useState(false)
  const saveTheDateRef = useRef<HTMLDivElement>(null)

  // Keep page locked on the envelope & welcome stages until curtains part
  useEffect(() => {
    if (hostMode) return
    document.body.style.overflow = openingRevealed ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [hostMode, openingRevealed])

  useEffect(() => {
    if (hostMode) return
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > window.innerHeight * 0.55)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [hostMode])

  // Dedicated Host Invite Sender view (`?host=mn2027`)
  if (hostMode) {
    return <HostInviteSender />
  }

  const handleScrollToInvite = () => {
    triggerHaptic(8)
    saveTheDateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleReplayOpening = () => {
    triggerHaptic(10)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    window.setTimeout(() => {
      setOpeningRevealed(false)
      setReplayKey((k) => k + 1)
    }, 350)
  }

  const handleToggleMute = async () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    setAudioMuted(nextMuted)
    triggerHaptic(8)
    if (!nextMuted) {
      await unlockAudio()
    }
  }

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-[#FCF5F2] text-[#2B1410]">
      {/* ACT 1: Sealed Envelope → Flowery Sparkly Welcome → Velvet Curtains → Dancing Couple */}
      <GlitterCurtainOpening
        key={replayKey}
        customGuestName={customGuestName}
        onRevealComplete={() => setOpeningRevealed(true)}
        onScrollToInvite={handleScrollToInvite}
      />

      {/* SEAMLESS BRIDGE: Draped Crimson Satin Folds → Warm Blush-Ivory Silk */}
      <div
        ref={saveTheDateRef}
        aria-hidden="true"
        className="crimson-satin-fold relative -mt-1 h-28 w-full sm:h-36"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-14 w-full sm:h-20"
        >
          <path
            d="M0,48 C280,108 540,12 820,66 C1080,114 1280,44 1440,68 L1440,120 L0,120 Z"
            fill="#F9ECEA"
          />
        </svg>
      </div>

      {/* ACT 2: Blush-Ivory Editorial Invitation Flow (Unchanged) */}
      <main className="blush-ivory-canvas relative w-full overflow-x-clip">
        {/* Ambient drifting rose & marigold petals once past the curtain hero */}
        {scrolledPastHero ? <FloatingPetalsBackdrop /> : null}

        {/* Subtle decorative scalloped corner garlands */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_0%_0%,rgba(232,162,178,0.42),transparent_48%),radial-gradient(ellipse_at_100%_0%,rgba(232,162,178,0.42),transparent_48%)]"
        />

        {/* Section 1: Save the Date — Interactive "Pull to Reveal" Scroll */}
        <PullToRevealScroll />

        <div className="mx-auto h-px w-36 bg-gradient-to-r from-transparent via-[#D8B6BA] to-transparent" />

        {/* Section 2: Wedding Festivities — 3D Fanned Swipeable Card Carousel */}
        <FestivitiesCarousel />

        <div className="mx-auto h-px w-36 bg-gradient-to-r from-transparent via-[#D8B6BA] to-transparent" />

        {/* Section 3: Our Story — Arched Portrait Frame Carousel */}
        <OurStoryArchCarousel />

        <div className="mx-auto h-px w-36 bg-gradient-to-r from-transparent via-[#D8B6BA] to-transparent" />

        {/* Section 4: Location — Illustrated Map Card + Directions & Copy Address */}
        <VenueMapSection />

        <div className="mx-auto h-px w-36 bg-gradient-to-r from-transparent via-[#D8B6BA] to-transparent" />

        {/* Section 5: Kindly Respond — RSVP & Digital VIP Pass */}
        <RsvpAndPassSection
          guestName={guestName}
          onReplayOpening={handleReplayOpening}
        />
      </main>

      {/* Floating Bottom-Right Audio Button */}
      <button
        type="button"
        onClick={handleToggleMute}
        aria-label={muted ? 'Unmute chimes and audio' : 'Mute chimes and audio'}
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#E6CFD4] bg-white/92 text-[#7D1935] shadow-[0_10px_28px_-6px_rgba(76,11,29,0.28)] backdrop-blur-md transition-transform hover:scale-105"
      >
        {muted ? (
          <VolumeX className="h-4.5 w-4.5 text-[#9A7078]" />
        ) : (
          <AudioLines className="h-4.5 w-4.5 text-[#7D1935]" />
        )}
      </button>
    </div>
  )
}

export default App
