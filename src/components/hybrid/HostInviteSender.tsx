import { useState } from 'react'
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Send,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  buildHostWhatsAppShareUrl,
  buildPersonalizedInviteUrl,
  getBaseInviteUrl,
  weddingConfig,
} from '@/data/weddingConfig'
import { triggerHaptic } from '@/utils/audio'

const RECENT_STORAGE_KEY = 'mn2027_recent_guests'

function loadRecentGuests(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 8)
      : []
  } catch {
    return []
  }
}

function saveRecentGuest(name: string): string[] {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 42)
  if (!clean) return loadRecentGuests()
  const next = [
    clean,
    ...loadRecentGuests().filter((g) => g.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, 8)
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors
  }
  return next
}

/**
 * Dedicated Host-Only Invite Sender (`?host=mn2027`).
 * Lets the host type any guest's name, generates a clean encoded `?i=...` link
 * (harder to casually edit than plain `?guest=Name`), and shares directly on WhatsApp.
 */
export function HostInviteSender() {
  const [guestName, setGuestName] = useState('')
  const [copiedMode, setCopiedMode] = useState<'personal' | 'group' | null>(null)
  const [recentGuests, setRecentGuests] = useState<string[]>(() => loadRecentGuests())

  const cleanName = guestName.trim().replace(/\s+/g, ' ').slice(0, 42)
  const personalizedUrl = cleanName ? buildPersonalizedInviteUrl(cleanName) : ''
  const groupUrl = getBaseInviteUrl()

  const copyText = async (text: string, mode: 'personal' | 'group') => {
    triggerHaptic(10)
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopiedMode(mode)
    window.setTimeout(() => setCopiedMode(null), 2200)
  }

  const handleShareWhatsApp = () => {
    if (!cleanName) return
    triggerHaptic([10, 18])
    setRecentGuests(saveRecentGuest(cleanName))
    window.open(buildHostWhatsAppShareUrl(cleanName), '_blank', 'noopener,noreferrer')
  }

  const handleCopyPersonal = () => {
    if (!personalizedUrl) return
    setRecentGuests(saveRecentGuest(cleanName))
    void copyText(personalizedUrl, 'personal')
  }

  const handlePreview = () => {
    if (!personalizedUrl) return
    triggerHaptic(8)
    setRecentGuests(saveRecentGuest(cleanName))
    window.open(personalizedUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="blush-ivory-canvas flex min-h-dvh w-full flex-col items-center justify-center px-5 py-10 text-[#2B1410]">
      <div className="relative w-full max-w-[420px] overflow-hidden rounded-[28px] border border-[#E5C9CE] bg-white/94 p-6 shadow-[0_28px_68px_-18px_rgba(76,11,29,0.24)] backdrop-blur-md sm:p-7">
        {/* Top subtle antique-gold bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#7D1935] via-[#D8AC57] to-[#7D1935]"
        />

        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7CFD4] bg-[#FCF4F5] px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-[#7D1935] uppercase">
            <Sparkles className="h-3 w-3 text-[#C89742]" />
            Host Invite Sender
          </span>

          <h1 className="mt-3 font-script text-[44px] leading-none text-[#7D1935]">
            {weddingConfig.couple.groom} &amp; {weddingConfig.couple.bride}
          </h1>
          <p className="mt-1 text-xs text-[#7D5E64]">
            Create a personalized invitation link &amp; send straight on WhatsApp
          </p>
        </div>

        {/* Guest Name Input */}
        <div className="mt-6">
          <label
            htmlFor="host-guest-name"
            className="block text-[10px] font-bold tracking-[0.2em] text-[#9A6E76] uppercase"
          >
            Guest or Family Name
          </label>
          <input
            id="host-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && cleanName) {
                handleShareWhatsApp()
              }
            }}
            placeholder="e.g. Jayesh, Khushi, Sharma Family"
            autoFocus
            maxLength={42}
            className="mt-1.5 w-full rounded-2xl border border-[#DFC2C8] bg-[#FCF7F5] px-4 py-3 text-[15px] font-medium text-[#3C1B24] placeholder:text-[#B4949A] focus:border-[#7D1935] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Live Greeting Preview */}
        <div className="mt-4 rounded-2xl border border-[#EFE0E3] bg-[#FAF3F2] px-4 py-3 text-center">
          <p className="text-[9.5px] font-bold tracking-[0.22em] text-[#9A6E76] uppercase">
            Welcome Screen Preview
          </p>
          <p className="mt-1 font-serif text-[19px] italic text-[#7D1935]">
            {cleanName
              ? `Dear ${cleanName} · Cordially invited by The Vachheta Family`
              : 'Enter a name above to personalize'}
          </p>
          {personalizedUrl ? (
            <p className="mt-1.5 flex items-center justify-center gap-1 truncate text-[10.5px] text-[#8E6A70]">
              <Link2 className="h-3 w-3 shrink-0 text-[#C89742]" />
              <span className="truncate">{personalizedUrl}</span>
            </p>
          ) : null}
        </div>

        {/* Primary Share Action */}
        <button
          type="button"
          onClick={handleShareWhatsApp}
          disabled={!cleanName}
          className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7D1935] px-5 py-3.5 text-[11.5px] font-semibold tracking-[0.18em] text-white uppercase shadow-[0_14px_28px_-8px_rgba(125,25,53,0.48)] transition hover:bg-[#5E1127] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Send className="h-4 w-4" />
          Share on WhatsApp
        </button>

        {/* Secondary Copy & Preview Actions */}
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopyPersonal}
            disabled={!cleanName}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D8B8BF] bg-white px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.15em] text-[#7D1935] uppercase transition hover:border-[#7D1935] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {copiedMode === 'personal' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePreview}
            disabled={!cleanName}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D8B8BF] bg-white px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.15em] text-[#7D1935] uppercase transition hover:border-[#7D1935] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>

        {/* Recent Guests Quick Pills */}
        {recentGuests.length > 0 ? (
          <div className="mt-5 border-t border-[#F0E1E4] pt-4">
            <p className="text-[9.5px] font-bold tracking-[0.2em] text-[#9A7078] uppercase">
              Recently Created
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recentGuests.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setGuestName(name)}
                  className="cursor-pointer rounded-full border border-[#E6CFD4] bg-[#FCF7F5] px-3 py-1 text-[11px] font-medium text-[#6B3A45] transition hover:border-[#7D1935] hover:text-[#7D1935]"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Generic Group Link Helper */}
        <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-[#EFE1E4] bg-[#FCF8F7] px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-left">
            <Users className="h-4 w-4 shrink-0 text-[#9A6070]" />
            <div>
              <p className="text-[11px] font-semibold text-[#4D222D]">
                For WhatsApp Groups
              </p>
              <p className="text-[10px] text-[#8E6A70]">
                Shows &ldquo;Dear Family &amp; Friends&rdquo;
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void copyText(groupUrl, 'group')}
            className="shrink-0 cursor-pointer rounded-full border border-[#D8B8BF] bg-white px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-[#7D1935] uppercase transition hover:border-[#7D1935]"
          >
            {copiedMode === 'group' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <p className="mt-5 max-w-[360px] text-center text-[11px] text-[#8E6A70]">
        Tip: Bookmark this host link on your phone. Guest links use an encoded name code so guests only see the wedding invitation.
      </p>
    </div>
  )
}
