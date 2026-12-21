import { useEffect, useState } from 'react'
import { RotateCw, Sparkles } from 'lucide-react'
import HoloCard from '@/components/HoloCard'
import { weddingConfig } from '@/data/weddingConfig'
import {
  detectWebGL2Support,
  useDeviceOrientationTilt,
  usePrefersReducedMotion,
} from '@/hooks/useMotionPreferences'
import {
  buildGuestPassCode,
  renderVipPassDataUrls,
} from '@/utils/monogramSvg'

interface HoloVipPassCardProps {
  guestName: string
}

/**
 * Option 4 Kanjeevaram Ivory & Temple Gold Personalized VIP Patrika Pass
 * powered by React Bits `<HoloCard preset="gold" />` with subtle gold-foil shimmer
 * and crisp HTML/CSS gyroscope tilt fallback when WebGL2 is unavailable.
 */
export function HoloVipPassCard({ guestName }: HoloVipPassCardProps) {
  const reducedMotion = usePrefersReducedMotion()
  const gyroTilt = useDeviceOrientationTilt(!reducedMotion)
  const [hasWebGL2] = useState(() => detectWebGL2Support())
  const [flippedFallback, setFlippedFallback] = useState(false)
  const [passAssets, setPassAssets] = useState<{
    frontUrl: string
    backUrl: string
    passCode: string
  } | null>(null)

  useEffect(() => {
    let active = true
    const render = () => {
      if (!active) return
      try {
        setPassAssets(renderVipPassDataUrls(guestName, weddingConfig))
      } catch {
        setPassAssets(null)
      }
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(render)
    } else {
      render()
    }

    return () => {
      active = false
    }
  }, [guestName])

  const fallbackCode = buildGuestPassCode(
    weddingConfig.vipPass.passNumberPrefix,
    guestName,
  )

  return (
    <div className="flex flex-col items-center">
      {hasWebGL2 && passAssets ? (
        <div
          className="relative"
          style={{
            transform: reducedMotion
              ? undefined
              : `perspective(1100px) rotateY(${gyroTilt.x * 8}deg) rotateX(${-gyroTilt.y * 6}deg)`,
            transition: 'transform 180ms ease-out',
          }}
        >
          <HoloCard
            image={passAssets.frontUrl}
            backImage={passAssets.backUrl}
            alt={`Royal VIP Wedding Patrika Pass for ${guestName}`}
            preset="gold"
            foilColor="#D8A94E"
            intensity={0.28}
            edgeSparkle={0.34}
            glare={0.24}
            frame={2.2}
            width={290}
            radius={18}
            tiltMax={12}
            hoverScale={1.03}
            idle={!reducedMotion}
            shadow
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setFlippedFallback((v) => !v)}
          className="relative h-[405px] w-[290px] cursor-pointer overflow-hidden rounded-[18px] border-2 border-zari bg-gradient-to-b from-silk-paper via-silk-ivory to-silk-cream p-5 text-center shadow-[0_24px_60px_rgba(43,20,16,0.22)] transition-transform duration-300"
          style={{
            transform: reducedMotion
              ? undefined
              : `perspective(1000px) rotateY(${gyroTilt.x * 9}deg) rotateX(${-gyroTilt.y * 7}deg)`,
          }}
        >
          <div className="flex h-full flex-col items-center justify-between rounded-[12px] border border-zari/50 px-4 py-5">
            {!flippedFallback ? (
              <>
                <div className="flex flex-col items-center">
                  <p className="font-devanagari text-xs font-semibold text-vermilion">
                    {weddingConfig.couple.devanagariInvocation}
                  </p>
                  <div className="mt-2.5 flex h-12 w-12 items-center justify-center rounded-full border-2 border-zari-bright bg-vermilion font-serif text-lg text-silk-ivory">
                    {weddingConfig.couple.monogram}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.26em] text-peacock uppercase">
                    {weddingConfig.vipPass.passLabel}
                  </p>
                  <p className="mt-4 text-[9px] font-semibold tracking-[0.22em] text-ink-muted uppercase">
                    Exclusively Prepared For
                  </p>
                  <p className="mt-1.5 font-serif text-3xl font-semibold text-vermilion">
                    {guestName}
                  </p>
                  <span className="mt-3.5 inline-block rounded-full border border-zari-bright bg-peacock px-4 py-1 text-[10px] font-semibold tracking-[0.18em] text-silk-ivory uppercase">
                    {weddingConfig.vipPass.seatTier}
                  </span>
                </div>
                <div>
                  <p className="font-serif text-lg font-semibold text-ink">
                    {weddingConfig.couple.groom} &amp; {weddingConfig.couple.bride}
                  </p>
                  <p className="mt-0.5 text-xs font-bold tracking-[0.22em] text-vermilion">
                    18 – 22 FEB 2027
                  </p>
                  <p className="mt-1.5 text-[10px] font-semibold tracking-[0.18em] text-ink-muted">
                    PASS NO. {passAssets?.passCode ?? fallbackCode}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col justify-between py-2">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.26em] text-peacock uppercase">
                    Celebration Itinerary
                  </p>
                  <p className="mt-1.5 font-serif text-2xl font-semibold text-vermilion">
                    {weddingConfig.mainDate.venueName}
                  </p>
                </div>
                <div className="space-y-2 text-left text-xs">
                  {weddingConfig.ceremonies.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-baseline justify-between gap-2"
                    >
                      <span className="font-serif text-base font-semibold text-vermilion">
                        {ev.name}
                      </span>
                      <span className="text-[10px] font-semibold text-peacock">
                        {ev.shortDay}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] font-bold tracking-[0.22em] text-vermilion uppercase">
                  {weddingConfig.couple.hashtag}
                </p>
              </div>
            )}
          </div>
        </button>
      )}

      <div className="mt-3.5 flex items-center gap-3 text-[10px] font-bold tracking-[0.16em] text-peacock uppercase">
        <span className="inline-flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-zari" />
          Tilt for Zari Foil
        </span>
        <span className="text-zari/60">·</span>
        <span className="inline-flex items-center gap-1">
          <RotateCw className="h-3 w-3 text-vermilion" />
          Tap to Flip
        </span>
      </div>
    </div>
  )
}
