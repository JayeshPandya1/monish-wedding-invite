import { useState } from 'react'
import { Check, Heart, MessageCircle, RotateCcw, Ticket } from 'lucide-react'
import { buildWhatsAppRsvpUrl, weddingConfig } from '@/data/weddingConfig'
import { triggerHaptic } from '@/utils/audio'

interface RsvpAndPassSectionProps {
  guestName: string
  onReplayOpening: () => void
}

/**
 * ACT 2 · SECTION 5 — Seamless finale ("KINDLY RESPOND"):
 * Personalized WhatsApp RSVP card + toggleable Royal Digital Pass
 * + "Replay Curtain Opening" control.
 */
export function RsvpAndPassSection({
  guestName,
  onReplayOpening,
}: RsvpAndPassSectionProps) {
  const [name, setName] = useState(
    guestName === weddingConfig.vipPass.defaultGuestName ? '' : guestName,
  )
  const [status, setStatus] = useState<'attending' | 'blessings'>('attending')
  const [guests, setGuests] = useState('2')
  const [showPass, setShowPass] = useState(false)

  const displayGuest = name.trim() || weddingConfig.vipPass.defaultGuestName

  const handleRsvp = () => {
    triggerHaptic([10, 18])
    const baseUrl = buildWhatsAppRsvpUrl(displayGuest)
    const customSuffix =
      status === 'attending'
        ? `%20(Guests:%20${encodeURIComponent(guests)})`
        : `%20—%20Sending%20heartfelt%20blessings%20from%20afar!`
    window.open(`${baseUrl}${customSuffix}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section
      id="rsvp"
      className="relative z-10 flex w-full flex-col items-center px-5 pb-16 pt-8 sm:pb-24"
    >
      <p className="text-[11px] font-semibold tracking-[0.26em] text-[#9E5E6E] uppercase">
        Kindly Respond
      </p>
      <h2 className="mt-2 font-serif text-[36px] leading-tight font-medium text-[#7D1935] sm:text-[42px]">
        Will You Join Us?
      </h2>
      <p className="mt-1.5 text-center text-xs text-[#8A636A]">
        Please respond by {weddingConfig.rsvp.rsvpByDate}
      </p>

      {/* RSVP Card */}
      <div className="mt-7 w-full max-w-[392px] rounded-[26px] border border-[#E7CFD3] bg-white/90 p-6 shadow-[0_22px_50px_-18px_rgba(76,11,29,0.2)] backdrop-blur-sm">
        {/* Guest Name Input */}
        <label className="block text-[10px] font-bold tracking-[0.2em] text-[#9A6E76] uppercase">
          Your Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
          className="mt-1.5 w-full rounded-xl border border-[#E2C8CC] bg-[#FCF7F5] px-3.5 py-2.5 text-sm text-[#3C1B24] placeholder:text-[#B4949A] focus:border-[#7D1935] focus:outline-none"
        />

        {/* Attending Toggle */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStatus('attending')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              status === 'attending'
                ? 'border-[#7D1935] bg-[#7D1935] text-white shadow-sm'
                : 'border-[#E2C8CC] bg-[#FCF7F5] text-[#7D4B55] hover:border-[#B98591]'
            }`}
          >
            {status === 'attending' ? <Check className="h-3.5 w-3.5" /> : null}
            Joyfully Attending
          </button>
          <button
            type="button"
            onClick={() => setStatus('blessings')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              status === 'blessings'
                ? 'border-[#7D1935] bg-[#7D1935] text-white shadow-sm'
                : 'border-[#E2C8CC] bg-[#FCF7F5] text-[#7D4B55] hover:border-[#B98591]'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Sending Wishes
          </button>
        </div>

        {/* Guest Count Selector */}
        {status === 'attending' ? (
          <div className="mt-4">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#9A6E76] uppercase">
              Number of Guests
            </p>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              {['1', '2', '3', '4+'].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setGuests(count)}
                  className={`cursor-pointer rounded-xl border py-2 text-xs font-semibold transition ${
                    guests === count
                      ? 'border-[#C89742] bg-[#FAF0DC] text-[#6E470E]'
                      : 'border-[#E7D4D7] bg-white text-[#7D5E64] hover:border-[#C89742]'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* WhatsApp RSVP CTA */}
        <button
          type="button"
          onClick={handleRsvp}
          className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7D1935] px-5 py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase shadow-[0_12px_26px_-8px_rgba(125,25,53,0.45)] transition hover:bg-[#5D1026]"
        >
          <MessageCircle className="h-4 w-4" />
          Confirm on WhatsApp
        </button>

        {/* Expandable Digital Invitation Pass */}
        <button
          type="button"
          onClick={() => setShowPass((p) => !p)}
          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#DEC3C8] bg-white px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.18em] text-[#7D1935] uppercase transition hover:border-[#7D1935]"
        >
          <Ticket className="h-3.5 w-3.5" />
          {showPass ? 'Hide Digital Pass' : 'Preview Your VIP Pass'}
        </button>

        {showPass ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-[#C89742]/65 bg-[linear-gradient(135deg,#3A0712_0%,#6E1428_55%,#2B050D_100%)] p-5 text-center text-[#FFF5E8] shadow-lg">
            <p className="text-[9px] font-semibold tracking-[0.3em] text-[#F2D384] uppercase">
              {weddingConfig.vipPass.passLabel}
            </p>
            <p className="mt-2 font-script text-[36px] leading-none text-white">
              {weddingConfig.couple.groom} &amp; {weddingConfig.couple.bride}
            </p>
            <div className="mx-auto my-3 h-px w-24 bg-[#F2D384]/45" />
            <p className="text-[10px] tracking-[0.18em] text-[#F5D692] uppercase">
              {displayGuest}
            </p>
            <p className="mt-1 text-[10px] text-[#EEDAD6]/80">
              {weddingConfig.vipPass.seatTier} · {weddingConfig.vipPass.venueShort}
            </p>
            <p className="mt-2 text-[9px] tracking-[0.24em] text-[#E5BE6A]/75">
              PASS #{weddingConfig.vipPass.passNumberPrefix}-01
            </p>
          </div>
        ) : null}
      </div>

      {/* Footer Sign-off */}
      <div className="mt-14 flex flex-col items-center text-center">
        <p className="font-script text-[38px] leading-none text-[#7D1935]">
          {weddingConfig.couple.groom} &amp; {weddingConfig.couple.bride}
        </p>
        <p className="mt-1 text-[10px] font-semibold tracking-[0.26em] text-[#9A6E76] uppercase">
          {weddingConfig.couple.hashtag} · 18–22 Feb 2027
        </p>

        <button
          type="button"
          onClick={onReplayOpening}
          className="mt-5 flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DEC3C8] bg-white/75 px-4 py-2 text-[10px] font-semibold tracking-[0.2em] text-[#7D1935] uppercase transition hover:bg-white"
        >
          <RotateCcw className="h-3 w-3" />
          Replay Curtain Opening
        </button>
      </div>
    </section>
  )
}
