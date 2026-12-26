import { useRef, useState } from 'react'
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Flower2,
  MapPin,
  Music2,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import { weddingConfig, type CeremonyEvent } from '@/data/weddingConfig'
import { triggerHaptic } from '@/utils/audio'
import { buildGoogleCalendarUrl, downloadWeddingIcs } from '@/utils/calendar'

interface CardVisualTheme {
  image: string
  tintGradient: string
  eyebrowColor: string
  accentHex: string
  icon: typeof Sun
  displayName: string
  themePill?: string
  swatchSplit: [string, string]
}

const CARD_THEMES: Record<CeremonyEvent['id'], CardVisualTheme> = {
  'ganesh-sthapana': {
    image: './ceremony-ganesh.jpg',
    tintGradient: 'linear-gradient(180deg, #E8A838 0%, #FBE5B0 65%, #FFFDFB 100%)',
    eyebrowColor: '#9C6314',
    accentHex: '#C98218',
    icon: Sparkles,
    displayName: 'Ganesh Sthapana',
    swatchSplit: ['#EAB308', '#962426'],
  },
  carnival: {
    image: './ceremony-carnival.jpg',
    tintGradient: 'linear-gradient(180deg, #D6336C 0%, #FAD1A0 66%, #FFFDFB 100%)',
    eyebrowColor: '#B52B5C',
    accentHex: '#D6336C',
    icon: Sun,
    displayName: 'Carnival',
    themePill: 'Punjabi Theme',
    swatchSplit: ['#D6336C', '#E69F24'],
  },
  mayra: {
    image: './ceremony-mayra.jpg',
    tintGradient: 'linear-gradient(180deg, #C85662 0%, #F2CBD0 68%, #FFFDFB 100%)',
    eyebrowColor: '#962426',
    accentHex: '#962426',
    icon: Flower2,
    displayName: 'Mayra',
    swatchSplit: ['#962426', '#E3B85A'],
  },
  sangeet: {
    image: './ceremony-sangeet.jpg',
    tintGradient: 'linear-gradient(180deg, #155D63 0%, #4E8B90 55%, #FFFDFB 100%)',
    eyebrowColor: '#155D63',
    accentHex: '#155D63',
    icon: Music2,
    displayName: 'Sangeet',
    swatchSplit: ['#155D63', '#E3B85A'],
  },
  baraat: {
    image: './ceremony-baraat.jpg',
    tintGradient: 'linear-gradient(180deg, #6E1719 0%, #B85A60 56%, #FFFDFB 100%)',
    eyebrowColor: '#7D1935',
    accentHex: '#7D1935',
    icon: Flame,
    displayName: 'Baraat Prasthan',
    swatchSplit: ['#962426', '#E3B85A'],
  },
  reception: {
    image: './ceremony-reception.jpg',
    tintGradient: 'linear-gradient(180deg, #0D3F44 0%, #3E6C73 56%, #FFFDFB 100%)',
    eyebrowColor: '#1B4B52',
    accentHex: '#0D3F44',
    icon: Crown,
    displayName: 'Reception',
    swatchSplit: ['#0D3F44', '#E3B85A'],
  },
}

/**
 * ACT 2 · SECTION 2 — 3D Fanned Swipeable "Wedding Festivities" Card Deck
 * Showcasing all 6 ceremonies across Rifle Club, Ahmedabad (18 Feb) & KTS Garden, Udaipur (20 Feb).
 */
