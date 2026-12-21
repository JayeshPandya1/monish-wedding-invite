import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import {
  CalendarPlus,
  ChevronDown,
  Clock,
  Download,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { weddingConfig, type CeremonyEvent } from '@/data/weddingConfig'
import { FrostedPetalScratchCanvas } from '@/components/interactive'
import { CarnivalSceneCard } from './CarnivalSceneCard'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import { triggerHaptic } from '@/utils/audio'
import { buildGoogleCalendarUrl, downloadWeddingIcs } from '@/utils/calendar'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText)

interface PatrikaMonolithStageProps {
  guestName: string
  isReady: boolean
}

function computeDaysUntil(isoString: string): number {
  const target = new Date(isoString).getTime()
  const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}

/**
 * Acts 0.5 through 4 — The Continuous Towering Kanjeevaram Ivory Patrika Monolith
 * Modeled directly on the continuous 3D camera-flight sheet from the Claude Design presentation:
 * - One unbroken architectural sandstone-ivory vertical slab anchored in open atmospheric sky.
 * - A single bold vermilion kumkum thread (`#962426`) draws continuously upward/downward via GSAP DrawSVGPlugin.
 * - Subtle perspective tilt-in at launch, Rajasthani jharokha silhouette parallax, and minimalist
 *   hairline altitude markers for Carnival (18 Feb 10 AM), Mayra (18 Feb 4 PM), Sangeet (18 Feb 7 PM),
 *   and Baraat (20 Feb 2 PM) with the tactile Gold-Leaf / Mist Date Unveil.
 */
