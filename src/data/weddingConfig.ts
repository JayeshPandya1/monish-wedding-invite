/**
 * Single Source of Truth for Monish & Nandini's Wedding Patrika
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
    /** TODO: Drop Monish & Nandini's compressed pre-wedding photo in /public/portrait.webp and set '/portrait.webp' */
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
    bride: 'Nandini',
    monogram: 'M & N',
    hashtag: '#MonishKiNandini',
    devanagariInvocation: '॥ श्री गणेशाय नमः ॥',
    blessingHeader: 'With the blessings of our families',
    tagline: 'A royal Rajasthani celebration of two souls ascending into forever',
    // TODO: Replace with exact parents' / family names if desired
    parentsLine: 'Cordially invited by the Families of Monish & Nandini',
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
    // TODO: Set to '/portrait.webp' once Monish & Nandini's pre-wedding portrait is placed in /public/
    imageUrl: '',
    imageAlt: 'Monish and Nandini pre-wedding portrait',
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
        'Dhol beats, royal umbrellas, and showered marigold petals herald Monish’s sunlit procession to unite with Nandini in sacred wedding vows.',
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
    hostContactName: 'Monish & Nandini’s Families',
    buildMessage: (guestName: string) =>
      `Namaste! This is ${guestName}. I am thrilled to confirm my attendance for Monish & Nandini's wedding celebrations at The Hillock, Ahmedabad (18–22 Feb 2027). Looking forward to celebrating with you!`,
  },
}

export const HOST_MODE_KEY = 'mn2027'
export const DEFAULT_GENERIC_GREETING = 'Dear Family & Friends'

/**
 * Encodes a guest name into a compact URL-safe Base64 token (`?i=...`)
 * so casual guests don't see a plain editable `?guest=Name` in the link.
 */
export function encodeGuestToken(rawName: string): string {
  const clean = rawName.trim().replace(/\s+/g, ' ').slice(0, 42)
  if (!clean) return ''
  try {
    const bytes = new TextEncoder().encode(clean)
    let binary = ''
    bytes.forEach((b) => {
      binary += String.fromCharCode(b)
    })
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
  } catch {
    return ''
  }
}

/**
 * Decodes a `?i=...` URL-safe Base64 token back into a sanitized guest name.
 */
export function decodeGuestToken(token: string): string | null {
  const trimmed = token.trim()
  if (!trimmed || trimmed.length > 120) return null
  try {
    const base64 = trimmed.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const decoded = new TextDecoder().decode(bytes).trim().replace(/\s+/g, ' ').slice(0, 42)
    return decoded || null
  } catch {
    return null
  }
}

/**
 * Returns true when the dedicated Host Invite Sender URL (`?host=mn2027`) is opened.
 */
export function isHostShareMode(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): boolean {
  const params = new URLSearchParams(search)
  return params.get('host') === HOST_MODE_KEY
}

/**
 * Extracts the personalized guest name from `?i=` (encoded) or `?guest=` (fallback),
 * returning `null` when opened via the generic link.
 */
export function getCustomGuestName(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): string | null {
  const params = new URLSearchParams(search)
  const encoded = params.get('i')
  if (encoded) {
    const decoded = decodeGuestToken(encoded)
    if (decoded) return decoded
  }
  const raw = params.get('guest')?.trim()
  if (!raw) return null
  return raw.replace(/\s+/g, ' ').slice(0, 42)
}

/**
 * Returns the guest name for VIP Pass / RSVP (falls back to defaultGuestName).
 */
export function getPersonalizedGuestName(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): string {
  return getCustomGuestName(search) ?? weddingConfig.vipPass.defaultGuestName
}

/**
 * Builds the clean base invite URL (strips query/hash parameters).
 */
export function getBaseInviteUrl(): string {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}${window.location.pathname}`
}

/**
 * Builds an encoded personalized invite link (`?i=...`) for a specific guest.
 */
export function buildPersonalizedInviteUrl(guestName: string): string {
  const base = getBaseInviteUrl()
  const token = encodeGuestToken(guestName)
  if (!token) return base
  return `${base}?i=${encodeURIComponent(token)}`
}

/**
 * Builds the direct WhatsApp share URL used by the Host Invite Sender.
 */
export function buildHostWhatsAppShareUrl(guestName: string): string {
  const clean = guestName.trim().replace(/\s+/g, ' ').slice(0, 42)
  const inviteUrl = buildPersonalizedInviteUrl(clean)
  const greeting = clean ? `Dear ${clean},` : 'Dear Family & Friends,'
  const message =
    `॥ श्री गणेशाय नमः ॥\n\n` +
    `${greeting}\n` +
    `With the blessings of our families, we joyfully invite you to celebrate the wedding of *${weddingConfig.couple.groom} & ${weddingConfig.couple.bride}* at *${weddingConfig.mainDate.venueName}* (${weddingConfig.mainDate.dateRangeDisplay}).\n\n` +
    `Tap your personal invitation below to open the seal:\n${inviteUrl}`
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}

/**
 * Builds the 1-tap WhatsApp RSVP URL with pre-filled personalized message.
 */
export function buildWhatsAppRsvpUrl(guestName: string): string {
  const text = encodeURIComponent(weddingConfig.rsvp.buildMessage(guestName))
  return `https://wa.me/${weddingConfig.rsvp.whatsappPhone}?text=${text}`
}
