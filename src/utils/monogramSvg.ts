import type { WeddingConfig } from '@/data/weddingConfig'

/**
 * Deterministic Royal Pass serial number from guest name + prefix.
 */
export function buildGuestPassCode(prefix: string, guestName: string): string {
  let hash = 0
  for (let i = 0; i < guestName.length; i++) {
    hash = (hash * 31 + guestName.charCodeAt(i)) % 9973
  }
  const suffix = String(100 + (hash % 899)).padStart(3, '0')
  return `${prefix}-${suffix}`
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) {
      current = test
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length === maxLines - 1) break
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, maxLines)
}

function drawJharokhaArch(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  inset: number,
  color: string,
  lineWidth: number,
) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = lineWidth
  const x = inset
  const y = inset + 24
  const rw = w - inset * 2
  const rh = h - inset * 2 - 48
  const archTop = y + rw * 0.4

  ctx.beginPath()
  ctx.moveTo(x, y + rh)
  ctx.lineTo(x, archTop)
  ctx.quadraticCurveTo(x, y + 36, x + rw * 0.5, y)
  ctx.quadraticCurveTo(x + rw, y + 36, x + rw, archTop)
  ctx.lineTo(x + rw, y + rh)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(cx, cy - size)
  ctx.lineTo(cx + size * 0.72, cy)
  ctx.lineTo(cx, cy + size)
  ctx.lineTo(cx - size * 0.72, cy)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function paintKanjeevaramBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Bright sunlit Kanjeevaram silk ivory base
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#FFFDF7')
  bg.addColorStop(0.5, '#FAF3E2')
  bg.addColorStop(1, '#EFE0BE')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Subtle top & bottom woven zari silk strips (Vermilion + Gold + Peacock Teal)
  const drawStrip = (y: number, stripH: number) => {
    const segs = ['#962426', '#E3B85A', '#155D63', '#B5811F']
    const widths = [28, 8, 28, 8]
    let x = 0
    let idx = 0
    while (x < w) {
      const sw = widths[idx % widths.length]
      ctx.fillStyle = segs[idx % segs.length]
      ctx.fillRect(x, y, sw, stripH)
      x += sw
      idx++
    }
  }
  drawStrip(0, 18)
  drawStrip(h - 18, 18)

  // Warm temple gold radial aura behind top crest
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.24, 18, w * 0.5, h * 0.28, w * 0.68)
  glow.addColorStop(0, 'rgba(227, 184, 90, 0.34)')
  glow.addColorStop(0.6, 'rgba(227, 184, 90, 0.08)')
  glow.addColorStop(1, 'rgba(227, 184, 90, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  // Double gold & vermilion hairline borders + Rajasthani jharokha arch
  ctx.strokeStyle = '#B5811F'
  ctx.lineWidth = 3
  ctx.strokeRect(24, 34, w - 48, h - 68)
  ctx.strokeStyle = 'rgba(150, 36, 38, 0.32)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(36, 46, w - 72, h - 92)

  drawJharokhaArch(ctx, w, h, 58, 'rgba(181, 129, 31, 0.58)', 2)
  drawJharokhaArch(ctx, w, h, 70, 'rgba(21, 93, 99, 0.24)', 1.2)
}

/**
 * Generates bright Option 4 Kanjeevaram Ivory, Vermilion, Zari Gold & Peacock Teal
 * front & back PNG data URLs (`756 x 1056`) for React Bits `<HoloCard preset="gold" />`.
 */
