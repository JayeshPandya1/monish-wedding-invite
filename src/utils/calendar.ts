import { weddingConfig } from '@/data/weddingConfig'

interface CalendarEventInput {
  title: string
  description: string
  location: string
  startIso: string
  endIso: string
}

function toUtcIcsTimestamp(isoString: string): string {
  const date = new Date(isoString)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  )
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

export function getMainWeddingCalendarEvent(): CalendarEventInput {
  const { couple, mainDate } = weddingConfig
  return {
    title: `${couple.groom} & ${couple.bride} — Baraat & Wedding Celebration`,
    description: `${couple.tagline}. Venue: ${mainDate.venueName}, ${mainDate.venueAddress}.`,
    location: `${mainDate.venueName}, ${mainDate.venueAddress}`,
    startIso: mainDate.startIso,
    endIso: mainDate.endIso,
  }
}

/**
 * Generates an RFC 5545 .ics calendar payload string.
 */
export function buildIcsContent(
  event: CalendarEventInput = getMainWeddingCalendarEvent(),
): string {
  const nowStamp = toUtcIcsTimestamp(new Date().toISOString())
  const startStamp = toUtcIcsTimestamp(event.startIso)
  const endStamp = toUtcIcsTimestamp(event.endIso)
  const uid = `${startStamp}-wedding@invite.local`

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Luxury Wedding Invite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

/**
 * Triggers a clean browser download for the wedding `.ics` calendar file.
 */
export function downloadWeddingIcs(
  event: CalendarEventInput = getMainWeddingCalendarEvent(),
): void {
  const ics = buildIcsContent(event)
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${weddingConfig.couple.groom}-${weddingConfig.couple.bride}-Wedding.ics`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generates a direct Google Calendar "Add Event" URL.
 */
export function buildGoogleCalendarUrl(
  event: CalendarEventInput = getMainWeddingCalendarEvent(),
): string {
  const dates = `${toUtcIcsTimestamp(event.startIso)}/${toUtcIcsTimestamp(event.endIso)}`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates,
    details: event.description,
    location: event.location,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
