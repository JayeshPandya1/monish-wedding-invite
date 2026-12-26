/**
 * Single Source of Truth for Monish & Nandini's Wedding Invitation
 * ----------------------------------------------------------------
 * Confirmed Schedule:
 * - Thu, 18 Feb 2027 · Rifle Club, Ahmedabad:
 *   Ganesh Sthapana (7:00 AM), Carnival - Punjabi Theme (10:00 AM),
 *   Mayra (4:00 PM), Sangeet (7:00 PM)
 * - Sat, 20 Feb 2027 · KTS Garden, Udaipur:
 *   Baraat Prasthan (2:00 PM), Reception (8:00 PM)
 *
 * Remaining customizable items (WhatsApp phone, parents' names, pre-wedding photos,
 * dress code tweaks) are clearly marked with TODO.
 */

export interface DressCodeSwatch {
  label: string
  hex: string
}

export interface VenueInfo {
  id: 'rifle-club' | 'kts-garden'
  tabLabel: string
  dateSummary: string
  eventsSummary: string
  name: string
  shortCity: string
  address: string
  mapsUrl: string
}

export interface CeremonyEvent {
  id:
    | 'ganesh-sthapana'
    | 'carnival'
    | 'mayra'
    | 'sangeet'
    | 'baraat'
    | 'reception'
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
  venueId: VenueInfo['id']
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
    /** Primary Baraat Prasthan ISO range for Add-to-Calendar */
    startIso: string
    endIso: string
    mapsUrl: string
  }
  venues: VenueInfo[]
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

const RIFLE_CLUB_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Rifle+Club+Khanpur+Ahmedabad+Gujarat'
const RIFLE_CLUB_ADDRESS =
  'Military Education Campus, Khanpur, Ahmedabad, Gujarat 380054'

const KTS_GARDEN_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=KTS+Garden+Haridas+Ji+Ki+Magri+Udaipur+Rajasthan'
const KTS_GARDEN_ADDRESS =
  'Haridas Ji Ki Magri, Near Udai Vilas Road, Udaipur, Rajasthan 313001'

