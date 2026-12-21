/**
 * Single Source of Truth for Monish & Nandani's Wedding Patrika
 * -------------------------------------------------------------
 * Real details confirmed for The Hillock, Ahmedabad (18–22 Feb 2027).
 * Remaining customizable items (parents' names, WhatsApp phone, pre-wedding photo,
 * optional Pheras/Reception exact times) are clearly marked with TODO.
 */

export interface DressCodeSwatch {
  label: string
  hex: string
}

export interface CeremonyEvent {
  id: 'carnival' | 'mayra' | 'sangeet' | 'baraat' | 'reception'
  /** Numeric chapter label on the monolith altitude scale */
  altitudeLabel: string
  name: string
  subtitle: string
  dateLabel: string
  shortDay: string
  timeLabel: string
  /** ISO 8601 start/end strings used for .ics & Google Calendar exports */
  startIso: string
  endIso: string
  venueName: string
  venueZone: string
  venueAddress: string
  mapsUrl: string
  dressCodeTitle: string
  dressCodeSwatches: DressCodeSwatch[]
  description: string
  /** Atmospheric visual cue tied to this elevation */
  atmosphereLabel: string
}

export interface WeddingConfig {
  couple: {
    groom: string
    bride: string
    monogram: string
    hashtag: string
    devanagariInvocation: string
    blessingHeader: string
    tagline: string
    parentsLine: string
  }
  mainDate: {
    dayOfWeek: string
    dateDisplay: string
    monthYear: string
    shortDate: string
    dateRangeDisplay: string
    city: string
    venueName: string
    venueAddress: string
    /** Primary Baraat / Wedding ISO range for Add-to-Calendar */
    startIso: string
    endIso: string
    mapsUrl: string
  }
  heroPortrait: {
    /** TODO: Drop Monish & Nandani's compressed pre-wedding photo in /public/portrait.webp and set '/portrait.webp' */
    imageUrl: string
    imageAlt: string
    caption: string
    /** Optional Unicorn Studio WebGL2 project ID (~62KB) */
    unicornProjectId?: string
  }
  ceremonies: CeremonyEvent[]
  vipPass: {
    defaultGuestName: string
    passLabel: string
    seatTier: string
    passNumberPrefix: string
    venueShort: string
  }
  rsvp: {
    /** TODO: Replace with real WhatsApp phone in international format WITHOUT '+' or spaces (e.g. '919876543210') */
    whatsappPhone: string
    rsvpByDate: string
    hostContactName: string
    buildMessage: (guestName: string) => string
  }
}

const HILLOCK_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=The+Hillock+Ahmedabad+SP+Ring+Road+Vaishnodevi+Circle'
const HILLOCK_ADDRESS = 'S.P. Ring Road, Near Vaishnodevi Circle, Ahmedabad, Gujarat'

