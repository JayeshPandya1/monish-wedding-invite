import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, Check, ExternalLink } from 'lucide-react'
import confetti from 'canvas-confetti'
import { weddingConfig } from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import { playRevealChord, triggerHaptic, unlockAudio } from '@/utils/audio'
import {
  buildGoogleCalendarUrl,
  downloadWeddingIcs,
  getMainWeddingCalendarEvent,
} from '@/utils/calendar'

interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function computeCountdown(targetIso: string): CountdownParts {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now())
  const totalSeconds = Math.floor(diff / 1000)
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

/**
 * ACT 2 · SECTION 1 — Inspired by Video 2 ("SAVE THE DATE · Pull to Reveal"):
 * Interactive sculpted gold scroll with a hanging crimson silk tassel.
 * Drag the tassel downward (or tap) to unroll the ivory parchment, fire a rose-gold
 * petal burst, and reveal the live countdown + Add to Calendar action.
 */
export function PullToRevealScroll() {
  const reducedMotion = usePrefersReducedMotion()
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const dragStartYRef = useRef<number | null>(null)
  const [pullProgress, setPullProgress] = useState(0) // 0 = rolled, 1 = fully unfurled
  const [isDragging, setIsDragging] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(weddingConfig.mainDate.startIso),
  )

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(weddingConfig.mainDate.startIso))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const triggerReveal = async () => {
    if (revealed) return
    setRevealed(true)
    setPullProgress(1)
    setIsDragging(false)
    dragStartYRef.current = null

    await unlockAudio()
    triggerHaptic([14, 20, 14])
    playRevealChord()

    if (!reducedMotion && scrollAreaRef.current) {
      const rect = scrollAreaRef.current.getBoundingClientRect()
      const originX = (rect.left + rect.width / 2) / window.innerWidth
      const originY = Math.min(
        0.75,
        Math.max(0.25, (rect.top + rect.height * 0.55) / window.innerHeight),
      )

      confetti({
        particleCount: 44,
        spread: 76,
        startVelocity: 24,
        gravity: 0.62,
        ticks: 130,
        scalar: 0.85,
        origin: { x: originX, y: originY },
        colors: ['#7D1935', '#E8B8C5', '#E3B85A', '#F9DFC2', '#C95A76'],
        disableForReducedMotion: true,
      })
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (revealed) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartYRef.current = e.clientY
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (revealed || dragStartYRef.current === null) return
    const delta = Math.max(0, e.clientY - dragStartYRef.current)
    const next = Math.min(1, delta / 145)
    setPullProgress(next)
    if (next >= 0.62) {
      void triggerReveal()
    }
  }

  const handlePointerUp = () => {
    if (revealed) return
    setIsDragging(false)
    const current = pullProgress
    dragStartYRef.current = null
    if (current < 0.14 || current >= 0.5) {
      // Friendly tap-to-reveal OR commit when pulled past halfway
      void triggerReveal()
    } else {
      setPullProgress(0)
    }
  }

  // Height of unrolled parchment sheet (in px)
  const effectiveProgress = revealed ? 1 : pullProgress
  const sheetHeight = Math.round(78 + effectiveProgress * 224)

  const handleDownloadIcs = () => {
    downloadWeddingIcs(getMainWeddingCalendarEvent())
    setDownloaded(true)
    setCalendarMenuOpen(false)
    window.setTimeout(() => setDownloaded(false), 2600)
  }

  return (
    <section
      id="save-the-date"
      className="relative z-10 flex w-full flex-col items-center px-5 pb-16 pt-16 sm:pb-20 sm:pt-20"
    >
      {/* Eyebrow & Editorial Title */}
      <p className="text-[11px] font-semibold tracking-[0.28em] text-[#9E5E6E] uppercase">
        Save the Date
      </p>
      <h2 className="mt-2 font-serif text-[36px] leading-tight font-medium text-[#7D1935] sm:text-[42px]">
        {revealed ? 'See You Soon' : 'Pull to Reveal'}
      </h2>
      {!revealed ? (
        <p className="mt-1.5 text-xs tracking-[0.06em] text-[#8E6A6C]">
          Pull the crimson tassel down — or tap to unfurl
        </p>
      ) : null}

      {/* Interactive Golden Scroll */}
      <div
        ref={scrollAreaRef}
        className="relative mt-9 flex w-full max-w-[318px] flex-col items-center select-none"
      >
        {/* Top Sculpted Gold Scroll Rod */}
        <div className="relative z-20 flex w-full items-center">
          <span className="gold-scroll-knob -mr-1.5 h-8 w-8 shrink-0 rounded-full" />
          <div className="gold-scroll-rod h-[22px] flex-1 rounded-full" />
          <span className="gold-scroll-knob -ml-1.5 h-8 w-8 shrink-0 rounded-full" />
        </div>

        {/* Unfurling Ivory Parchment Sheet */}
        <div
          className="relative z-10 -my-1 flex w-[84%] flex-col items-center justify-center overflow-hidden border-x border-[#D4B07A]/60 bg-[linear-gradient(180deg,#F7EFEA_0%,#FFFDFB_18%,#FFFDFB_82%,#F4E9E3_100%)] text-center shadow-[0_18px_40px_-14px_rgba(92,38,48,0.22)]"
          style={{
            height: `${sheetHeight}px`,
            transition: isDragging
              ? 'none'
              : 'height 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Inner hairline gold border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 inset-y-2 border-x border-[#C89742]/45"
          />

          {/* Subtle corner floral blush accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-4 -top-4 h-14 w-14 rounded-full bg-[radial-gradient(circle,rgba(232,164,180,0.45),transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 -right-4 h-16 w-16 rounded-full bg-[radial-gradient(circle,rgba(232,164,180,0.5),transparent_72%)]"
          />

          {/* Unrolled Content */}
          <div
            className="flex flex-col items-center px-5 py-4"
            style={{
              opacity: Math.min(1, Math.max(0, (effectiveProgress - 0.25) / 0.5)),
              transform: `translateY(${(1 - effectiveProgress) * -14}px)`,
              transition: isDragging
                ? 'none'
                : 'opacity 0.45s ease, transform 0.55s cubic-bezier(0.22,1,0.36,1)',
            }}
          >
            {/* Delicate Lotus / Ganesh Minimal Crest */}
            <svg
              viewBox="0 0 48 36"
              className="mb-2 h-7 w-9 text-[#A87528]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M24 5 C28 11 29 17 24 23 C19 17 20 11 24 5 Z" />
              <path d="M24 23 C18 22 13 17 11 11 C17 12 22 16 24 23 Z" />
              <path d="M24 23 C30 22 35 17 37 11 C31 12 26 16 24 23 Z" />
              <path d="M12 27 Q24 31 36 27" strokeOpacity="0.65" />
            </svg>

            <p className="text-[11px] font-semibold tracking-[0.26em] text-[#9A6070] uppercase">
              {weddingConfig.mainDate.dayOfWeek}
            </p>
            <p className="mt-1 font-serif text-[72px] leading-[0.88] font-semibold text-[#7D1935]">
              {weddingConfig.mainDate.dateDisplay}
            </p>
            <p className="mt-1.5 font-serif text-[26px] italic leading-none text-[#7D1935]">
              February
            </p>
            <p className="mt-1.5 text-[13px] font-medium tracking-[0.22em] text-[#8E6A6C]">
              2027
            </p>

            <div className="my-3 h-px w-20 bg-[#D7B377]/70" />

            <p className="text-[11px] leading-relaxed font-medium text-[#7A5058]">
              Baraat Prasthan · 2:00 PM · {weddingConfig.mainDate.venueName}
            </p>
          </div>
        </div>

        {/* Bottom Sculpted Gold Scroll Rod + Interactive Crimson Silk Tassel */}
        <div className="relative z-20 flex w-full flex-col items-center">
          <div className="flex w-full items-center">
            <span className="gold-scroll-knob -mr-1.5 h-8 w-8 shrink-0 rounded-full" />
            <div className="gold-scroll-rod h-[22px] flex-1 rounded-full" />
            <span className="gold-scroll-knob -ml-1.5 h-8 w-8 shrink-0 rounded-full" />
          </div>

          <button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label={
              revealed
                ? 'Scroll revealed'
                : 'Pull or tap the crimson tassel to reveal the wedding date'
            }
            className={`group flex flex-col items-center touch-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D1935] ${
              revealed ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
            }`}
          >
            {/* Hanging Tassel String + Bead + Silk Threads */}
            <div
              className={`flex flex-col items-center ${
                revealed || isDragging ? '' : 'animate-gentle-sway'
              }`}
            >
              <div className="h-9 w-[2px] bg-[#7D1935]/80" />
              <div className="h-3.5 w-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#D94865,#7D1935)] shadow-sm" />
              <div className="h-1.5 w-4 rounded-sm bg-gradient-to-r from-[#875E18] via-[#F2D384] to-[#875E18]" />
              <div className="-mt-0.5 flex items-start gap-[2px]">
                <span className="h-8 w-[2px] -rotate-12 rounded-b-full bg-[#7D1935]" />
                <span className="h-9 w-[2px] -rotate-6 rounded-b-full bg-[#9D2445]" />
                <span className="h-10 w-[2.5px] rounded-b-full bg-[#7D1935]" />
                <span className="h-9 w-[2px] rotate-6 rounded-b-full bg-[#9D2445]" />
                <span className="h-8 w-[2px] rotate-12 rounded-b-full bg-[#7D1935]" />
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Post-Reveal Date Pill, Live Countdown & Add to Calendar */}
      <div
        className={`mt-6 flex w-full max-w-[380px] flex-col items-center transition-all duration-700 ${
          revealed
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-55'
        }`}
      >
        <div className="rounded-full border border-[#DFC4C8] bg-white/80 px-5 py-2 text-[12px] font-medium text-[#7D4B55] shadow-sm backdrop-blur-sm">
          {revealed
            ? `See you on ${weddingConfig.mainDate.dayOfWeek}, 20 February 2027`
            : '18 & 20 February 2027 · Ahmedabad & Udaipur'}
        </div>

        {/* Live Countdown Row */}
        <div className="mt-6 flex items-baseline justify-center gap-3 sm:gap-4">
          {[
            { value: String(countdown.days), label: 'DAYS' },
            { value: String(countdown.hours).padStart(2, '0'), label: 'HRS' },
            { value: String(countdown.minutes).padStart(2, '0'), label: 'MIN' },
            { value: String(countdown.seconds).padStart(2, '0'), label: 'SEC' },
          ].map((item, idx) => (
            <div key={item.label} className="flex items-baseline gap-2.5 sm:gap-3.5">
              {idx > 0 ? (
                <span className="text-[11px] text-[#C49EA6]">•</span>
              ) : null}
              <div className="flex items-baseline gap-1">
                <span className="font-serif text-[26px] font-semibold tabular-nums text-[#7D1935] sm:text-[30px]">
                  {item.value}
                </span>
                <span className="text-[9px] font-semibold tracking-[0.14em] text-[#9E707A]">
                  {item.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Add to Calendar Button + Quick Popover */}
        <div className="relative mt-6">
          <button
            type="button"
            onClick={() => setCalendarMenuOpen((prev) => !prev)}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-[#C9A0AA] bg-white/85 px-6 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#7D1935] uppercase shadow-[0_6px_20px_-8px_rgba(125,25,53,0.22)] transition-all hover:border-[#7D1935] hover:bg-white"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Saved to Calendar</span>
              </>
            ) : (
              <>
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Add to Calendar</span>
              </>
            )}
          </button>

          {calendarMenuOpen ? (
            <div className="absolute left-1/2 top-full z-30 mt-2.5 flex w-56 -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-[#E6CFD4] bg-white shadow-[0_18px_40px_-10px_rgba(76,11,29,0.2)]">
              <a
                href={buildGoogleCalendarUrl(getMainWeddingCalendarEvent())}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setCalendarMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3 text-left text-xs font-semibold text-[#5E2233] transition-colors hover:bg-[#FCF3F5]"
              >
                <span>Google Calendar</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9A6070]" />
              </a>
              <div className="h-px bg-[#F2E2E5]" />
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="flex cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-semibold text-[#5E2233] transition-colors hover:bg-[#FCF3F5]"
              >
                <span>Apple / Outlook (.ics)</span>
                <CalendarPlus className="h-3.5 w-3.5 text-[#9A6070]" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
