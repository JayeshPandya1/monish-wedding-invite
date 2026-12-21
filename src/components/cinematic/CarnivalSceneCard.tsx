import { useCallback, useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Clock, MapPin, Music, RotateCcw, Sparkles } from 'lucide-react'
import type { CeremonyEvent } from '@/data/weddingConfig'
import { usePrefersReducedMotion } from '@/hooks/useMotionPreferences'
import {
  playDholCelebration,
  playHaldiStepChime,
  triggerHaptic,
  unlockAudio,
} from '@/utils/audio'

gsap.registerPlugin(ScrollTrigger)

interface CarnivalSceneCardProps {
  event: CeremonyEvent
}

interface ColorParticle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
  decay: number
  color: string
  kind: 'powder' | 'petal' | 'spark'
  rot: number
  vr: number
}

const HALDI_GULAL_COLORS = [
  '#FFBE1A',
  '#F59E0B',
  '#FF6B35',
  '#E63946',
  '#EC4899',
  '#FDE047',
]

const STEP_MESSAGES = [
  'Tap the Haldi bowl to bless Monish first (1 / 4)',
  'Haldi applied to Monish! Tap again for Nandani (2 / 4)',
  'Haldi applied to Nandani! Tap for both cheeks (3 / 4)',
  'One last auspicious tap to start the Carnival Dance! (4 / 4)',
  'Haldi Carnival Begins! Scroll or replay below',
]

/**
 * Interactive 4-Step Hindu Haldi & Carnival Ritual Stage:
 * - Zooms closely onto Monish & Nandani seated right in front of the guest.
 * - Features an interactive Brass Ubtan Bowl filled with golden Haldi & fresh Mango Leaves (Aam ke Patte).
 * - Taps 1–3 animate a mango leaf dipping into the brass bowl and brushing glowing Haldi directly onto
 *   Monish & Nandani's cheeks (traditionally Groom first, then Bride, then joyful double-coat).
 * - Tap 4 bursts into a full-courtyard Haldi Carnival Dance celebration with rhythmic dhol beats,
 *   exploding gulal & marigold petals, and smoothly unfurls the Event Date, Venue & Attire Palette!
 */