export const weddingConfig: WeddingConfig = {
  couple: {
    groom: 'Monish',
    bride: 'Nandani',
    monogram: 'M & N',
    hashtag: '#MonishKiNandani',
    devanagariInvocation: '॥ श्री गणेशाय नमः ॥',
    blessingHeader: 'With the blessings of our families',
    tagline: 'A royal Rajasthani celebration of two souls ascending into forever',
    // TODO: Replace with exact parents' / family names if desired
    parentsLine: 'Cordially invited by the Families of Monish & Nandani',
  },

  mainDate: {
    dayOfWeek: 'Saturday',
    dateDisplay: '20',
    monthYear: 'February 2027',
    shortDate: '20 · 02 · 2027',
    dateRangeDisplay: '18 – 22 February 2027',
    city: 'Ahmedabad, Gujarat',
    venueName: 'The Hillock, Ahmedabad',
    venueAddress: HILLOCK_ADDRESS,
    // Primary Baraat procession start time (Sat, 20 Feb 2027 · 2:00 PM IST)
    startIso: '2027-02-20T14:00:00+05:30',
    endIso: '2027-02-20T20:00:00+05:30',
    mapsUrl: HILLOCK_MAPS_URL,
  },

  heroPortrait: {
    // TODO: Set to '/portrait.webp' once Monish & Nandani's pre-wedding portrait is placed in /public/
    imageUrl: '',
    imageAlt: 'Monish and Nandani pre-wedding portrait',
    caption: 'The Hillock, Ahmedabad · 18–22 February 2027',
    unicornProjectId: '',
  },

  ceremonies: [
    {
      id: 'carnival',
      altitudeLabel: '01 · MORNING CLOUDS',
      name: 'Carnival',
      subtitle: 'Sunlit Courtyard Revelry',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: '18 FEB',
      timeLabel: '10:00 AM onwards',
      startIso: '2027-02-18T10:00:00+05:30',
      endIso: '2027-02-18T14:00:00+05:30',
      venueName: 'The Hillock, Ahmedabad',
      venueZone: 'Sunlit Lawns',
      venueAddress: HILLOCK_ADDRESS,
      mapsUrl: HILLOCK_MAPS_URL,
      // TODO: Adjust dress code palette if desired
      dressCodeTitle: 'Saffron, Marigold & Ivory',
      dressCodeSwatches: [
        { label: 'Marigold', hex: '#E69F24' },
        { label: 'Ivory Silk', hex: '#FAF3E2' },
        { label: 'Coral', hex: '#D95D4E' },
      ],
      description:
        'A radiant morning of sunlit festivities, folk melodies, playful games, and vibrant Rajasthani hospitality beneath open skies.',
      atmosphereLabel: 'Dawn Horizon → Sunlit Morning',
    },
    {
      id: 'mayra',
      altitudeLabel: '02 · GOLDEN JHAROKHA',
      name: 'Mayra',
      subtitle: 'Maternal Blessings & Heritage',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: '18 FEB',
      timeLabel: '4:00 PM onwards',
      startIso: '2027-02-18T16:00:00+05:30',
      endIso: '2027-02-18T18:30:00+05:30',
      venueName: 'The Hillock, Ahmedabad',
      venueZone: 'Heritage Courtyard',
      venueAddress: HILLOCK_ADDRESS,
      mapsUrl: HILLOCK_MAPS_URL,
      // TODO: Adjust dress code palette if desired
      dressCodeTitle: 'Bandhani Crimson & Zari Gold',
      dressCodeSwatches: [
        { label: 'Kumkum', hex: '#962426' },
        { label: 'Zari Gold', hex: '#B5811F' },
        { label: 'Bandhani Rose', hex: '#C85662' },
      ],
      description:
        'An emotional Rajasthani tradition honoring maternal love — brass thaals, vibrant Bandhani hues, auspicious songs, and timeless family bonds.',
      atmosphereLabel: 'Golden-Hour Sandstone & Stepwell Geometry',
    },
    {
      id: 'sangeet',
      altitudeLabel: '03 · ABOVE THE CLOUDS',
      name: 'Sangeet',
      subtitle: 'Peacock Twilight & Rhythm',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: '18 FEB',
      timeLabel: '7:00 PM onwards',
      startIso: '2027-02-18T19:00:00+05:30',
      endIso: '2027-02-19T00:00:00+05:30',
      venueName: 'The Hillock, Ahmedabad',
      venueZone: 'Wellington Ballroom',
      venueAddress: HILLOCK_ADDRESS,
      mapsUrl: HILLOCK_MAPS_URL,
      // TODO: Adjust dress code palette if desired
      dressCodeTitle: 'Peacock Teal & Temple Gold',
      dressCodeSwatches: [
        { label: 'Peacock Teal', hex: '#155D63' },
        { label: 'Temple Gold', hex: '#E3B85A' },
        { label: 'Deep Vermilion', hex: '#6E1719' },
      ],
      description:
        'Rising above the cloud deck into a starlit peacock-teal evening of family performances, live rhythms, and dancing beneath grand chandeliers.',
      atmosphereLabel: 'Cloud Break → Peacock-Teal Stratosphere',
    },
    {
      id: 'baraat',
      altitudeLabel: '04 · ROYAL SUN ZENITH',
      name: 'The Baraat',
      subtitle: 'Grand Procession & Sacred Union',
      dateLabel: 'Saturday, 20 Feb 2027',
      shortDay: '20 FEB',
      // TODO: Add exact Pheras / Hast Melap timing if separate from 2:00 PM Baraat
      timeLabel: '2:00 PM onwards',
      startIso: '2027-02-20T14:00:00+05:30',
      endIso: '2027-02-20T20:00:00+05:30',
      venueName: 'The Hillock, Ahmedabad',
      venueZone: 'Grand Procession Courtyard & Mandap',
      venueAddress: HILLOCK_ADDRESS,
      mapsUrl: HILLOCK_MAPS_URL,
      // TODO: Adjust dress code palette if desired
      dressCodeTitle: 'Royal Kanjeevaram & Heritage Ethnic',
      dressCodeSwatches: [
        { label: 'Silk Ivory', hex: '#FAF3E2' },
        { label: 'Vermilion', hex: '#962426' },
        { label: 'Zari Gold', hex: '#B5811F' },
      ],
      description:
        'Dhol beats, royal umbrellas, and showered marigold petals herald Monish’s sunlit procession to unite with Nandani in sacred wedding vows.',
      atmosphereLabel: 'High-Sun Royal Gold Zenith',
    },
    {
      id: 'reception',
      altitudeLabel: '05 · AERIAL HORIZON',
      name: 'Reception',
      subtitle: 'Grand Finale Banquet',
      dateLabel: 'Monday, 22 Feb 2027',
      shortDay: '22 FEB',
      // TODO: Confirm exact evening start time for the 22 Feb Reception
      timeLabel: '7:30 PM onwards',
      startIso: '2027-02-22T19:30:00+05:30',
      endIso: '2027-02-22T23:30:00+05:30',
      venueName: 'The Hillock, Ahmedabad',
      venueZone: 'Grand Lawn & Chandelier Hall',
      venueAddress: HILLOCK_ADDRESS,
      mapsUrl: HILLOCK_MAPS_URL,
      // TODO: Adjust dress code palette if desired
      dressCodeTitle: 'Regal Couture & Zari Elegance',
      dressCodeSwatches: [
        { label: 'Peacock Deep', hex: '#0D3F44' },
        { label: 'Champagne Zari', hex: '#E3B85A' },
        { label: 'Silk Ivory', hex: '#FAF3E2' },
      ],
      description:
        'An unforgettable evening celebrating the newlyweds with heartfelt blessings, candlelit melodies, and a royal celebratory feast.',
      atmosphereLabel: 'Bird’s-Eye Horizon Over The Hillock',
    },
  ],

  vipPass: {
    defaultGuestName: 'Honored Guest',
    passLabel: 'ROYAL PATRIKA VIP PASS',
    seatTier: 'All-Ceremony Access',
    passNumberPrefix: 'MN-2027',
    venueShort: 'THE HILLOCK · AHMEDABAD',
  },

  rsvp: {
    // TODO: Replace with real WhatsApp phone (country code + digits, no '+' or spaces)
    whatsappPhone: '919876543210',
    rsvpByDate: '1 February 2027',
    hostContactName: 'Monish & Nandani’s Families',
    buildMessage: (guestName: string) =>
      `Namaste! This is ${guestName}. I am thrilled to confirm my attendance for Monish & Nandani's wedding celebrations at The Hillock, Ahmedabad (18–22 Feb 2027). Looking forward to celebrating with you!`,
  },
}

/**
 * Extracts and sanitizes the `?guest=` URL parameter for dynamic personalization.
 */
export function getPersonalizedGuestName(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): string {
  const params = new URLSearchParams(search)
  const raw = params.get('guest')?.trim()
  if (!raw) return weddingConfig.vipPass.defaultGuestName
  return raw.replace(/\s+/g, ' ').slice(0, 42)
}

/**
 * Builds the 1-tap WhatsApp RSVP URL with pre-filled personalized message.
 */
export function buildWhatsAppRsvpUrl(guestName: string): string {
  const text = encodeURIComponent(weddingConfig.rsvp.buildMessage(guestName))
  return `https://wa.me/${weddingConfig.rsvp.whatsappPhone}?text=${text}`
}
