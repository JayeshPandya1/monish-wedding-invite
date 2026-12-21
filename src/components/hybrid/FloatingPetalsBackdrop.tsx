import { useMemo } from 'react'

interface PetalConfig {
  id: number
  left: string
  size: number
  duration: number
  delay: number
  opacity: number
  color: string
  shape: 'petal' | 'spark'
}

/**
 * Lightweight atmospheric drifting rose & marigold petals floating softly
 * down the editorial blush-ivory second half (inspired by Video 2).
 */
export function FloatingPetalsBackdrop() {
  const petals = useMemo<PetalConfig[]>(() => {
    const colors = [
      'rgba(224, 152, 168, 0.42)',
      'rgba(235, 178, 190, 0.36)',
      'rgba(244, 206, 160, 0.38)',
      'rgba(205, 118, 138, 0.28)',
      'rgba(230, 182, 92, 0.32)',
    ]
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${(i * 5.8 + (i % 3) * 2.4) % 98}%`,
      size: 7 + (i % 4) * 3.5,
      duration: 13 + (i % 5) * 3.2,
      delay: -(i * 1.9),
      opacity: 0.42 + (i % 3) * 0.14,
      color: colors[i % colors.length],
      shape: i % 5 === 0 ? 'spark' : 'petal',
    }))
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {petals.map((petal) => (
        <span
          key={petal.id}
          style={{
            position: 'absolute',
            left: petal.left,
            top: '-24px',
            width: `${petal.size}px`,
            height: `${petal.shape === 'petal' ? petal.size * 1.35 : petal.size * 0.65}px`,
            backgroundColor: petal.color,
            borderRadius:
              petal.shape === 'petal'
                ? '75% 15% 75% 15%'
                : '2px',
            opacity: petal.opacity,
            filter: petal.id % 4 === 0 ? 'blur(1px)' : undefined,
            animation: `petal-drift ${petal.duration}s linear ${petal.delay}s infinite`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  )
}
