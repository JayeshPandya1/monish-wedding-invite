import { useState } from 'react'
import { Check, Copy, Navigation } from 'lucide-react'
import { weddingConfig } from '@/data/weddingConfig'
import { triggerHaptic } from '@/utils/audio'

/**
 * ACT 2 · SECTION 4 — Inspired by Video 2 ("LOCATION · How to Reach"):
 * Custom illustrated stylized map card of The Hillock, Ahmedabad (S.P. Ring Road,
 * Vaishnodevi Circle) with dashed route, floating crimson pin, direct Google Maps
 * button, and one-tap Copy Address feedback.
 */
export function VenueMapSection() {
  const [copied, setCopied] = useState(false)
  const { venueName, venueAddress, mapsUrl } = weddingConfig.mainDate

  const handleCopyAddress = async () => {
    triggerHaptic(10)
    const full = `${venueName}, ${venueAddress}`
    try {
      await navigator.clipboard.writeText(full)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      // Fallback for older webviews
      const input = document.createElement('textarea')
      input.value = full
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    }
  }

  return (
    <section
      id="location"
      className="relative z-10 flex w-full flex-col items-center px-5 pb-16 pt-8 sm:pb-20"
    >
      <p className="text-[11px] font-semibold tracking-[0.26em] text-[#9E5E6E] uppercase">
        Location
      </p>
      <h2 className="mt-2 font-serif text-[36px] leading-tight font-medium text-[#7D1935] sm:text-[42px]">
        How to Reach
      </h2>

      {/* Illustrated Map Card */}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${venueName} in Google Maps`}
        className="group relative mt-7 block w-full max-w-[388px] overflow-hidden rounded-[22px] border border-[#E7CFD3] bg-[#F5EAE8] shadow-[0_20px_48px_-16px_rgba(76,11,29,0.2)] transition-transform duration-300 hover:-translate-y-0.5"
      >
        <svg
          viewBox="0 0 400 225"
          className="block h-auto w-full"
          aria-hidden="true"
        >
          {/* Soft blush terrain */}
          <rect width="400" height="225" fill="#F2E7E6" />
          <path d="M0 0 Q120 45 200 18 T400 25 L400 0 Z" fill="#E8D8D1" opacity="0.6" />
          <path d="M0 225 Q140 175 260 205 T400 190 L400 225 Z" fill="#E8DAD4" opacity="0.55" />

          {/* Subtle green lawn/garden lake contour */}
          <ellipse cx="268" cy="108" rx="68" ry="42" fill="#DCE4E7" opacity="0.8" />
          <rect x="257" y="96" width="22" height="12" rx="2" fill="#CFB28E" opacity="0.85" />
          <text
            x="268"
            y="122"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="600"
            letterSpacing="1.1"
            fill="#6E6469"
          >
            VAISHNODEVI
          </text>

          {/* Stylized road grid (S.P. Ring Road & approach) */}
          <path
            d="M-10 135 Q120 120 220 155 T420 110"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="12"
            opacity="0.88"
          />
          <path
            d="M95 -10 Q118 90 158 235"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="9"
            opacity="0.8"
          />
          <path
            d="M210 -10 L355 235"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            opacity="0.65"
          />

          {/* Subtle map labels */}
          <text
            x="54"
            y="38"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="1.6"
            fill="#8D6E73"
          >
            AHMEDABAD
          </text>
          <text
            x="200"
            y="174"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="600"
            letterSpacing="1.2"
            fill="#8D6E73"
          >
            S.P. RING ROAD
          </text>

          {/* Curved dashed wine-crimson route path */}
          <path
            d="M112 162 Q188 118 258 124 T328 84"
            fill="none"
            stroke="#7D1935"
            strokeWidth="2.8"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />

          {/* Floating Crimson Location Pin */}
          <g transform="translate(328, 76)">
            <ellipse cx="0" cy="14" rx="11" ry="5" fill="#7D1935" opacity="0.22" />
            <path
              d="M0 10 C-9 -2 -14 -10 -14 -18 C-14 -26 -8 -32 0 -32 C8 -32 14 -26 14 -18 C14 -10 9 -2 0 10 Z"
              fill="#7D1935"
            />
            <circle cx="0" cy="-18" r="5" fill="#FFFDFB" />
          </g>
        </svg>

        {/* Inset Floating Venue Badge (exact Video 2 aesthetic) */}
        <div className="absolute bottom-3.5 left-3.5 rounded-xl border border-white/80 bg-white/95 px-3.5 py-2 shadow-md backdrop-blur-sm transition-colors group-hover:bg-white">
          <p className="font-serif text-[15px] font-semibold leading-tight text-[#7D1935]">
            {venueName}
          </p>
          <p className="mt-0.5 text-[10px] text-[#7D5E64]">Tap to open in Maps</p>
        </div>
      </a>

      {/* Venue Name & Full Address */}
      <h3 className="mt-6 font-serif text-[26px] font-medium text-[#7D1935]">
        {venueName}
      </h3>
      <p className="mt-1 max-w-[330px] text-center text-[12.5px] leading-relaxed text-[#7A565D]">
        {venueAddress}
      </p>

      {/* Side-by-side Action Pills */}
      <div className="mt-6 flex w-full max-w-[364px] items-center justify-center gap-3">
        <a
          href={mapsUrl}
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
          {copied ? (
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