export function FestivitiesCarousel() {
  const ceremonies = weddingConfig.ceremonies
  const [activeIndex, setActiveIndex] = useState(0)
  const [detailEvent, setDetailEvent] = useState<CeremonyEvent | null>(null)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const pointerStartXRef = useRef<number | null>(null)
  const pointerDeltaRef = useRef(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(ceremonies.length - 1, nextIdx))
    if (clamped !== activeIndex) {
      triggerHaptic(8)
      setActiveIndex(clamped)
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = e.clientX
    pointerDeltaRef.current = 0
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return
    const delta = e.clientX - pointerStartXRef.current
    pointerDeltaRef.current = delta
    setDragOffset(delta)
  }

  const handlePointerUp = () => {
    if (pointerStartXRef.current === null) return
    const delta = pointerDeltaRef.current
    pointerStartXRef.current = null
    pointerDeltaRef.current = 0
    setIsDragging(false)
    setDragOffset(0)

    if (delta < -46 && activeIndex < ceremonies.length - 1) {
      goTo(activeIndex + 1)
    } else if (delta > 46 && activeIndex > 0) {
      goTo(activeIndex - 1)
    }
  }

  return (
    <section
      id="festivities"
      className="relative z-10 flex w-full flex-col items-center overflow-hidden px-4 pb-16 pt-8 sm:pb-20"
    >
      <p className="text-[11px] font-semibold tracking-[0.26em] text-[#9E5E6E] uppercase">
        Swipe Through the Celebrations
      </p>
      <h2 className="mt-2 text-center font-serif text-[36px] leading-tight font-medium text-[#7D1935] sm:text-[42px]">
        Wedding Festivities
      </h2>

      {/* Quick Day Filter Jump Pills */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => goTo(0)}
          className={`cursor-pointer rounded-full border px-3.5 py-1 text-[10.5px] font-semibold tracking-[0.14em] uppercase transition ${
            activeIndex <= 3
              ? 'border-[#7D1935] bg-[#7D1935] text-white shadow-xs'
              : 'border-[#DEC3C8] bg-white/80 text-[#7D4B55] hover:border-[#7D1935]'
          }`}
        >
          18 Feb · Ahmedabad
        </button>
        <button
          type="button"
          onClick={() => goTo(4)}
          className={`cursor-pointer rounded-full border px-3.5 py-1 text-[10.5px] font-semibold tracking-[0.14em] uppercase transition ${
            activeIndex >= 4
              ? 'border-[#7D1935] bg-[#7D1935] text-white shadow-xs'
              : 'border-[#DEC3C8] bg-white/80 text-[#7D4B55] hover:border-[#7D1935]'
          }`}
        >
          20 Feb · Udaipur
        </button>
      </div>

      {/* 3D Fanned Card Stage */}
      <div
        className="relative mt-6 flex h-[446px] w-full max-w-[920px] items-center justify-center touch-pan-y select-none sm:h-[468px]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous function"
          className="absolute left-2 z-40 hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DEC3C8] bg-white/85 text-[#7D1935] shadow-md backdrop-blur-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-30 sm:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === ceremonies.length - 1}
          aria-label="Next function"
          className="absolute right-2 z-40 hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DEC3C8] bg-white/85 text-[#7D1935] shadow-md backdrop-blur-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-30 sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {ceremonies.map((event, idx) => {
          const offset = idx - activeIndex
          const absOffset = Math.abs(offset)
          const isCenter = offset === 0
          const visual = CARD_THEMES[event.id]
          const IconComponent = visual.icon
          const dragShift = isDragging ? dragOffset * 0.45 : 0
          const translateX = offset * 195 + dragShift
          const scale = isCenter ? 1 : Math.max(0.76, 0.86 - (absOffset - 1) * 0.08)
          const rotateDeg = offset * 3.8
          const opacity = absOffset > 2 ? 0 : isCenter ? 1 : absOffset === 1 ? 0.68 : 0.34
          const blurPx = isCenter ? 0 : absOffset === 1 ? 1.5 : 3

          return (
            <article
              key={event.id}
              onClick={() => {
                if (Math.abs(dragOffset) > 10) return
                if (isCenter) {
                  setDetailEvent(event)
                } else {
                  goTo(idx)
                }
              }}
              style={{
                transform: `translate3d(${translateX}px, ${absOffset * 14}px, 0) scale(${scale}) rotate(${rotateDeg}deg)`,
                opacity,
                filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                zIndex: 30 - absOffset * 5,
                transition: isDragging
                  ? 'none'
                  : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease, filter 0.45s ease',
              }}
              className="absolute flex h-[416px] w-[284px] cursor-pointer flex-col overflow-hidden rounded-[26px] border border-[#EAD5D7] bg-[#FFFDFB] shadow-[0_24px_56px_-18px_rgba(76,11,29,0.24)] sm:h-[436px] sm:w-[302px]"
            >
              {/* Top Rounded Artwork Window */}
              <div
                className="relative h-[204px] w-full overflow-hidden sm:h-[218px]"
                style={{ background: visual.tintGradient }}
              >
                {!failedImages[event.id] ? (
                  <img
                    src={visual.image}
                    alt={`${event.name} illustration`}
                    draggable={false}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [event.id]: true }))
                    }
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Sparkles className="h-12 w-12 text-white/75" />
                  </div>
                )}

                {visual.themePill ? (
                  <span className="absolute right-3 top-3 rounded-full border border-white/60 bg-white/88 px-2.5 py-0.5 text-[9.5px] font-bold tracking-[0.14em] text-[#9E2450] uppercase shadow-xs backdrop-blur-xs">
                    {visual.themePill}
                  </span>
                ) : null}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FFFDFB] via-[#FFFDFB]/82 to-transparent"
                />
              </div>

              {/* Overlapping Circular Medallion Badge */}
              <div className="relative z-10 -mt-9 flex justify-center">
                <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full border border-[#F0DFE1] bg-white shadow-[0_8px_22px_-6px_rgba(76,11,29,0.18)]">
                  <IconComponent
                    className="h-6 w-6"
                    style={{ color: visual.accentHex }}
                    strokeWidth={1.7}
                  />
                </div>
              </div>

              {/* Card Typography Body */}
              <div className="flex flex-1 flex-col items-center px-5 pb-5 pt-2.5 text-center">
                <p
                  className="text-[10px] font-semibold tracking-[0.19em] uppercase"
                  style={{ color: visual.eyebrowColor }}
                >
                  {event.shortDay} · {event.timeLabel}
                </p>

                <h3 className="mt-1 font-serif text-[29px] leading-[1.06] font-medium text-[#7D1935]">
                  {visual.displayName}
                </h3>

                <p className="mt-1 line-clamp-1 text-[11.5px] font-medium text-[#7D5E64]">
                  {event.venueName}
                </p>

                {/* Signature Inset Dress Code Box */}
                <div className="mt-auto flex w-full items-center gap-3 rounded-[16px] border border-[#EDE0E2] bg-[#FAF4F3] p-2.5 text-left">
                  <span
                    aria-hidden="true"
                    className="h-10 w-10 shrink-0 rounded-[10px] border border-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                    style={{
                      background: `linear-gradient(135deg, ${visual.swatchSplit[0]} 50%, ${visual.swatchSplit[1]} 50%)`,
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-bold tracking-[0.18em] text-[#9A7078] uppercase">
                      Dress Code
                    </p>
                    <p className="truncate text-[12px] font-semibold text-[#3C1B24]">
                      {event.dressCodeTitle}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Pagination Dots */}
      <div className="mt-2 flex items-center justify-center gap-2">
        {ceremonies.map((event, idx) => {
          const active = idx === activeIndex
          return (
            <button
              key={event.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`View ${event.name}`}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                active ? 'w-6 bg-[#7D1935]' : 'w-1.5 bg-[#D9BDC2] hover:bg-[#B88992]'
              }`}
            />
          )
        })}
      </div>

      <p className="mt-3 text-[10px] font-semibold tracking-[0.22em] text-[#9A7078] uppercase">
        &lsaquo; &rsaquo; Swipe to see all 6 functions · Tap card for details
      </p>

      {/* Detail Bottom Sheet / Modal */}
      {detailEvent ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${detailEvent.name} details`}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-xs sm:items-center"
          onClick={() => setDetailEvent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[400px] overflow-hidden rounded-[26px] border border-[#E7CFD3] bg-[#FFFDFB] shadow-2xl"
          >
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={CARD_THEMES[detailEvent.id].image}
                alt={detailEvent.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#FFFDFB] via-transparent to-black/20" />
              <button
                type="button"
                onClick={() => setDetailEvent(null)}
                aria-label="Close ceremony details"
                className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#5E2233] shadow backdrop-blur-sm hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 pb-6 pt-2 text-center">
              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#9A6070] uppercase">
                {detailEvent.dateLabel} · {detailEvent.timeLabel}
              </p>
              <h3 className="mt-1 font-serif text-[32px] leading-tight text-[#7D1935]">
                {CARD_THEMES[detailEvent.id].displayName}
                {CARD_THEMES[detailEvent.id].themePill
                  ? ` (${CARD_THEMES[detailEvent.id].themePill})`
                  : ''}
              </h3>
              <p className="mt-1 flex items-center justify-center gap-1 text-xs font-medium text-[#6B4A52]">
                <MapPin className="h-3.5 w-3.5 text-[#962426]" />
                {detailEvent.venueName}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-[#5F4148]">
                {detailEvent.description}
              </p>

              <div className="mt-4 rounded-2xl border border-[#EFE0E2] bg-[#FAF4F3] p-3.5">
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#9A7078] uppercase">
                  Dress Palette · {detailEvent.dressCodeTitle}
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-4">
                  {detailEvent.dressCodeSwatches.map((swatch) => (
                    <div key={swatch.label} className="flex flex-col items-center gap-1">
                      <span
                        className="h-7 w-7 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="text-[10px] font-medium text-[#5E3A42]">
                        {swatch.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadWeddingIcs({
                      title: `${weddingConfig.couple.groom} & ${weddingConfig.couple.bride} — ${detailEvent.name}`,
                      description: detailEvent.description,
                      location: `${detailEvent.venueName}, ${detailEvent.venueAddress}`,
                      startIso: detailEvent.startIso,
                      endIso: detailEvent.endIso,
                    })
                  }
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#7D1935] px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition hover:bg-[#5E1127]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Save .ics
                </button>
                <a
                  href={buildGoogleCalendarUrl({
                    title: `${weddingConfig.couple.groom} & ${weddingConfig.couple.bride} — ${detailEvent.name}`,
                    description: detailEvent.description,
                    location: `${detailEvent.venueName}, ${detailEvent.venueAddress}`,
                    startIso: detailEvent.startIso,
                    endIso: detailEvent.endIso,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center rounded-full border border-[#CFAAB2] bg-white px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#7D1935] uppercase transition hover:border-[#7D1935]"
                >
                  Google Cal
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
