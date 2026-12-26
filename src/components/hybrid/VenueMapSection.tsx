import { useState } from 'react'
import { Check, Copy, Navigation } from 'lucide-react'
import { weddingConfig, type VenueInfo } from '@/data/weddingConfig'
import { triggerHaptic } from '@/utils/audio'

/**
 * ACT 2 · SECTION 4 — 2-Venue "How to Reach" Section:
 * Switch effortlessly between:
 *  - Thu, 18 Feb 2027 · Rifle Club, Ahmedabad
 *  - Sat, 20 Feb 2027 · KTS Garden, Udaipur
 */
export function VenueMapSection() {
  const [selectedId, setSelectedId] = useState<VenueInfo['id']>('rifle-club')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const venue =
    weddingConfig.venues.find((v) => v.id === selectedId) ??
    weddingConfig.venues[0]

  const isAhmedabad = venue.id === 'rifle-club'

  const handleCopyAddress = async () => {
    triggerHaptic(10)
    const full = `${venue.name}, ${venue.address}`
    try {
      await navigator.clipboard.writeText(full)
    } catch {
      const input = document.createElement('textarea')
      input.value = full
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
    }
    setCopiedId(venue.id)
    window.setTimeout(() => setCopiedId(null), 2400)
  }

  return (
    <section
      id="location"
      className="relative z-10 flex w-full flex-col items-center px-5 pb-16 pt-8 sm:pb-20"
    >
      <p className="text-[11px] font-semibold tracking-[0.26em] text-[#9E5E6E] uppercase">
        Locations
      </p>
      <h2 className="mt-2 font-serif text-[36px] leading-tight font-medium text-[#7D1935] sm:text-[42px]">
        How to Reach
      </h2>

      {/* Two-Venue Switcher Pill */}
      <div className="mt-5 inline-flex rounded-full border border-[#E4C9CE] bg-white/85 p-1 shadow-xs backdrop-blur-xs">
        {weddingConfig.venues.map((v) => {
          const active = v.id === venue.id
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                triggerHaptic(6)
                setSelectedId(v.id)
              }}
              className={`cursor-pointer rounded-full px-4 py-2 text-[10.5px] font-semibold tracking-[0.14em] uppercase transition ${
                active
                  ? 'bg-[#7D1935] text-white shadow-sm'
                  : 'text-[#7D4B55] hover:text-[#7D1935]'
              }`}
            >
              {v.tabLabel}
            </button>
          )
        })}
      </div>

      <p className="mt-3 text-center text-[11px] font-medium text-[#8E656C]">
        {venue.eventsSummary}
      </p>

      {/* Stylized Illustrated Map Card */}
      <a
        href={venue.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${venue.name} in Google Maps`}
        className="group relative mt-5 block w-full max-w-[388px] overflow-hidden rounded-[22px] border border-[#E7CFD3] bg-[#F5EAE8] shadow-[0_20px_48px_-16px_rgba(76,11,29,0.2)] transition-transform duration-300 hover:-translate-y-0.5"
      >
        <svg
          viewBox="0 0 400 225"
          className="block h-auto w-full"
          aria-hidden="true"
        >
          <rect width="400" height="225" fill="#F2E7E6" />
          <path
            d="M0 0 Q120 45 200 18 T400 25 L400 0 Z"
            fill="#E8D8D1"
            opacity="0.6"
          />
          <path
            d="M0 225 Q140 175 260 205 T400 190 L400 225 Z"
            fill="#E8DAD4"
            opacity="0.55"
          />

          {isAhmedabad ? (
            <>
              {/* Sabarmati Riverfront contour */}
              <path
                d="M275 -10 Q255 95 292 235"
                fill="none"
                stroke="#D4E2E7"
                strokeWidth="36"
                opacity="0.88"
              />
              <text
                x="284"
                y="112"
                textAnchor="middle"
                fontSize="7"
                fontWeight="600"
                letterSpacing="1.2"
                fill="#65757C"
                transform="rotate(80 284 112)"
              >
                SABARMATI
              </text>

              {/* Khanpur roads */}
              <path
                d="M-10 142 Q120 128 230 150 T420 118"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="11"
                opacity="0.88"
              />
              <path
                d="M115 -10 Q135 90 165 235"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8.5"
                opacity="0.82"
              />

              <text
                x="42"
                y="38"
                fontSize="8.5"
                fontWeight="600"
                letterSpacing="1.6"
                fill="#8D6E73"
              >
                AHMEDABAD
              </text>
              <text
                x="185"
                y="168"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="600"
                letterSpacing="1.2"
                fill="#8D6E73"
              >
                KHANPUR ROAD
              </text>

              {/* Dashed route to Rifle Club */}
              <path
                d="M116 158 Q186 122 236 112 T318 82"
                fill="none"
                stroke="#7D1935"
                strokeWidth="2.8"
                strokeDasharray="6 5"
                strokeLinecap="round"
              />
              <g transform="translate(318, 74)">
                <ellipse cx="0" cy="14" rx="11" ry="5" fill="#7D1935" opacity="0.22" />
                <path
                  d="M0 10 C-9 -2 -14 -10 -14 -18 C-14 -26 -8 -32 0 -32 C8 -32 14 -26 14 -18 C14 -10 9 -2 0 10 Z"
                  fill="#7D1935"
                />
                <circle cx="0" cy="-18" r="5" fill="#FFFDFB" />
              </g>
            </>
          ) : (
            <>
              {/* Lake Pichola scenic water contour */}
              <ellipse cx="262" cy="108" rx="76" ry="44" fill="#D5E3E8" opacity="0.9" />
              <rect x="248" y="96" width="24" height="12" rx="2" fill="#D1B28B" opacity="0.85" />
              <text
                x="262"
                y="124"
                textAnchor="middle"
                fontSize="7.2"
                fontWeight="600"
                letterSpacing="1.2"
                fill="#5E7078"
              >
                LAKE PICHOLA
              </text>

              {/* Haridas Ji Ki Magri / Udai Vilas Road */}
              <path
                d="M-10 138 Q125 124 222 156 T420 106"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="11"
                opacity="0.88"
              />
              <path
                d="M95 -10 Q120 88 158 235"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8.5"
                opacity="0.82"
              />

              <text
                x="44"
                y="38"
                fontSize="8.5"
                fontWeight="600"
                letterSpacing="1.6"
                fill="#8D6E73"
              >
                UDAIPUR
              </text>
              <text
                x="198"
                y="174"
                textAnchor="middle"
                fontSize="7.3"
                fontWeight="600"
                letterSpacing="1.1"
                fill="#8D6E73"
              >
                HARIDAS JI KI MAGRI
              </text>

              {/* Dashed route to KTS Garden */}
              <path
                d="M112 162 Q188 118 258 124 T330 82"
                fill="none"
                stroke="#7D1935"
                strokeWidth="2.8"
                strokeDasharray="6 5"
                strokeLinecap="round"
              />
              <g transform="translate(330, 74)">
                <ellipse cx="0" cy="14" rx="11" ry="5" fill="#7D1935" opacity="0.22" />
                <path
                  d="M0 10 C-9 -2 -14 -10 -14 -18 C-14 -26 -8 -32 0 -32 C8 -32 14 -26 14 -18 C14 -10 9 -2 0 10 Z"
                  fill="#7D1935"
                />
                <circle cx="0" cy="-18" r="5" fill="#FFFDFB" />
              </g>
            </>
          )}
        </svg>

        {/* Inset Floating Venue Badge */}
        <div className="absolute bottom-3.5 left-3.5 rounded-xl border border-white/80 bg-white/95 px-3.5 py-2 shadow-md backdrop-blur-sm transition-colors group-hover:bg-white">
          <p className="font-serif text-[15px] font-semibold leading-tight text-[#7D1935]">
            {venue.name}
          </p>
          <p className="mt-0.5 text-[10px] text-[#7D5E64]">Tap to open in Maps</p>
        </div>
      </a>

      {/* Venue Name & Full Address */}
      <h3 className="mt-6 font-serif text-[26px] font-medium text-[#7D1935]">
        {venue.name}
      </h3>
      <p className="mt-1 max-w-[330px] text-center text-[12.5px] leading-relaxed text-[#7A565D]">
        {venue.address}
      </p>

      {/* Side-by-side Action Pills */}
      <div className="mt-6 flex w-full max-w-[364px] items-center justify-center gap-3">
        <a
          href={venue.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#7D1935] px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(125,25,53,0.45)] transition hover:bg-[#5D1026]"
        >
          <Navigation className="h-3.5 w-3.5" />
          Get Directions
        </a>
        <button
          type="button"
          onClick={handleCopyAddress}
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#CFA6AE] bg-white/80 px-4 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#7D1935] uppercase transition hover:border-[#7D1935] hover:bg-white"
        >
          {copiedId === venue.id ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Address
            </>
          )}
        </button>
      </div>
    </section>
  )
}
