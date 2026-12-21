interface AltitudeRailHudProps {
  activeId: string
}

const WAYPOINTS = [
  { id: 'ascent-start', label: 'Patrika' },
  { id: 'ceremony-carnival', label: '18 · AM' },
  { id: 'ceremony-mayra', label: '18 · PM' },
  { id: 'ceremony-sangeet', label: 'Sangeet' },
  { id: 'ceremony-baraat', label: '20 · Baraat' },
  { id: 'ceremony-reception', label: '22 · Climax' },
]

/**
 * Whisper-thin floating altitude navigation rail so guests can feel
 * the vertical progression or jump straight to any ceremony date.
 */
export function AltitudeRailHud({ activeId }: AltitudeRailHudProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <nav
      aria-label="Wedding altitude timeline navigation"
      className="fixed right-2 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 sm:flex"
    >
      {WAYPOINTS.map((wp) => {
        const active = wp.id === activeId
        return (
          <button
            key={wp.id}
            type="button"
            onClick={() => scrollTo(wp.id)}
            className="group flex cursor-pointer items-center gap-1.5 rounded-full bg-silk-paper/80 px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] uppercase shadow-sm backdrop-blur-sm transition-all hover:bg-silk-paper"
          >
            <span
              className={
                active ? 'text-vermilion' : 'text-ink-muted group-hover:text-ink'
              }
            >
              {wp.label}
            </span>
            <span
              className={`h-2 w-2 rounded-full transition-all ${
                active
                  ? 'scale-125 bg-vermilion shadow-[0_0_8px_rgba(150,36,38,0.6)]'
                  : 'bg-zari/50 group-hover:bg-peacock'
              }`}
            />
          </button>
        )
      })}
    </nav>
  )
}
