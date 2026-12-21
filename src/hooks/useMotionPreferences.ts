import { useEffect, useState } from 'react'

/**
 * Tracks the user's `prefers-reduced-motion` accessibility preference.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

let cachedWebGL2Support: boolean | null = null

/**
 * Detects whether WebGL2 is genuinely available without leaking contexts.
 */
export function detectWebGL2Support(): boolean {
  if (typeof document === 'undefined') return false
  if (cachedWebGL2Support !== null) return cachedWebGL2Support
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    })
    cachedWebGL2Support = Boolean(gl)
    if (gl) {
      const loseExt = gl.getExtension('WEBGL_lose_context')
      loseExt?.loseContext()
    }
  } catch {
    cachedWebGL2Support = false
  }
  return cachedWebGL2Support
}

export interface TiltOffset {
  /** Normalized range roughly -1 to 1 */
  x: number
  y: number
}

/**
 * Gentle gyroscope orientation tracker for mobile devices (gracefully silent if unsupported).
 */
export function useDeviceOrientationTilt(enabled: boolean): TiltOffset {
  const [tilt, setTilt] = useState<TiltOffset>({ x: 0, y: 0 })

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    if (!('DeviceOrientationEvent' in window)) return

    let rafId = 0
    let latestX = 0
    let latestY = 0

    const flush = () => {
      rafId = 0
      setTilt({ x: latestX, y: latestY })
    }

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      latestX = clamp(event.gamma / 28)
      latestY = clamp((event.beta - 42) / 28)
      if (!rafId) {
        rafId = requestAnimationFrame(flush)
      }
    }

    window.addEventListener('deviceorientation', handleOrientation, {
      passive: true,
    })

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [enabled])

  return tilt
}