export const weddingConfig: WeddingConfig = {
  couple: {
    groom: 'Monish',
    bride: 'Nandini',
    monogram: 'M & N',
    hashtag: '#MonishKiNandini',
    devanagariInvocation: '॥ श्री गणेशाय नमः ॥',
    blessingHeader: 'With the blessings of our families',
    tagline: 'A royal celebration of two souls uniting across Ahmedabad & Udaipur',
    // TODO: Replace with exact parents' / family names if desired
    parentsLine: 'Cordially invited by the Families of Monish & Nandini',
  },

  mainDate: {
    dayOfWeek: 'Saturday',
    dateDisplay: '20',
    monthYear: 'February 2027',
    shortDate: '20 · 02 · 2027',
    dateRangeDisplay: '18 & 20 February 2027',
    city: 'Ahmedabad & Udaipur',
    venueName: 'KTS Garden, Udaipur',
    venueAddress: KTS_GARDEN_ADDRESS,
    // Primary Baraat Prasthan start time (Sat, 20 Feb 2027 · 2:00 PM IST)
    startIso: '2027-02-20T14:00:00+05:30',
    endIso: '2027-02-20T23:30:00+05:30',
    mapsUrl: KTS_GARDEN_MAPS_URL,
  },

  venues: [
    {
      id: 'rifle-club',
      tabLabel: '18 Feb · Ahmedabad',
      dateSummary: 'Thursday, 18 February 2027',
      eventsSummary: 'Ganesh Sthapana · Punjabi Carnival · Mayra · Sangeet',
      name: 'Rifle Club, Ahmedabad',
      shortCity: 'Ahmedabad',
      address: RIFLE_CLUB_ADDRESS,
      mapsUrl: RIFLE_CLUB_MAPS_URL,
    },
    {
      id: 'kts-garden',
      tabLabel: '20 Feb · Udaipur',
      dateSummary: 'Saturday, 20 February 2027',
      eventsSummary: 'Baraat Prasthan · Grand Reception',
      name: 'KTS Garden, Udaipur',
      shortCity: 'Udaipur',
      address: KTS_GARDEN_ADDRESS,
      mapsUrl: KTS_GARDEN_MAPS_URL,
    },
  ],

  heroPortrait: {
    // TODO: Set to '/portrait.webp' once Monish & Nandini's pre-wedding portrait is placed in /public/
    imageUrl: '',
    imageAlt: 'Monish and Nandini pre-wedding portrait',
    caption: 'Ahmedabad & Udaipur · 18 & 20 February 2027',
    unicornProjectId: '',
  },

  ceremonies: [
    {
      id: 'ganesh-sthapana',
      altitudeLabel: '01 · AUSPICIOUS DAWN',
      name: 'Ganesh Sthapana',
      subtitle: 'Sacred Morning Invocation',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: 'THU · 18 FEB',
      timeLabel: '7:00 AM',
      startIso: '2027-02-18T07:00:00+05:30',
      endIso: '2027-02-18T09:00:00+05:30',
      venueId: 'rifle-club',
      venueName: 'Rifle Club, Ahmedabad',
      venueZone: 'Rifle Club, Ahmedabad',
      venueAddress: RIFLE_CLUB_ADDRESS,
      mapsUrl: RIFLE_CLUB_MAPS_URL,
      // TODO: Adjust dress code if desired
      dressCodeTitle: 'Auspicious Haldi Yellow & Ivory',
      dressCodeSwatches: [
        { label: 'Haldi Gold', hex: '#EAB308' },
        { label: 'Pure Ivory', hex: '#FAF3E2' },
        { label: 'Kumkum', hex: '#962426' },
      ],
      description:
        'Beginning the wedding festivities with sacred Vedic chants, marigold garlands, and Lord Ganesha’s blessings for a joyous new chapter.',
      atmosphereLabel: 'Sacred Golden Sunrise',
    },
    {
      id: 'carnival',
      altitudeLabel: '02 · PUNJABI CARNIVAL',
      name: 'Carnival',
      subtitle: 'Punjabi Theme Revelry',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: 'THU · 18 FEB',
      timeLabel: '10:00 AM',
      startIso: '2027-02-18T10:00:00+05:30',
      endIso: '2027-02-18T14:00:00+05:30',
      venueId: 'rifle-club',
      venueName: 'Rifle Club, Ahmedabad',
      venueZone: 'Rifle Club, Ahmedabad',
      venueAddress: RIFLE_CLUB_ADDRESS,
      mapsUrl: RIFLE_CLUB_MAPS_URL,
      // TODO: Adjust dress code if desired
      dressCodeTitle: 'Vibrant Phulkari & Patiala Chic',
      dressCodeSwatches: [
        { label: 'Phulkari Pink', hex: '#D6336C' },
        { label: 'Mustard', hex: '#E69F24' },
        { label: 'Paranda Teal', hex: '#148F99' },
      ],
      description:
        'High-energy Punjabi carnival morning — vibrant Phulkari drapes, dhol beats, bhangra grooves, playful games, and sunlit festivities.',
      atmosphereLabel: 'Vibrant Punjabi Daylight',
    },
    {
      id: 'mayra',
      altitudeLabel: '03 · GOLDEN JHAROKHA',
      name: 'Mayra',
      subtitle: 'Maternal Blessings & Heritage',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: 'THU · 18 FEB',
      timeLabel: '4:00 PM',
      startIso: '2027-02-18T16:00:00+05:30',
      endIso: '2027-02-18T18:30:00+05:30',
      venueId: 'rifle-club',
      venueName: 'Rifle Club, Ahmedabad',
      venueZone: 'Rifle Club, Ahmedabad',
      venueAddress: RIFLE_CLUB_ADDRESS,
      mapsUrl: RIFLE_CLUB_MAPS_URL,
      // TODO: Adjust dress code if desired
      dressCodeTitle: 'Bandhani Crimson & Zari Gold',
      dressCodeSwatches: [
        { label: 'Kumkum', hex: '#962426' },
        { label: 'Zari Gold', hex: '#B5811F' },
        { label: 'Bandhani Rose', hex: '#C85662' },
      ],
      description:
        'A cherished Rajasthani tradition honoring maternal love — brass thaals, vibrant Bandhani hues, heartfelt folk songs, and timeless family bonds.',
      atmosphereLabel: 'Golden-Hour Sandstone Heritage',
    },
    {
      id: 'sangeet',
      altitudeLabel: '04 · PEACOCK TWILIGHT',
      name: 'Sangeet',
      subtitle: 'Glamour, Music & Dance',
      dateLabel: 'Thursday, 18 Feb 2027',
      shortDay: 'THU · 18 FEB',
      timeLabel: '7:00 PM',
      startIso: '2027-02-18T19:00:00+05:30',
      endIso: '2027-02-19T00:00:00+05:30',
      venueId: 'rifle-club',
      venueName: 'Rifle Club, Ahmedabad',
      venueZone: 'Rifle Club, Ahmedabad',
      venueAddress: RIFLE_CLUB_ADDRESS,
      mapsUrl: RIFLE_CLUB_MAPS_URL,
      // TODO: Adjust dress code if desired
      dressCodeTitle: 'Peacock Teal & Shimmer Gold',
      dressCodeSwatches: [
        { label: 'Peacock Teal', hex: '#155D63' },
        { label: 'Temple Gold', hex: '#E3B85A' },
        { label: 'Wine Velvet', hex: '#7D1935' },
      ],
      description:
        'An electric starlit evening of family dance performances, live music, and celebration beneath glittering lights and chandeliers.',
      atmosphereLabel: 'Peacock-Teal Starlit Evening',
    },
    {
      id: 'baraat',
      altitudeLabel: '05 · ROYAL PROCESSION',
      name: 'Baraat Prasthan',
      subtitle: 'Grand Procession & Wedding Vows',
      dateLabel: 'Saturday, 20 Feb 2027',
      shortDay: 'SAT · 20 FEB',
      timeLabel: '2:00 PM',
      startIso: '2027-02-20T14:00:00+05:30',
      endIso: '2027-02-20T19:00:00+05:30',
      venueId: 'kts-garden',
      venueName: 'KTS Garden, Udaipur',
      venueZone: 'KTS Garden, Udaipur',
      venueAddress: KTS_GARDEN_ADDRESS,
      mapsUrl: KTS_GARDEN_MAPS_URL,
      // TODO: Adjust dress code if desired
      dressCodeTitle: 'Royal Kanjeevaram & Heritage Ethnic',
      dressCodeSwatches: [
        { label: 'Vermilion', hex: '#962426' },
        { label: 'Zari Gold', hex: '#B5811F' },
        { label: 'Silk Ivory', hex: '#FAF3E2' },
      ],
      description:
        'Dhol beats, royal umbrellas, and showered marigold petals herald Monish’s grand Udaipur procession to unite with Nandini in sacred vows.',
      atmosphereLabel: 'Royal Udaipur Sun Zenith',
    },
    {
      id: 'reception',
      altitudeLabel: '06 · GRAND FINALE',
      name: 'Reception',
      subtitle: 'Starlit Udaipur Celebration',
      dateLabel: 'Saturday, 20 Feb 2027',
      shortDay: 'SAT · 20 FEB',
      timeLabel: '8:00 PM',
      startIso: '2027-02-20T20:00:00+05:30',
      endIso: '2027-02-20T23:45:00+05:30',
      venueId: 'kts-garden',
      venueName: 'KTS Garden, Udaipur',
      venueZone: 'KTS Garden, Udaipur',
      venueAddress: KTS_GARDEN_ADDRESS,
      mapsUrl: KTS_GARDEN_MAPS_URL,
      // TODO: Adjust dress code if desired
      dressCodeTitle: 'Regal Couture & Champagne Zari',
      dressCodeSwatches: [
        { label: 'Midnight Teal', hex: '#0D3F44' },
        { label: 'Champagne Gold', hex: '#E3B85A' },
        { label: 'Blush Ivory', hex: '#FAF3E2' },
      ],
      description:
        'An unforgettable Udaipur evening welcoming the newlyweds with warm blessings, candlelit melodies, and a grand celebratory feast.',
      atmosphereLabel: 'Candlelit Udaipur Gardens',
    },
  ],

  vipPass: {
    defaultGuestName: 'Honored Guest',
    passLabel: 'ROYAL WEDDING VIP PASS',
    seatTier: 'All-Ceremony Access',
    passNumberPrefix: 'MN-2027',
    venueShort: 'AHMEDABAD · UDAIPUR',
  },

  rsvp: {
    // TODO: Replace with real WhatsApp phone (country code + digits, no '+' or spaces)
    whatsappPhone: '919876543210',
    rsvpByDate: '1 February 2027',
    hostContactName: 'Monish & Nandini’s Families',
    buildMessage: (guestName: string) =>
      `Namaste! This is ${guestName}. I am thrilled to confirm my attendance for Monish & Nandini's wedding celebrations in Ahmedabad (18 Feb) & Udaipur (20 Feb 2027). Looking forward to celebrating with you!`,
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
    `With the blessings of our families, we joyfully invite you to celebrate the wedding of *${weddingConfig.couple.groom} & ${weddingConfig.couple.bride}* on *${weddingConfig.mainDate.dateRangeDisplay}* (Ahmedabad & Udaipur).\n\n` +
    `Tap your personal invitation below to open the wax seal:\n${inviteUrl}`
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}

/**
 * Builds the 1-tap WhatsApp RSVP URL with pre-filled personalized message.
 */
export function buildWhatsAppRsvpUrl(guestName: string): string {
  const text = encodeURIComponent(weddingConfig.rsvp.buildMessage(guestName))
  return `https://wa.me/${weddingConfig.rsvp.whatsappPhone}?text=${text}`
}
