import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface StorySlide {
  id: string
  caption: string
  subtitle: string
  image: string
  objectPos: string
}

const STORY_SLIDES: StorySlide[] = [
  {
    id: 'spotlight',
    caption: 'Reaching for you',
    subtitle: 'Two hearts, one spotlight',
    image: './curtain-couple-spotlight.jpg',
    objectPos: '50% 62%',
  },
  {
    id: 'carnival',
    caption: 'Colors & laughter',
    subtitle: '18 Feb · Rifle Club, Ahmedabad',
    image: './carnival-haldi-scene.jpg',
    objectPos: '50% 56%',
  },
  {
    id: 'mandap',
    caption: 'Sacred promises',
    subtitle: '20 Feb · KTS Garden, Udaipur',
    image: './ceremony-baraat.jpg',
    objectPos: '50% 42%',
  },
]

/**
 * ACT 2 · SECTION 3 — Inspired by Video 2 ("MOMENTS · Our Story"):
 * Swipeable arch-framed portrait showcase with delicate gold hairline rim
 * and floating white caption ribbon pill. Ready for pre-wedding photos later.
 */
export function OurStoryArchCarousel() {
  const [index, setIndex] = useState(0)

  const prev = () => setIndex((i) => (i - 1 + STORY_SLIDES.length) % STORY_SLIDES.length)
  const next = () => setIndex((i) => (i + 1) % STORY_SLIDES.length)

  return (
    <section
      id="our-story"
      className="relative z-10 flex w-full flex-col items-center px-5 pb-16 pt-8 sm:pb-20"
    >
      <p className="text-[11px] font-semibold tracking-[0.26em] text-[#9E5E6E] uppercase">
        Moments
      </p>
      <h2 className="mt-2 font-serif text-[36px] leading-tight font-medium text-[#7D1935] sm:text-[42px]">
        Our Story
      </h2>

      {/* Arched Portrait Frame */}
      <div className="relative mt-8 flex items-center justify-center">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous moment"
          className="absolute -left-5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2C8CC] bg-white/90 text-[#7D1935] shadow-md backdrop-blur-sm transition hover:bg-white sm:-left-12"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="relative h-[328px] w-[258px] overflow-hidden rounded-t-[135px] rounded-b-[24px] border border-[#E6CFD2] bg-white p-2 shadow-[0_26px_54px_-18px_rgba(76,11,29,0.22)] sm:h-[354px] sm:w-[278px]">
          <div className="relative h-full w-full overflow-hidden rounded-t-[126px] rounded-b-[18px]">
            <img
              key={STORY_SLIDES[index].id}
              src={STORY_SLIDES[index].image}
              alt={STORY_SLIDES[index].caption}
              className="h-full w-full object-cover transition-all duration-700"
              style={{ objectPosition: STORY_SLIDES[index].objectPos }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-t-[126px] rounded-b-[18px] ring-1 ring-inset ring-[#E6C57D]/60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/38 to-transparent"
            />
          </div>

          {/* Floating Caption Pill (exact Video 2 styling) */}
          <div className="absolute bottom-5 left-1/2 z-10 w-[82%] -translate-x-1/2 rounded-full border border-[#F0DFE2] bg-white/95 px-4 py-1.5 text-center shadow-md backdrop-blur-sm">
            <p className="font-serif text-[14px] font-medium italic text-[#7D1935]">
              {STORY_SLIDES[index].caption}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next moment"
          className="absolute -right-5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2C8CC] bg-white/90 text-[#7D1935] shadow-md backdrop-blur-sm transition hover:bg-white sm:-right-12"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Slide Subtitle & Dots */}
      <p className="mt-4 text-xs text-[#8A636A]">
        {STORY_SLIDES[index].subtitle}
      </p>

      <div className="mt-3 flex items-center gap-2">
        {STORY_SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={s.caption}
            className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
              idx === index ? 'w-5 bg-[#7D1935]' : 'w-1.5 bg-[#D9BDC2]'
            }`}
          />
        ))}
      </div>

      <p className="mt-3 text-[10px] font-semibold tracking-[0.22em] text-[#9A7078] uppercase">
        &lsaquo; &rsaquo; Swipe to see more · Ready for your pre-wedding photos
      </p>
    </section>
  )
}
