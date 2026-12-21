/**
 * Subtle Web Audio API tactile micro-sound synthesizer + Haptics wrapper.
 * Zero external audio files required — ultra-lightweight and instant on mobile.
 */

let audioCtx: AudioContext | null = null
let isMuted = false
let lastScratchSoundAt = 0

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioContextCtor) return null
    audioCtx = new AudioContextCtor()
  }
  return audioCtx
}

/**
 * Must be invoked directly from a user gesture (e.g. "Tap to Ignite Diya" / "Enter")
 * so iOS Safari and mobile Chrome unlock Web Audio cleanly.
 */
export async function unlockAudio(): Promise<boolean> {
  const ctx = getAudioContext()
  if (!ctx) return false
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    return ctx.state === 'running'
  } catch {
    return false
  }
}

export function setAudioMuted(muted: boolean): void {
  isMuted = muted
}

export function getAudioMuted(): boolean {
  return isMuted
}

/**
 * Safe mobile haptic feedback wrapper (gracefully no-ops on desktop / iOS Safari).
 */
export function triggerHaptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern)
    } catch {
      // Ignore blocked vibration calls
    }
  }
}

/**
 * Warm temple-bell harmonic bloom when igniting the opening diya / entering the invite.
 */
export function playIgniteChime(): void {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const freqs = [392.0, 587.33, 783.99, 1174.66] // G4, D5, G5, D6 warm fifths

  freqs.forEach((freq, index) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = index === 0 ? 'sine' : 'triangle'
    osc.frequency.setValueAtTime(freq, now)

    const peak = 0.065 / (index + 1)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.04 + index * 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2 - index * 0.25)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now + index * 0.02)
    osc.stop(now + 2.3)
  })
}

/**
 * Delicate crystalline shimmer throttled during frosted-glass scratch dragging.
 */
export function playFrostShimmer(): void {
  if (isMuted) return
  const nowMs = performance.now()
  if (nowMs - lastScratchSoundAt < 110) return
  lastScratchSoundAt = nowMs

  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  const shimmerFreq = 1480 + Math.random() * 520
  osc.type = 'sine'
  osc.frequency.setValueAtTime(shimmerFreq, now)
  osc.frequency.exponentialRampToValueAtTime(shimmerFreq * 1.08, now + 0.09)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.018, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + 0.15)
}

/**
 * Lush ascending arpeggio chord played once the wedding date is fully revealed.
 */
export function playRevealChord(): void {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51] // C5 major9 shimmer

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const offset = i * 0.07

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + offset)

    gain.gain.setValueAtTime(0.0001, now + offset)
    gain.gain.exponentialRampToValueAtTime(0.05, now + offset + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 1.8)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now + offset)
    osc.stop(now + offset + 1.9)
  })
}

/**
 * Ascending auspicious blessing chime for each Haldi application tap (steps 1..3).
 */
export function playHaldiStepChime(step: number): void {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const scale = [392.0, 493.88, 587.33, 783.99] // G4, B4, D5, G5
  const base = scale[Math.max(0, Math.min(scale.length - 1, step - 1))]

  ;[1, 2].forEach((mult, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = idx === 0 ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(base * mult, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.08 : 0.035, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.76)
  })
}

/**
 * Joyful Dhol / Tabla celebratory rhythm + golden bell shimmer for the 4th Haldi tap dance burst.
 */
export function playDholCelebration(): void {
  if (isMuted) return
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  // Four upbeat rhythmic dhol hits: Dha - Dhin - Dhin - Dha!
  const hits = [
    { t: 0.0, f: 138, hi: 290 },
    { t: 0.22, f: 158, hi: 340 },
    { t: 0.42, f: 158, hi: 340 },
    { t: 0.64, f: 132, hi: 392 },
  ]

  hits.forEach((hit) => {
    const bass = ctx.createOscillator()
    const bg = ctx.createGain()
    bass.type = 'sine'
    bass.frequency.setValueAtTime(hit.f * 1.45, now + hit.t)
    bass.frequency.exponentialRampToValueAtTime(hit.f, now + hit.t + 0.08)
    bg.gain.setValueAtTime(0.0001, now + hit.t)
    bg.gain.exponentialRampToValueAtTime(0.16, now + hit.t + 0.01)
    bg.gain.exponentialRampToValueAtTime(0.0001, now + hit.t + 0.28)
    bass.connect(bg)
    bg.connect(ctx.destination)
    bass.start(now + hit.t)
    bass.stop(now + hit.t + 0.3)

    const treble = ctx.createOscillator()
    const tg = ctx.createGain()
    treble.type = 'triangle'
    treble.frequency.setValueAtTime(hit.hi, now + hit.t)
    tg.gain.setValueAtTime(0.0001, now + hit.t)
    tg.gain.exponentialRampToValueAtTime(0.05, now + hit.t + 0.01)
    tg.gain.exponentialRampToValueAtTime(0.0001, now + hit.t + 0.22)
    treble.connect(tg)
    tg.connect(ctx.destination)
    treble.start(now + hit.t)
    treble.stop(now + hit.t + 0.24)
  })

  playRevealChord()
}

