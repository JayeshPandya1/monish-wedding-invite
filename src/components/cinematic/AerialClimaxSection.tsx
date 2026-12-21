import { useState } from 'react'
import {
  Check,
  Clock,
  MapPin,
  MessageCircle,
  RotateCcw,
  Share2,
} from 'lucide-react'
import {
  buildWhatsAppRsvpUrl,
  weddingConfig,
} from '@/data/weddingConfig'
import { HoloVipPassCard } from '@/components/interactive'
import { triggerHaptic } from '@/utils/audio'

interface AerialClimaxSectionProps {
  guestName: string
  onReplayAscent: () => void
}

/**
 * Act 5 — Bird's-Eye Aerial Climax (22 Feb Reception @ The Hillock, Ahmedabad)
 * Directly inspired by the breathtaking orbital climax shot from the Claude Design presentation:
 * - Asymmetric editorial typography floating directly over the open curved horizon sky (zero boxy card).
 * - Receding 3D perspective ivory monolith plunging back down into the sunlit clouds beside it.
 * - Personalized Kanjeevaram Ivory & Temple Gold Holographic VIP Pass + 1-Tap Maps & WhatsApp RSVP.
 */
export function AerialClimaxSection({
  guestName,
  onReplayAscent,
}: AerialClimaxSectionProps) {
  const [copied, setCopied] = useState(false)
  const reception = weddingConfig.ceremonies.find((c) => c.id === 'reception')!
  const whatsAppUrl = buildWhatsAppRsvpUrl(guestName)

  const handleCopy = async () => {
    triggerHaptic(10)
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      // Ignore restricted clipboard environments
    }
  }

  return (
    <section
      id="ceremony-reception"
      className="relative z-10 flex flex-col items-center px-5 pb-24 pt-16"
    >
      {/* THE BIRD'S-EYE CLIMAX HERO FRAME */}
      <div className="relative mx-auto w-full max-w-[402px] overflow-visible py-8">
        {/* Receding 3D Ivory Monolith Tail plunging downward into the clouds (right side) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 top-2 h-68 w-40"
          style={{
            perspective: '380px',
            WebkitMaskImage:
              'linear-gradient(to bottom, black 52%, transparent 98%)',
            maskImage: 'linear-gradient(to bottom, black 52%, transparent 98%)',
          }}
        >
          <div
            className="sandstone-grain relative mx-auto h-full w-32 border-x border-t border-zari/80 bg-gradient-to-b from-silk-paper via-silk-ivory to-silk-cream/25 shadow-[0_18px_40px_rgba(8,34,39,0.35)]"
            style={{
              transform: 'rotateX(58deg) rotateZ(-7deg)',
              transformOrigin: '50% 0%',
            }}
          >
            {/* Receding vermilion spine line */}
            <div className="absolute inset-y-0 left-3.5 w-[2.5px] bg-gradient-to-b from-vermilion via-vermilion/85 to-transparent" />
            <div className="mt-6 h-px w-full bg-zari/35" />
            <div className="mt-10 h-px w-full bg-zari/30" />
            <div className="mt-12 h-px w-full bg-zari/22" />
            <p className="pl-6 pt-2 text-[9px] font-bold tracking-[0.2em] text-vermilion uppercase">
              22 FEB
            </p>
          </div>
        </div>

        {/* Asymmetric High-Impact Editorial Climax Copy Floating Over Open Peacock Sky */}
        <div className="relative z-10 max-w-[290px] text-left">
          <p className="text-[10px] font-bold tracking-[0.32em] text-zari-bright uppercase">
            {reception.altitudeLabel}
          </p>

          <h2 className="mt-3 font-serif text-[46px] leading-[0.98] font-normal text-silk-ivory drop-shadow-[0_4px_24px_rgba(9,38,43,0.65)]">
            22 February.
            <span className="block text-zari-bright">2027.</span>
            <span className="mt-1 block text-[30px] leading-tight text-silk-ivory/95">
              The Hillock, Ahmedabad.
            </span>
          </h2>

          <p className="mt-4 text-xs leading-relaxed text-silk-ivory/90 drop-shadow-[0_2px_10px_rgba(9,38,43,0.7)]">
            <strong className="font-semibold text-zari-bright">
              Grand Reception
            </strong>{' '}
            · {reception.timeLabel}. {reception.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zari-bright/50 bg-peacock-deep/75 px-3 py-1 text-[10px] font-semibold tracking-wider text-silk-ivory uppercase backdrop-blur-sm">
              <Clock className="h-3 w-3 text-zari-bright" />
              {reception.timeLabel}
            </span>
            <a
              href={reception.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic(10)}
              className="inline-flex items-center gap-1.5 rounded-full bg-zari-bright px-3.5 py-1 text-[10px] font-bold tracking-wider text-ink uppercase shadow-md transition-transform hover:brightness-105 active:scale-95"
            >
              <MapPin className="h-3 w-3 text-vermilion" />
              Navigate to Venue
            </a>
          </div>
        </div>
      </div>

      {/* PERSONALIZED KANJEEVARAM HOLOGRAPHIC VIP PASS + 1-TAP WHATSAPP RSVP */}
      <div
        id="rsvp"
        className="mt-10 w-full max-w-[402px] rounded-[24px] border border-zari/55 bg-silk-paper/94 px-6 pb-8 pt-8 text-center shadow-[0_30px_80px_rgba(9,38,43,0.42)] backdrop-blur-md"
      >
        <p className="font-devanagari text-xs font-semibold text-vermilion">
          ॥ शुभमस्तु ॥
        </p>
        <p className="mt-1 text-[10px] font-bold tracking-[0.3em] text-peacock uppercase">
          Your Personal Royal Pass
        </p>
        <h3 className="mt-2 font-serif text-4xl font-normal text-ink">
          VIP Wedding Patrika
        </h3>
        <p className="mx-auto mt-1.5 max-w-[290px] text-xs leading-relaxed text-ink-muted">
          Issued exclusively for{' '}
          <span className="font-semibold text-vermilion">{guestName}</span> for
          all celebrations at {weddingConfig.mainDate.venueName}.
        </p>

        <div className="mt-7 flex justify-center">
          <HoloVipPassCard guestName={guestName} />
        </div>

        {/* 1-Tap WhatsApp RSVP Primary CTA */}
        <div className="mt-8 rounded-2xl border border-zari/45 bg-silk-ivory p-5">
          <p className="text-[10px] font-bold tracking-[0.26em] text-peacock uppercase">
            Kindly RSVP by {weddingConfig.rsvp.rsvpByDate}
          </p>
          <p className="mt-1.5 font-serif text-xl text-ink">
            Your presence is our greatest blessing
          </p>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic([14, 24, 14])}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-vermilion-deep via-vermilion to-[#B8322E] px-5 py-3.5 text-xs font-bold tracking-[0.18em] text-silk-paper uppercase shadow-[0_14px_30px_rgba(150,36,38,0.32)] transition-all hover:brightness-105 active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4 text-zari-bright" />
            1-Tap WhatsApp RSVP
          </a>

          <p className="mt-2.5 text-[11px] text-ink-muted">
            Hosted by {weddingConfig.rsvp.hostContactName}
          </p>
        </div>

        {/* Quick Utility Row */}
        <div className="mt-5 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zari/45 bg-silk-ivory px-3.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:border-vermilion hover:text-vermilion"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-peacock" />
                Link Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-zari" />
                Copy Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(10)
              onReplayAscent()
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zari/45 bg-silk-ivory px-3.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:border-peacock hover:text-peacock"
          >
            <RotateCcw className="h-3.5 w-3.5 text-peacock" />
            Replay Ascent
          </button>
        </div>

        {/* Colophon */}
        <footer className="mt-10 flex flex-col items-center">
          <div className="zari-hairline h-px w-32" />
          <p className="mt-5 font-serif text-3xl font-medium text-vermilion">
            {weddingConfig.couple.monogram}
          </p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.26em] text-peacock uppercase">
            {weddingConfig.couple.hashtag} · {weddingConfig.mainDate.dateRangeDisplay}
          </p>
        </footer>
      </div>
    </section>
  )
}