export function PatrikaMonolithStage({
  guestName,
  isReady,
}: PatrikaMonolithStageProps) {
  const reducedMotion = usePrefersReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const monolithRef = useRef<HTMLDivElement>(null)
  const spineRef = useRef<SVGPathElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const jharokhaRef = useRef<HTMLDivElement>(null)
  const [spineHeight, setSpineHeight] = useState(2400)
  const [baraatRevealed, setBaraatRevealed] = useState(false)

  const climbCeremonies = useMemo(
    () => weddingConfig.ceremonies.filter((c) => c.id !== 'reception'),
    [],
  )
  const daysLeft = useMemo(
    () => computeDaysUntil(weddingConfig.mainDate.startIso),
    [],
  )
  const googleCalUrl = useMemo(() => buildGoogleCalendarUrl(), [])

  // Keep the vermilion spine SVG coordinate space matched to true monolith height
  // so DrawSVGPlugin computes exact lengths with zero console warnings.
  useEffect(() => {
    const el = monolithRef.current
    if (!el) return
    const measure = () => {
      setSpineHeight(Math.max(800, Math.round(el.clientHeight - 40)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // GSAP ScrollTrigger camera choreography + DrawSVG vermilion spine + SplitText reveals
  useEffect(() => {
    if (!isReady || !stageRef.current || !monolithRef.current) return

    const ctx = gsap.context(() => {
      // Hero title character reveal
      if (titleRef.current && !reducedMotion) {
        const split = SplitText.create(titleRef.current, {
          type: 'chars, words',
          aria: 'auto',
        })
        gsap.from(split.chars, {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.028,
          ease: 'power3.out',
          delay: 0.1,
        })
      }

      // Dramatic 3D perspective tilt-sweep on the monolith wrapper as you start climbing
      if (!reducedMotion) {
        gsap.fromTo(
          monolithRef.current,
          { rotateX: 10, scale: 0.96 },
          {
            rotateX: 0,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: monolithRef.current,
              start: 'top 95%',
              end: 'top 25%',
              scrub: 0.8,
            },
          },
        )
      }

      // Continuous sacred vermilion spine drawing smoothly tied to scroll
      if (spineRef.current) {
        if (reducedMotion) {
          gsap.set(spineRef.current, { drawSVG: '100%' })
        } else {
          gsap.fromTo(
            spineRef.current,
            { drawSVG: '0%' },
            {
              drawSVG: '100%',
              ease: 'none',
              scrollTrigger: {
                trigger: monolithRef.current,
                start: 'top 45%',
                end: 'bottom 78%',
                scrub: 0.5,
              },
            },
          )
        }
      }

      // Foreground Rajasthani Jharokha arch gentle vertical parallax through Act 2 Mayra
      if (jharokhaRef.current && !reducedMotion) {
        gsap.fromTo(
          jharokhaRef.current,
          { y: 70, opacity: 0.15 },
          {
            y: -70,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: '#ceremony-mayra',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        )
      }

      // Crisp elevation reveals on each ceremony altitude band
      if (!reducedMotion) {
        const bands = gsap.utils.toArray<HTMLElement>('[data-altitude-band]')
        bands.forEach((band) => {
          gsap.from(band, {
            y: 32,
            opacity: 0,
            duration: 0.72,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: band,
              start: 'top 84%',
              once: true,
            },
          })
        })
      }
    }, stageRef)

    return () => ctx.revert()
  }, [isReady, reducedMotion])

  const renderCeremonyBand = (event: CeremonyEvent, idx: number) => {
    if (event.id === 'carnival') {
      return <CarnivalSceneCard key={event.id} event={event} />
    }

    const isMayra = event.id === 'mayra'
    const isSangeet = event.id === 'sangeet'
    const isBaraat = event.id === 'baraat'

    return (
      <section
        key={event.id}
        id={`ceremony-${event.id}`}
        data-altitude-band
        className={`relative border-t border-zari/30 px-6 py-14 ${
          isMayra ? 'bandhani-dots' : ''
        }`}
      >
        {/* Subtle Rajasthani Jharokha architectural arch watermark during Mayra */}
        {isMayra ? (
          <div
            ref={jharokhaRef}
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 top-6 h-44 w-36 opacity-25"
          >
            <svg viewBox="0 0 140 180" className="h-full w-full">
              <path
                d="M16 176 L16 68 Q16 26 70 8 Q124 26 124 68 L124 176"
                fill="none"
                stroke="#962426"
                strokeWidth="1.5"
              />
              <path
                d="M28 176 L28 74 Q28 38 70 22 Q112 38 112 74 L112 176"
                fill="none"
                stroke="#B5811F"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            </svg>
          </div>
        ) : null}

        {/* Subtle Peacock Acoustic Rings watermark during Sangeet */}
        {isSangeet ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 top-10 h-40 w-40 opacity-25"
          >
            <svg viewBox="0 0 160 160" className="h-full w-full">
              <circle cx="80" cy="80" r="26" fill="none" stroke="#155D63" strokeWidth="1.2" />
              <circle cx="80" cy="80" r="46" fill="none" stroke="#B5811F" strokeWidth="1" strokeDasharray="3 4" />
              <circle cx="80" cy="80" r="68" fill="none" stroke="#155D63" strokeWidth="0.8" />
            </svg>
          </div>
        ) : null}

        {/* Minimalist Vermilion Milestone Diamond anchored on the left spine */}
        <span
          aria-hidden="true"
          className="absolute left-[18px] top-[62px] z-20 flex h-3.5 w-3.5 -translate-x-1/2 items-center justify-center rotate-45 border border-silk-paper bg-vermilion shadow-[0_0_12px_rgba(150,36,38,0.45)]"
        />

        <div className="relative z-10 pl-6">
          {/* Altitude & Atmosphere Eyebrow (Claude Design editorial style) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold tracking-[0.26em] text-vermilion uppercase">
              {event.altitudeLabel}
            </span>
            <span className="rounded-full border border-zari/40 bg-silk-ivory px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-peacock uppercase">
              {event.shortDay} · {event.timeLabel.replace(' onwards', '')}
            </span>
          </div>

          <h2 className="mt-3 font-serif text-[40px] leading-[1.04] font-normal text-ink">
            {event.name}
          </h2>

          <p className="mt-1 font-serif text-lg italic text-peacock">
            {event.subtitle}
          </p>

          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            {event.description}
          </p>

          {/* Clean Hairline Schedule Spec Grid */}
          <div className="mt-5 space-y-2 border-y border-zari/25 py-3 text-[11px] text-ink">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-3.5 w-3.5 text-vermilion" />
                {event.dateLabel}
              </span>
              <span className="font-semibold text-vermilion">
                {event.timeLabel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-peacock" />
                {event.venueName} · {event.venueZone}
              </span>
            </div>
          </div>

          {/* Dress Code Swatches + 1-Tap Maps */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold tracking-[0.22em] text-ink-muted uppercase">
                Attire Palette
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex items-center -space-x-1">
                  {event.dressCodeSwatches.map((sw) => (
                    <span
                      key={sw.label}
                      title={sw.label}
                      className="h-4 w-4 rounded-full border border-ink/20 shadow-xs"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-medium text-ink/90">
                  {event.dressCodeTitle}
                </span>
              </div>
            </div>

            <a
              href={event.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic(10)}
              aria-label={`Open ${event.venueName} in Google Maps`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-peacock/45 bg-silk-ivory px-3 py-1.5 text-[10px] font-bold tracking-wider text-peacock uppercase transition-colors hover:bg-peacock hover:text-silk-ivory"
            >
              <MapPin className="h-3 w-3" />
              Maps
            </a>
          </div>

          {/* ACT 4 HYBRID SIGNATURE INTERACTION: Tactile Gold-Leaf / Morning Mist Unveil on 20 Feb Baraat */}
          {isBaraat ? (
            <div className="mt-8">
              <p className="mb-3 text-[10px] font-bold tracking-[0.26em] text-zari uppercase">
                Tactile Ritual · Unveil The Wedding Zenith
              </p>

              <FrostedPetalScratchCanvas
                revealed={baraatRevealed}
                onRevealed={() => setBaraatRevealed(true)}
              >
                <div className="flex flex-col items-center">
                  <span className="font-devanagari text-xs font-semibold text-vermilion">
                    ॥ शुभ विवाह ॥
                  </span>
                  <span className="mt-1 text-[10px] font-bold tracking-[0.3em] text-peacock uppercase">
                    {weddingConfig.mainDate.dayOfWeek} · Baraat 2:00 PM
                  </span>
                  <span className="mt-1 font-serif text-7xl leading-none font-light text-vermilion">
                    {weddingConfig.mainDate.dateDisplay}
                  </span>
                  <span className="mt-1 font-serif text-2xl text-ink">
                    {weddingConfig.mainDate.monthYear}
                  </span>
                  <div className="zari-hairline my-3.5 h-px w-32" />
                  <p className="text-xs font-semibold tracking-[0.16em] text-peacock uppercase">
                    {weddingConfig.mainDate.venueName}
                  </p>
                  {daysLeft > 0 ? (
                    <span className="mt-3 inline-flex rounded-full border border-zari/50 bg-silk-ivory px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-vermilion uppercase">
                      {daysLeft} Days Until The Baraat
                    </span>
                  ) : null}
                </div>
              </FrostedPetalScratchCanvas>

              <div
                className={`mt-4 grid grid-cols-2 gap-2.5 transition-opacity duration-500 ${
                  baraatRevealed
                    ? 'opacity-100'
                    : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!baraatRevealed}
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12)
                    downloadWeddingIcs()
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zari/60 bg-silk-ivory px-3 py-2.5 text-[11px] font-bold tracking-wider text-ink uppercase transition-colors hover:border-vermilion hover:text-vermilion"
                >
                  <Download className="h-3.5 w-3.5 text-vermilion" />
                  Save .ICS
                </button>
                <a
                  href={googleCalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic(12)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-vermilion px-3 py-2.5 text-[11px] font-bold tracking-wider text-silk-paper uppercase shadow-[0_8px_20px_rgba(150,36,38,0.28)] transition-colors hover:bg-vermilion-deep"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Google Cal
                </a>
              </div>
            </div>
          ) : null}

          {/* Subtle Altitude Progression Footer Tag */}
          <p className="mt-5 text-[9px] font-medium tracking-[0.2em] text-ink-muted/75 uppercase">
            Elevation 0{idx + 1} · {event.atmosphereLabel}
          </p>
        </div>
      </section>
    )
  }

  return (
    <div
      ref={stageRef}
      id="ascent-start"
      className="relative z-10 flex flex-col items-center px-4 pb-12 pt-14"
      style={{ perspective: '1200px' }}
    >
      {/* Single Towering Kanjeevaram Ivory Architectural Monolith */}
      <div
        ref={monolithRef}
        className="sandstone-grain relative w-full max-w-[402px] overflow-hidden rounded-[22px] border border-zari/50 bg-silk-paper/94 shadow-[0_32px_90px_-16px_rgba(43,20,16,0.28),0_2px_12px_rgba(181,129,31,0.16)] will-change-transform"
        style={{ transformOrigin: '50% 0%' }}
      >
        {/* Top Woven Zari Strip */}
        <div
          aria-hidden="true"
          className="zari-silk-strip h-2.5 w-full"
        />

        {/* Continuous Vertical Sacred Vermilion Spine (`#962426`) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-[10px] top-6 z-10 overflow-visible"
          width="16"
          height={spineHeight}
          viewBox={`0 0 16 ${spineHeight}`}
        >
          <path
            d={`M8 0 L8 ${spineHeight}`}
            fill="none"
            stroke="rgba(181, 129, 31, 0.24)"
            strokeWidth="1.5"
          />
          <path
            ref={spineRef}
            d={`M8 0 L8 ${spineHeight}`}
            fill="none"
            stroke="#962426"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        {/* ACT 0.5 — Editorial Monolith Crown & Rajasthani Jharokha Portrait Slot */}
        <header className="relative px-7 pb-12 pt-10 text-center">
          <p className="font-devanagari text-sm font-semibold text-vermilion">
            {weddingConfig.couple.devanagariInvocation}
          </p>

          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-zari/45 bg-silk-ivory px-3.5 py-1 text-[10px] font-bold tracking-[0.24em] text-peacock uppercase">
            Welcome, {guestName}
          </span>

          <p className="mt-4 text-[10px] font-semibold tracking-[0.24em] text-ink-muted uppercase">
            {weddingConfig.couple.parentsLine}
          </p>

          <h1
            ref={titleRef}
            className="mt-3 font-serif text-[48px] leading-[1.02] font-normal tracking-wide text-vermilion"
          >
            {weddingConfig.couple.groom}{' '}
            <span className="italic text-zari">&amp;</span>{' '}
            {weddingConfig.couple.bride}
          </h1>

          <p className="mx-auto mt-2.5 max-w-[290px] font-serif text-lg italic leading-snug text-ink-muted">
            {weddingConfig.couple.tagline}
          </p>

          {/* Rajasthani Jharokha Sunlit Portrait Frame (ready for Monish & Nandani's photo) */}
          <figure className="relative mx-auto mt-7 w-full max-w-[274px]">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-t-[138px] rounded-b-[16px] border-2 border-zari/65 bg-silk-ivory p-1.5 shadow-[0_18px_42px_rgba(43,20,16,0.14)]">
              <div className="relative h-full w-full overflow-hidden rounded-t-[132px] rounded-b-[12px] border border-zari/30 bg-silk-cream">
                {weddingConfig.heroPortrait.imageUrl ? (
                  <img
                    src={weddingConfig.heroPortrait.imageUrl}
                    alt={weddingConfig.heroPortrait.imageAlt}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden">
                    {/* Sunlit Rajasthani Sunrise & Palace Dome Silhouette (Zero Moons!) */}
                    <svg
                      viewBox="0 0 280 370"
                      className="absolute inset-0 h-full w-full"
                      preserveAspectRatio="xMidYMid slice"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="rajDawn" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#FAF3E2" />
                          <stop offset="48%" stopColor="#F5DDA4" />
                          <stop offset="100%" stopColor="#E6B664" />
                        </linearGradient>
                        <radialGradient id="rajSun" cx="50%" cy="46%" r="44%">
                          <stop offset="0%" stopColor="#FFFDF4" stopOpacity="0.95" />
                          <stop offset="45%" stopColor="#F4CE74" stopOpacity="0.55" />
                          <stop offset="100%" stopColor="#E6B664" stopOpacity="0" />
                        </radialGradient>
                      </defs>

                      <rect width="280" height="370" fill="url(#rajDawn)" />
                      {/* Rising Sun & Rays */}
                      <circle cx="140" cy="148" r="106" fill="url(#rajSun)" />
                      <circle
                        cx="140"
                        cy="148"
                        r="42"
                        fill="#FFF8DF"
                        fillOpacity="0.72"
                        stroke="#B5811F"
                        strokeWidth="1"
                        strokeOpacity="0.55"
                      />

                      {/* Rajasthani Chhatri & Palace Pavilion Silhouette */}
                      <path
                        d="M0 256 L26 256 L26 220 Q46 202 66 220 L66 244 L88 244 L88 200 Q114 176 126 196 L126 184 Q140 144 154 184 L154 196 Q166 176 192 200 L192 244 L214 244 L214 220 Q234 202 254 220 L254 256 L280 256 L280 370 L0 370 Z"
                        fill="#962426"
                        fillOpacity="0.9"
                      />
                      <path d="M140 144 L140 162" stroke="#E3B85A" strokeWidth="2" />
                      <circle cx="140" cy="142" r="3" fill="#E3B85A" />

                      {/* Warm golden glowing jharokha arches */}
                      <rect x="125" y="210" width="10" height="20" rx="5" fill="#F4CE74" fillOpacity="0.88" />
                      <rect x="145" y="210" width="10" height="20" rx="5" fill="#F4CE74" fillOpacity="0.88" />

                      {/* Peacock-teal reflecting lotus pool foreground */}
                      <path
                        d="M0 264 Q140 254 280 264 L280 370 L0 370 Z"
                        fill="#155D63"
                        fillOpacity="0.92"
                      />
                      <line x1="64" y1="280" x2="216" y2="280" stroke="#E3B85A" strokeOpacity="0.45" strokeWidth="1" />
                      <line x1="96" y1="294" x2="184" y2="294" stroke="#E3B85A" strokeOpacity="0.3" strokeWidth="1" />

                      <text
                        x="140"
                        y="252"
                        textAnchor="middle"
                        fill="#FAF3E2"
                        fontFamily="Cormorant Garamond, Georgia, serif"
                        fontSize="26"
                        letterSpacing="4"
                      >
                        {weddingConfig.couple.monogram}
                      </text>
                    </svg>

                    <div className="relative z-10 w-full bg-gradient-to-t from-peacock-deep via-peacock-deep/75 to-transparent px-4 pb-5 pt-10 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full border border-zari-bright/55 bg-silk-paper/90 px-3 py-1 text-[9px] font-bold tracking-[0.2em] text-vermilion uppercase">
                        <Sparkles className="h-2.5 w-2.5 text-zari" />
                        Couple Portrait Slot
                      </span>
                      <p className="mt-1.5 text-[10px] text-silk-ivory/85">
                        Swap in <code className="text-zari-bright">weddingConfig.ts</code>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <figcaption className="mt-3 text-[11px] font-medium tracking-[0.16em] text-peacock uppercase">
              {weddingConfig.heroPortrait.caption}
            </figcaption>
          </figure>

          {/* Subtle scroll-upward cue */}
          <a
            href="#ceremony-carnival"
            className="mt-7 inline-flex flex-col items-center gap-1 text-[10px] font-bold tracking-[0.26em] text-vermilion uppercase"
          >
            <span>Scroll to Ascend</span>
            <ChevronDown
              className={`h-4 w-4 text-zari ${reducedMotion ? '' : 'animate-bounce'}`}
              style={{ animationDuration: '2.2s' }}
            />
          </a>
        </header>

        {/* Continuous Ceremony Elevations (Acts 1 → 4) */}
        {climbCeremonies.map((ev, idx) => renderCeremonyBand(ev, idx))}

        {/* Bottom Woven Zari Strip */}
        <div
          aria-hidden="true"
          className="zari-silk-strip h-2.5 w-full"
        />
      </div>
    </div>
  )
}