export function renderVipPassDataUrls(
  guestName: string,
  config: WeddingConfig,
): { frontUrl: string; backUrl: string; passCode: string } {
  const w = 756
  const h = 1056
  const passCode = buildGuestPassCode(config.vipPass.passNumberPrefix, guestName)

  const makeCanvas = () => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    return canvas
  }

  // --- FRONT ---
  const frontCanvas = makeCanvas()
  const fctx = frontCanvas.getContext('2d')!
  paintKanjeevaramBase(fctx, w, h)

  fctx.textAlign = 'center'

  // Top Devanagari invocation
  fctx.fillStyle = '#962426'
  fctx.font = '600 22px "Noto Serif Devanagari", Georgia, serif'
  fctx.fillText(config.couple.devanagariInvocation, w / 2, 134)

  // Vermilion & Gold Monogram Medallion
  fctx.save()
  fctx.beginPath()
  fctx.arc(w / 2, 232, 62, 0, Math.PI * 2)
  fctx.fillStyle = '#962426'
  fctx.fill()
  fctx.strokeStyle = '#E3B85A'
  fctx.lineWidth = 3.5
  fctx.stroke()
  fctx.restore()

  fctx.fillStyle = '#FAF3E2'
  fctx.font = '600 40px "Cormorant Garamond", Georgia, serif'
  fctx.fillText(config.couple.monogram, w / 2, 245)

  // VIP Pass Eyebrow
  fctx.fillStyle = '#155D63'
  fctx.font = '700 18px "Plus Jakarta Sans", sans-serif'
  fctx.letterSpacing = '5px'
  fctx.fillText(config.vipPass.passLabel, w / 2, 344)
  fctx.letterSpacing = '0px'

  // Divider with diamond
  fctx.strokeStyle = 'rgba(181, 129, 31, 0.65)'
  fctx.lineWidth = 1.5
  fctx.beginPath()
  fctx.moveTo(150, 376)
  fctx.lineTo(w / 2 - 20, 376)
  fctx.moveTo(w / 2 + 20, 376)
  fctx.lineTo(w - 150, 376)
  fctx.stroke()
  drawDiamond(fctx, w / 2, 376, 9, '#962426')

  // Admits Guest
  fctx.fillStyle = '#6B5240'
  fctx.font = '600 16px "Plus Jakarta Sans", sans-serif'
  fctx.letterSpacing = '4px'
  fctx.fillText('EXCLUSIVELY PREPARED FOR', w / 2, 444)
  fctx.letterSpacing = '0px'

  // Dynamic Guest Name in Royal Vermilion
  const nameFontSize = guestName.length > 22 ? 52 : guestName.length > 14 ? 64 : 74
  fctx.font = `600 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`
  fctx.fillStyle = '#962426'

  const lines = wrapCanvasText(fctx, guestName, 540, 2)
  const lineStartY = lines.length === 1 ? 528 : 500
  lines.forEach((line, idx) => {
    fctx.fillText(line, w / 2, lineStartY + idx * (nameFontSize * 1.05))
  })

  // Peacock-Teal Access Tier Pill
  const pillY = 636
  fctx.save()
  fctx.fillStyle = '#155D63'
  fctx.strokeStyle = '#E3B85A'
  fctx.lineWidth = 2
  const pillW = 396
  const pillH = 52
  const px = (w - pillW) / 2
  fctx.beginPath()
  fctx.roundRect(px, pillY - 34, pillW, pillH, 26)
  fctx.fill()
  fctx.stroke()
  fctx.restore()

  fctx.fillStyle = '#FAF3E2'
  fctx.font = '600 17px "Plus Jakarta Sans", sans-serif'
  fctx.letterSpacing = '3px'
  fctx.fillText(config.vipPass.seatTier.toUpperCase(), w / 2, pillY - 2)
  fctx.letterSpacing = '0px'

  // Couple + Date + Venue block
  fctx.fillStyle = '#2B1410'
  fctx.font = '600 36px "Cormorant Garamond", Georgia, serif'
  fctx.fillText(`${config.couple.groom}  &  ${config.couple.bride}`, w / 2, 754)

  fctx.fillStyle = '#962426'
  fctx.font = '700 22px "Plus Jakarta Sans", sans-serif'
  fctx.letterSpacing = '4px'
  fctx.fillText('18 – 22 FEB 2027', w / 2, 800)
  fctx.letterSpacing = '0px'

  fctx.fillStyle = '#155D63'
  fctx.font = '600 17px "Plus Jakarta Sans", sans-serif'
  fctx.letterSpacing = '3px'
  fctx.fillText(config.vipPass.venueShort, w / 2, 842)
  fctx.letterSpacing = '0px'

  // Bottom pass serial
  fctx.strokeStyle = 'rgba(181, 129, 31, 0.5)'
  fctx.lineWidth = 1
  fctx.beginPath()
  fctx.moveTo(140, 892)
  fctx.lineTo(w - 140, 892)
  fctx.stroke()

  fctx.fillStyle = '#6B5240'
  fctx.font = '600 15px "Plus Jakarta Sans", sans-serif'
  fctx.letterSpacing = '3px'
  fctx.fillText(`PASS NO. ${passCode}`, w / 2, 934)
  fctx.letterSpacing = '0px'

  // --- BACK ---
  const backCanvas = makeCanvas()
  const bctx = backCanvas.getContext('2d')!
  paintKanjeevaramBase(bctx, w, h)

  bctx.textAlign = 'center'
  bctx.fillStyle = '#155D63'
  bctx.font = '700 17px "Plus Jakarta Sans", sans-serif'
  bctx.letterSpacing = '5px'
  bctx.fillText('CELEBRATION ITINERARY', w / 2, 224)
  bctx.letterSpacing = '0px'

  bctx.fillStyle = '#962426'
  bctx.font = '600 46px "Cormorant Garamond", Georgia, serif'
  bctx.fillText(config.mainDate.venueName, w / 2, 298)

  bctx.fillStyle = '#6B5240'
  bctx.font = '400 20px "Plus Jakarta Sans", sans-serif'
  const addrLines = wrapCanvasText(bctx, config.mainDate.venueAddress, 500, 2)
  addrLines.forEach((line, i) => {
    bctx.fillText(line, w / 2, 348 + i * 30)
  })

  drawDiamond(bctx, w / 2, 424, 8, '#B5811F')

  // Ceremonies mini schedule
  let sy = 492
  config.ceremonies.forEach((ev) => {
    bctx.textAlign = 'left'
    bctx.fillStyle = '#962426'
    bctx.font = '600 28px "Cormorant Garamond", Georgia, serif'
    bctx.fillText(ev.name, 126, sy)

    bctx.textAlign = 'right'
    bctx.fillStyle = '#155D63'
    bctx.font = '600 17px "Plus Jakarta Sans", sans-serif'
    bctx.fillText(
      `${ev.shortDay} · ${ev.timeLabel.replace(' onwards', '')}`,
      w - 126,
      sy - 2,
    )
    sy += 62
  })

  bctx.textAlign = 'center'
  bctx.strokeStyle = 'rgba(181, 129, 31, 0.5)'
  bctx.beginPath()
  bctx.moveTo(140, 822)
  bctx.lineTo(w - 140, 822)
  bctx.stroke()

  bctx.fillStyle = '#6B5240'
  bctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif'
  bctx.fillText('Present this Patrika pass at reception', w / 2, 874)

  bctx.fillStyle = '#962426'
  bctx.font = '700 18px "Plus Jakarta Sans", sans-serif'
  bctx.letterSpacing = '4px'
  bctx.fillText(config.couple.hashtag.toUpperCase(), w / 2, 926)
  bctx.letterSpacing = '0px'

  return {
    frontUrl: frontCanvas.toDataURL('image/png'),
    backUrl: backCanvas.toDataURL('image/png'),
    passCode,
  }
}