export function CarnivalSceneCard({ event }: CarnivalSceneCardProps) {
  const reducedMotion = usePrefersReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const toranRef = useRef<HTMLDivElement>(null)
  const stageWrapperRef = useRef<HTMLDivElement>(null)
  const sceneZoomRef = useRef<HTMLDivElement>(null)
  const leafRef = useRef<HTMLDivElement>(null)
  const bowlRef = useRef<HTMLButtonElement>(null)
  const detailsRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<ColorParticle[]>([])
  const danceTweenRef = useRef<gsap.core.Timeline | null>(null)

  const [step, setStep] = useState(0) // 0..4
  const [isApplying, setIsApplying] = useState(false)
  const [detailsUnlocked, setDetailsUnlocked] = useState(false)

  const spawnBurst = useCallback(
    (normX: number, normY: number, count = 52) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const cx = normX * rect.width
      const cy = normY * rect.height

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const kindRand = Math.random()
        const kind: ColorParticle['kind'] =
          kindRand < 0.54 ? 'powder' : kindRand < 0.85 ? 'petal' : 'spark'

        const speed =
          kind === 'powder'
            ? 1.2 + Math.random() * 4.8
            : kind === 'petal'
              ? 1.5 + Math.random() * 4.2
              : 2.0 + Math.random() * 5.2

        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'petal' ? 2.0 : 0.9),
          r:
            kind === 'powder'
              ? 6 + Math.random() * 14
              : kind === 'petal'
                ? 4.5 + Math.random() * 4.2
                : 1.8 + Math.random() * 2.2,
          alpha: kind === 'powder' ? 0.68 : 0.95,
          decay:
            kind === 'powder'
              ? 0.015 + Math.random() * 0.01
              : 0.0085 + Math.random() * 0.007,
          color:
            HALDI_GULAL_COLORS[
              Math.floor(Math.random() * HALDI_GULAL_COLORS.length)
            ],
          kind,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.16,
        })
      }

      if (particlesRef.current.length > 260) {
        particlesRef.current.splice(0, particlesRef.current.length - 260)
      }
    },
    [],
  )

  // 60fps HTML5 Canvas Particle Loop (turmeric dust, gulal clouds & marigold showers)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 1
    let height = 1
    let rafId = 0
    let alive = true
    let visible = false
    let tick = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting)
      },
      { threshold: 0.1 },
    )
    io.observe(canvas)

    const render = () => {
      if (!alive) return
      rafId = requestAnimationFrame(render)
      if (!visible) return

      ctx.clearRect(0, 0, width, height)
      tick++

      // Extra festive marigold rain once they start dancing (step === 4)
      const petalInterval = step >= 4 ? 10 : 34
      if (!reducedMotion && tick % petalInterval === 0 && particlesRef.current.length < 200) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: -10,
          vx: (Math.random() - 0.5) * 0.9,
          vy: 0.85 + Math.random() * 1.15,
          r: 4 + Math.random() * 3.8,
          alpha: 0.9,
          decay: 0.0032,
          color:
            step >= 4
              ? HALDI_GULAL_COLORS[Math.floor(Math.random() * HALDI_GULAL_COLORS.length)]
              : Math.random() > 0.35
                ? '#F59E0B'
                : '#FFBE1A',
          kind: 'petal',
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.08,
        })
      }

      const list = particlesRef.current
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.vx *= p.kind === 'powder' ? 0.93 : 0.985
        p.vy *= p.kind === 'powder' ? 0.93 : 0.99
        p.vy += p.kind === 'powder' ? 0.024 : 0.045
        p.x += p.vx + (p.kind === 'petal' ? Math.sin(tick * 0.045 + i) * 0.3 : 0)
        p.y += p.vy
        p.rot += p.vr
        if (p.kind === 'powder') p.r += 0.36
        p.alpha -= p.decay

        if (p.alpha <= 0.01 || p.y > height + 24) {
          list.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(0, p.alpha)

        if (p.kind === 'powder') {
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r)
          g.addColorStop(0, p.color)
          g.addColorStop(1, 'rgba(255, 190, 26, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.kind === 'petal') {
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.68, 0, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = '#FFF8CC'
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.restore()
      }
    }

    rafId = requestAnimationFrame(render)
    return () => {
      alive = false
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
    }
  }, [reducedMotion, step])

  // Bunting drop entrance on scroll
  useEffect(() => {
    const section = sectionRef.current
    if (!section || reducedMotion) return

    const ctx = gsap.context(() => {
      if (toranRef.current) {
        gsap.fromTo(
          toranRef.current,
          { y: -40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'elastic.out(1, 0.55)',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              once: true,
            },
          },
        )
      }
    }, section)

    return () => ctx.revert()
  }, [reducedMotion])

  // Clean up dance timeline on unmount
  useEffect(() => {
    return () => {
      danceTweenRef.current?.kill()
    }
  }, [])

  // Unfurl event details smoothly when unlocked
  useEffect(() => {
    if (!detailsUnlocked || !detailsRef.current || reducedMotion) return
    gsap.fromTo(
      detailsRef.current,
      { y: 24, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.72, ease: 'power3.out' },
    )
  }, [detailsUnlocked, reducedMotion])

  const startDanceCelebration = useCallback(() => {
    if (!sceneZoomRef.current || reducedMotion) return
    danceTweenRef.current?.kill()

    // Pull back from close-up to full joyous courtyard, then launch rhythmic celebratory dhol dance bounce!
    const tl = gsap.timeline()
    tl.to(sceneZoomRef.current, {
      scale: 1.03,
      duration: 0.65,
      ease: 'back.out(1.6)',
    }).to(sceneZoomRef.current, {
      y: -7,
      rotation: 1.15,
      scale: 1.06,
      duration: 0.24,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      repeatRefresh: false,
    })

    danceTweenRef.current = tl
  }, [reducedMotion])

  const handleApplyHaldi = async () => {
    if (isApplying) return

    // If already celebrating (step 4), extra taps keep firing fun color bursts!
    if (step >= 4) {
      await unlockAudio()
      triggerHaptic(12)
      playHaldiStepChime(4)
      spawnBurst(0.28 + Math.random() * 0.44, 0.25 + Math.random() * 0.4, 58)
      return
    }

    await unlockAudio()
    const nextStep = step + 1
    setIsApplying(true)

    // Subtle press spring on the brass Haldi bowl
    if (bowlRef.current && !reducedMotion) {
      gsap.fromTo(
        bowlRef.current,
        { scale: 0.92 },
        { scale: 1, duration: 0.42, ease: 'elastic.out(1.2, 0.5)' },
      )
    }

    // Target coordinates inside the stage viewport for the animated Mango Leaf sweep
    // (When zoomed 1.65x centered at 50% 53%, Monish's cheek is around ~37% X / ~47% Y, Nandani's ~61% X / ~47% Y)
    const leafTarget =
      nextStep === 1
        ? { x: -46, y: -158, rot: -28, burstX: 0.37, burstY: 0.47 } // Monish's cheek
        : nextStep === 2
          ? { x: 46, y: -156, rot: 26, burstX: 0.61, burstY: 0.47 } // Nandani's cheek
          : nextStep === 3
            ? { x: 0, y: -164, rot: -10, burstX: 0.5, burstY: 0.45 } // Both cheeks joyful coat
            : { x: 0, y: -170, rot: 0, burstX: 0.5, burstY: 0.46 } // Grand Dance Burst!

    if (reducedMotion || !leafRef.current) {
      setStep(nextStep)
      if (nextStep < 4) {
        triggerHaptic(14)
        playHaldiStepChime(nextStep)
        spawnBurst(leafTarget.burstX, leafTarget.burstY, 44)
      } else {
        triggerHaptic([20, 35, 25, 35, 30])
        playDholCelebration()
        setDetailsUnlocked(true)
        spawnBurst(0.5, 0.45, 95)
      }
      setIsApplying(false)
      return
    }

    // Animate the fresh green Mango Leaf dipping out of the brass Haldi bowl and brushing their cheek!
    const leafEl = leafRef.current
    const tl = gsap.timeline({
      onComplete: () => {
        setIsApplying(false)
      },
    })

    tl.set(leafEl, { opacity: 1, x: 0, y: 0, rotation: 0, scale: 0.85 })
      .to(leafEl, {
        x: leafTarget.x,
        y: leafTarget.y,
        rotation: leafTarget.rot,
        scale: 1.18,
        duration: 0.34,
        ease: 'power2.out',
      })
      // Gentle authentic upward cheek-daubing stroke!
      .to(leafEl, {
        x: leafTarget.x + (nextStep === 2 ? -12 : 12),
        y: leafTarget.y - 12,
        rotation: leafTarget.rot + (nextStep === 2 ? -16 : 16),
        duration: 0.16,
        ease: 'sine.inOut',
        onStart: () => {
          setStep(nextStep)
          if (nextStep < 4) {
            triggerHaptic(14)
            playHaldiStepChime(nextStep)
            spawnBurst(leafTarget.burstX, leafTarget.burstY, 46)

            // Playful joyful laugh bounce on the couple
            if (sceneZoomRef.current) {
              gsap.fromTo(
                sceneZoomRef.current,
                { y: 0 },
                { y: -6, duration: 0.14, yoyo: true, repeat: 1, ease: 'sine.out' },
              )
            }
          } else {
            // STEP 4: GRAND CARNIVAL HALDI DANCE EXPLOSION!
            triggerHaptic([22, 35, 28, 35, 34])
            playDholCelebration()
            spawnBurst(0.3, 0.48, 65)
            spawnBurst(0.7, 0.48, 65)
            window.setTimeout(() => spawnBurst(0.5, 0.34, 70), 180)

            // Stage confetti pop
            if (stageWrapperRef.current) {
              const r = stageWrapperRef.current.getBoundingClientRect()
              confetti({
                particleCount: 52,
                spread: 85,
                startVelocity: 28,
                gravity: 0.72,
                origin: {
                  x: (r.left + r.width / 2) / window.innerWidth,
                  y: Math.max(0.2, Math.min(0.85, (r.top + r.height * 0.45) / window.innerHeight)),
                },
                colors: ['#FFBE1A', '#F59E0B', '#E63946', '#EC4899', '#FAF3E2'],
                disableForReducedMotion: true,
              })
            }

            startDanceCelebration()
            setDetailsUnlocked(true)
          }
        },
      })
      .to(leafEl, {
        x: 0,
        y: 8,
        rotation: 0,
        scale: 0.75,
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
      })
  }

  const handleReplay = () => {
    danceTweenRef.current?.kill()
    setStep(0)
    setDetailsUnlocked(false)
    if (sceneZoomRef.current) {
      gsap.to(sceneZoomRef.current, {
        scale: 1.62,
        y: 0,
        rotation: 0,
        duration: 0.55,
        ease: 'power2.out',
      })
    }
    triggerHaptic(10)
  }

  // Keep zoomed close-up (1.62x) on Monish & Nandani's faces while applying Haldi (steps 0–3)
  useEffect(() => {
    if (!sceneZoomRef.current) return
    if (step === 0) {
      gsap.set(sceneZoomRef.current, {
        scale: 1.62,
        transformOrigin: '50% 53%',
        y: 0,
        rotation: 0,
      })
    }
  }, [step])

  return (
    <section
      ref={sectionRef}
      id="ceremony-carnival"
      className="relative overflow-hidden border-t-2 border-zari/60 bg-gradient-to-b from-[#FFF3CD] via-[#FDE6AE] to-[#FAF3E2] pb-12 pt-0"
    >
      {/* Elastic Carnival Bunting & Mango-Leaf / Marigold Toran */}
      <div
        ref={toranRef}
        aria-hidden="true"
        className="relative z-20 -mb-2 w-full overflow-hidden"
      >
        <svg viewBox="0 0 390 54" className="block h-12 w-full">
          <path
            d="M0 6 Q98 24 195 10 Q292 24 390 6"
            fill="none"
            stroke="#962426"
            strokeWidth="1.8"
          />
          {[
            { x: 26, y: 12, c: '#E63946' },
            { x: 64, y: 16, c: '#F59E0B' },
            { x: 102, y: 18, c: '#155D63' },
            { x: 140, y: 16, c: '#EC4899' },
            { x: 178, y: 12, c: '#E69F24' },
            { x: 212, y: 12, c: '#962426' },
            { x: 250, y: 16, c: '#155D63' },
            { x: 288, y: 18, c: '#F59E0B' },
            { x: 326, y: 16, c: '#EC4899' },
            { x: 364, y: 12, c: '#E69F24' },
          ].map((flag) => (
            <polygon
              key={flag.x}
              points={`${flag.x - 13},${flag.y} ${flag.x + 13},${flag.y} ${flag.x},${flag.y + 24}`}
              fill={flag.c}
              stroke="#FAF3E2"
              strokeWidth="0.9"
            />
          ))}
          {[45, 121, 195, 269, 345].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1="14" x2={cx} y2="34" stroke="#B5811F" strokeWidth="1.2" />
              <circle cx={cx} cy="37" r="6" fill="#FF9F1C" stroke="#FFF8DC" strokeWidth="1" />
              <circle cx={cx} cy="37" r="2.4" fill="#FFE066" />
            </g>
          ))}
        </svg>
      </div>

      {/* Vermilion Spine Diamond */}
      <span
        aria-hidden="true"
        className="absolute left-[18px] top-[64px] z-30 flex h-3.5 w-3.5 -translate-x-1/2 rotate-45 border border-silk-paper bg-vermilion shadow-[0_0_12px_rgba(150,36,38,0.55)]"
      />

      {/* Header Band */}
      <div className="relative z-20 px-6 pb-4 pt-3 pl-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold tracking-[0.26em] text-vermilion uppercase">
            01 · INTERACTIVE HALDI &amp; CARNIVAL
          </span>
          <span className="rounded-full bg-vermilion px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-silk-paper uppercase shadow-xs">
            {step >= 4 ? '18 FEB · 10:00 AM' : `BLESSING ${step} / 4`}
          </span>
        </div>

        <h2 className="mt-2 font-serif text-[40px] leading-[1.02] font-normal text-ink">
          {event.name}
        </h2>
        <p className="mt-0.5 font-serif text-base italic text-vermilion">
          {STEP_MESSAGES[Math.min(step, STEP_MESSAGES.length - 1)]}
        </p>
      </div>

      {/* INTERACTIVE 4-TAP HALDI STAGE + BRASS UBTAN BOWL */}
      <div ref={stageWrapperRef} className="relative px-4">
        <div
          onClick={handleApplyHaldi}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleApplyHaldi()
            }
          }}
          aria-label="Apply Haldi to Monish and Nandani using mango leaves"
          className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[22px] border-2 border-zari/85 bg-[#FBE4A8] shadow-[0_24px_56px_-12px_rgba(150,36,38,0.3)] select-none"
        >
          {/* Zoomable & Danceable Couple Artwork + Precision Face Haldi Smudges */}
          <div
            ref={sceneZoomRef}
            className="relative h-full w-full will-change-transform"
            style={{
              transform: step >= 4 ? undefined : 'scale(1.62)',
              transformOrigin: '50% 53%',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}carnival-haldi-scene.jpg`}
              alt="Monish and Nandani celebrating Haldi and Carnival"
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover"
            />

            {/* STEP 1+: Authentic Organic Golden Haldi Paste Smudge on MONISH'S Left Cheek */}
            {step >= 1 ? (
              <svg
                viewBox="0 0 60 44"
                aria-hidden="true"
                className="pointer-events-none absolute left-[42.4%] top-[53.1%] h-[2.8%] w-[3.5%] drop-shadow-[0_0_5px_rgba(255,190,26,0.95)]"
              >
                <path
                  d="M8 20 C16 8, 44 10, 52 22 C54 32, 36 38, 18 34 C8 32, 4 26, 8 20 Z"
                  fill="#FFB81C"
                  fillOpacity="0.92"
                />
                <ellipse cx="28" cy="21" rx="12" ry="5" fill="#FFE66D" fillOpacity="0.85" />
              </svg>
            ) : null}

            {/* STEP 2+: Authentic Organic Golden Haldi Paste Smudge on NANDANI'S Right Cheek */}
            {step >= 2 ? (
              <svg
                viewBox="0 0 60 44"
                aria-hidden="true"
                className="pointer-events-none absolute left-[53.8%] top-[53.1%] h-[2.8%] w-[3.5%] drop-shadow-[0_0_5px_rgba(255,190,26,0.95)]"
              >
                <path
                  d="M10 18 C22 8, 46 12, 52 24 C50 34, 34 38, 18 34 C8 30, 6 24, 10 18 Z"
                  fill="#FFB81C"
                  fillOpacity="0.92"
                />
                <ellipse cx="32" cy="21" rx="12" ry="5" fill="#FFE66D" fillOpacity="0.85" />
              </svg>
            ) : null}

            {/* STEP 3+: Playful Second Haldi Coat on Opposite Cheeks & Foreheads */}
            {step >= 3 ? (
              <>
                <svg
                  viewBox="0 0 60 44"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[45.8%] top-[53.2%] h-[2.6%] w-[3.2%] drop-shadow-[0_0_5px_rgba(255,174,0,0.95)]"
                >
                  <path
                    d="M10 20 C20 10, 44 12, 50 24 C46 34, 26 36, 12 30 Z"
                    fill="#F59E0B"
                    fillOpacity="0.9"
                  />
                  <ellipse cx="30" cy="22" rx="9" ry="4.5" fill="#FDE047" fillOpacity="0.85" />
                </svg>
                <svg
                  viewBox="0 0 60 44"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[51.0%] top-[53.3%] h-[2.6%] w-[3.2%] drop-shadow-[0_0_5px_rgba(255,174,0,0.95)]"
                >
                  <path
                    d="M12 18 C24 10, 46 14, 48 26 C44 34, 24 36, 12 28 Z"
                    fill="#F59E0B"
                    fillOpacity="0.9"
                  />
                  <ellipse cx="30" cy="22" rx="9" ry="4.5" fill="#FDE047" fillOpacity="0.85" />
                </svg>
                {/* Auspicious haldi forehead tilak glow on both */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[44.8%] top-[49.3%] h-1.5 w-1 rounded-full bg-[#FFE047] shadow-[0_0_6px_#FFBE1A]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[52.8%] top-[49.5%] h-1.5 w-1 rounded-full bg-[#FFE047] shadow-[0_0_6px_#FFBE1A]"
                />
              </>
            ) : null}
          </div>

          {/* Step 4 Festive Dance Spotlight Shimmer & Banner */}
          {step >= 4 ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,224,102,0.22),transparent_60%)] animate-pulse"
              />
              <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zari-bright bg-vermilion/95 px-3.5 py-1 text-[10px] font-bold tracking-[0.2em] text-silk-paper uppercase shadow-lg">
                  <Music className="h-3 w-3 text-zari-bright animate-bounce" />
                  Let’s Dance! · Haldi Carnival Unlocked
                </span>
              </div>
            </>
          ) : null}

          {/* 60fps Haldi Powder & Marigold Shower Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Animated Fresh Green Mango Leaf (Aam ka Patta) Dipped in Golden Haldi */}
          <div
            ref={leafRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 left-1/2 z-30 -ml-7 h-16 w-14 opacity-0 will-change-transform"
          >
            <svg viewBox="0 0 64 76" className="h-full w-full drop-shadow-[0_6px_12px_rgba(43,20,16,0.35)]">
              {/* Mango leaf stem */}
              <path d="M32 72 L32 54" stroke="#2D5A27" strokeWidth="3" strokeLinecap="round" />
              {/* Fresh auspicious green mango leaf */}
              <path
                d="M32 6 C50 20, 52 46, 32 58 C12 46, 14 20, 32 6 Z"
                fill="#2E7D32"
                stroke="#1B5E20"
                strokeWidth="1.5"
              />
              <path d="M32 10 L32 56" stroke="#81C784" strokeWidth="1.2" strokeOpacity="0.7" />
              {/* Glowing golden haldi paste coating the leaf tip! */}
              <path
                d="M32 5 C42 13, 46 24, 42 32 C36 37, 28 37, 22 32 C18 24, 22 13, 32 5 Z"
                fill="#FFB81C"
              />
              <circle cx="32" cy="18" r="5" fill="#FFF08A" fillOpacity="0.85" />
            </svg>
          </div>

          {/* Interactive Brass Haldi Bowl (Ubtan Katori) Docked at Bottom Center */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center bg-gradient-to-t from-ink/85 via-ink/50 to-transparent pb-3.5 pt-10">
            <button
              ref={bowlRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleApplyHaldi()
              }}
              className="group relative flex cursor-pointer items-center gap-3 rounded-full border-2 border-zari-bright bg-silk-paper/95 py-1.5 pl-2 pr-4 shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-transform hover:scale-[1.03] active:scale-95"
            >
              {/* Ornate Brass Bowl + Mango Leaves SVG */}
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF2C2]">
                <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
                  {/* Two fresh mango leaves dipping out of the haldi bowl */}
                  <path
                    d="M24 28 C12 18, 12 8, 22 8 C28 12, 29 20, 26 28 Z"
                    fill="#2E7D32"
                    stroke="#1B5E20"
                    strokeWidth="1"
                  />
                  <path
                    d="M40 28 C52 18, 52 8, 42 8 C36 12, 35 20, 38 28 Z"
                    fill="#388E3C"
                    stroke="#1B5E20"
                    strokeWidth="1"
                  />
                  {/* Mound of glowing golden Haldi Ubtan paste */}
                  <ellipse cx="32" cy="30" rx="18" ry="8" fill="#FFB81C" />
                  <ellipse cx="32" cy="28" rx="12" ry="5" fill="#FFE066" />
                  {/* Engraved antique brass katori bowl */}
                  <path
                    d="M11 31 Q32 37 53 31 Q50 52 32 54 Q14 52 11 31 Z"
                    fill="#C48A24"
                    stroke="#7C510B"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M15 35 Q32 40 49 35"
                    fill="none"
                    stroke="#FFF0B8"
                    strokeWidth="1.2"
                    strokeOpacity="0.7"
                  />
                  <path d="M22 53 Q32 57 42 53 L39 57 Q32 59 25 57 Z" fill="#8C5D10" />
                </svg>
              </div>

              <div className="text-left">
                <p className="flex items-center gap-1 text-[10px] font-extrabold tracking-[0.18em] text-vermilion uppercase">
                  <Sparkles className="h-3 w-3 text-zari" />
                  {step >= 4 ? 'Tap to Splash More!' : 'Tap Haldi Bowl'}
                </p>
                {/* 4-Step Progress Dots */}
                <div className="mt-1 flex items-center gap-1.5">
                  {[1, 2, 3, 4].map((dot) => (
                    <span
                      key={dot}
                      className={`h-2 w-5 rounded-full transition-all duration-300 ${
                        step >= dot
                          ? 'bg-gradient-to-r from-vermilion to-zari-bright shadow-[0_0_6px_rgba(230,159,36,0.8)]'
                          : 'bg-zari/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* UNLOCKED EVENT DETAILS (Springs open on Tap #4 — with instant accessibility skip for elders) */}
      <div className="relative z-20 mt-6 px-6 pl-12">
        {!detailsUnlocked ? (
          <div className="rounded-2xl border border-dashed border-zari/65 bg-silk-paper/75 px-4 py-4 text-center">
            <p className="text-[11px] font-semibold tracking-wide text-ink">
              Apply Haldi 4 times with mango leaves to start the dance &amp; reveal the Carnival timing, venue &amp; attire!
            </p>
            <button
              type="button"
              onClick={() => {
                setStep(4)
                setDetailsUnlocked(true)
                startDanceCelebration()
              }}
              className="mt-2 cursor-pointer text-[10px] font-bold tracking-[0.2em] text-peacock underline underline-offset-4 uppercase hover:text-vermilion"
            >
              Skip &amp; Show Details
            </button>
          </div>
        ) : (
          <div ref={detailsRef}>
            <div className="rounded-2xl border border-zari/65 bg-silk-paper/95 p-4 shadow-[0_14px_34px_rgba(150,36,38,0.12)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold tracking-[0.24em] text-peacock uppercase">
                  Carnival Details Unveiled
                </span>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold tracking-wider text-vermilion uppercase hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Replay Haldi
                </button>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-ink/85">
                {event.description}
              </p>

              <div className="mt-3.5 space-y-2 border-y border-zari/35 py-3 text-[11px] text-ink">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Clock className="h-3.5 w-3.5 text-vermilion" />
                    {event.dateLabel}
                  </span>
                  <span className="font-bold text-vermilion">
                    {event.timeLabel}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 text-peacock" />
                  <span>
                    {event.venueName} · {event.venueZone}
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold tracking-[0.22em] text-ink-muted uppercase">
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
                    <span className="text-[11px] font-semibold text-ink">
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
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-peacock px-3.5 py-1.5 text-[10px] font-bold tracking-wider text-silk-ivory uppercase shadow-sm transition-colors hover:bg-peacock-deep"
                >
                  <MapPin className="h-3 w-3 text-zari-bright" />
                  Maps
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
