// Low-level canvas helpers shared by every window style.
// All window-style drawing happens in "logical" pixels: the compositor scales
// the context, so a style only has to think in 1x units.

export type Ctx = CanvasRenderingContext2D

export function roundRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | [number, number, number, number],
) {
  const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r]
  const m = Math.min(w, h) / 2
  const c = (v: number) => Math.max(0, Math.min(v, m))
  ctx.beginPath()
  ctx.moveTo(x + c(tl), y)
  ctx.lineTo(x + w - c(tr), y)
  ctx.arcTo(x + w, y, x + w, y + c(tr), c(tr))
  ctx.lineTo(x + w, y + h - c(br))
  ctx.arcTo(x + w, y + h, x + w - c(br), y + h, c(br))
  ctx.lineTo(x + c(bl), y + h)
  ctx.arcTo(x, y + h, x, y + h - c(bl), c(bl))
  ctx.lineTo(x, y + c(tl))
  ctx.arcTo(x, y, x + c(tl), y, c(tl))
  ctx.closePath()
}

export function fillRound(ctx: Ctx, x: number, y: number, w: number, h: number, r: number | [number, number, number, number], fill: string | CanvasGradient) {
  roundRect(ctx, x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
}

export function hline(ctx: Ctx, x: number, y: number, w: number, color: string, lw = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y - lw, w, lw)
}

const pathCache = new Map<string, Path2D>()
function p2d(d: string) {
  let p = pathCache.get(d)
  if (!p) {
    p = new Path2D(d)
    pathCache.set(d, p)
  }
  return p
}

/** Stroke a 24×24 line icon centred at (cx, cy). */
export function icon(
  ctx: Ctx,
  d: string,
  cx: number,
  cy: number,
  size: number,
  color: string,
  strokeWidth = 1.6,
  fill = false,
) {
  const s = size / 24
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(s, s)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (fill) {
    ctx.fillStyle = color
    ctx.fill(p2d(d))
  } else {
    ctx.strokeStyle = color
    ctx.lineWidth = strokeWidth / s
    ctx.stroke(p2d(d))
  }
  ctx.restore()
}

export const ICONS = {
  back: 'M19 12H5M11 18l-6-6 6-6',
  forward: 'M5 12h14M13 6l6 6-6 6',
  chevLeft: 'M15 5l-7 7 7 7',
  chevRight: 'M9 5l7 7-7 7',
  chevDown: 'M6 9l6 6 6-6',
  chevUp: 'M6 15l6-6 6 6',
  reload: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  lock: 'M7.5 11V8a4.5 4.5 0 0 1 9 0v3M6 11h12v9H6z',
  lockFill: 'M12 2.5a5 5 0 0 0-5 5V10H6a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 18 10h-1V7.5a5 5 0 0 0-5-5zm-3 7.5V7.5a3 3 0 0 1 6 0V10z',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z',
  share: 'M12 3v12M7.5 7.5L12 3l4.5 4.5M6 11H5v10h14V11h-1',
  tabs: 'M8 8V5h11v11h-3M5 8h11v11H5z',
  sidebar: 'M4 5h16v14H4zM10 5v14',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5',
  download: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c1.2-3.5 4-5 7.5-5s6.3 1.5 7.5 5',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3z',
  tabGroup: 'M4 5h16v14H4zM4 9h16',
  puzzle: 'M9 4h4v2.5a1.5 1.5 0 0 0 3 0V4h3v6h-2.5a1.5 1.5 0 0 0 0 3H19v7H5v-7h2.5a1.5 1.5 0 0 0 0-3H5V4z',
  reader: 'M5 6h14M5 10h14M5 14h9M5 18h6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
} as const

export interface UrlParts {
  secure: boolean
  scheme: string
  host: string
  rest: string
}

export function splitUrl(raw: string): UrlParts {
  const s = raw.trim()
  const m = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)(.*)$/i.exec(s)
  if (m) return { secure: m[1].toLowerCase() === 'https', scheme: m[1].toLowerCase(), host: m[2], rest: m[3] === '/' ? '' : m[3] }
  const i = s.search(/[/?#]/)
  return { secure: true, scheme: 'https', host: i < 0 ? s : s.slice(0, i), rest: i < 0 ? '' : s.slice(i) }
}

/** Truncate text with an ellipsis so it fits maxW (in current ctx font). */
export function fit(ctx: Ctx, text: string, maxW: number): string {
  if (maxW <= 0) return ''
  if (ctx.measureText(text).width <= maxW) return text
  const ell = '…'
  let lo = 0
  let hi = text.length
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (ctx.measureText(text.slice(0, mid) + ell).width <= maxW) lo = mid
    else hi = mid - 1
  }
  return lo === 0 ? '' : text.slice(0, lo) + ell
}

export function text(
  ctx: Ctx,
  str: string,
  x: number,
  y: number,
  opts: { font: string; color: string; align?: CanvasTextAlign; maxW?: number },
) {
  ctx.font = opts.font
  ctx.fillStyle = opts.color
  ctx.textAlign = opts.align ?? 'left'
  ctx.textBaseline = 'middle'
  const s = opts.maxW != null ? fit(ctx, str, opts.maxW) : str
  ctx.fillText(s, x, y)
  return ctx.measureText(s).width
}

/** Draw host in strong colour followed by the rest of the URL in a muted colour. */
export function urlText(
  ctx: Ctx,
  parts: { strong: string; weak: string },
  x: number,
  y: number,
  maxW: number,
  font: string,
  strongColor: string,
  weakColor: string,
  align: 'left' | 'center' = 'left',
) {
  ctx.font = font
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  const sw = ctx.measureText(parts.strong).width
  const ww = ctx.measureText(parts.weak).width
  const total = sw + ww
  let sx = x
  if (align === 'center') sx = x - Math.min(total, maxW) / 2
  if (sw >= maxW) {
    ctx.fillStyle = strongColor
    ctx.fillText(fit(ctx, parts.strong, maxW), sx, y)
    return
  }
  ctx.fillStyle = strongColor
  ctx.fillText(parts.strong, sx, y)
  ctx.fillStyle = weakColor
  ctx.fillText(fit(ctx, parts.weak, maxW - sw), sx + sw, y)
}

/** A small round favicon placeholder drawn with the accent colour. */
export function favicon(ctx: Ctx, cx: number, cy: number, r: number, color: string, image?: CanvasImageSource | null) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  if (image) {
    ctx.clip()
    ctx.drawImage(image, cx - r, cy - r, r * 2, r * 2)
  } else {
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
    g.addColorStop(0, color)
    g.addColorStop(1, shift(color, -0.25))
    ctx.fillStyle = g
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,.9)'
    ctx.beginPath()
    ctx.arc(cx, cy, r * 0.38, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shift(hex: string, amt: number): string {
  const n = parseHex(hex)
  if (!n) return hex
  const f = (c: number) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))
  return `rgb(${f(n[0])},${f(n[1])},${f(n[2])})`
}

export function parseHex(hex: string): [number, number, number] | null {
  let h = hex.trim().replace(/^#/, '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

export function rgba(hex: string, a: number) {
  const n = parseHex(hex) ?? [0, 0, 0]
  return `rgba(${n[0]},${n[1]},${n[2]},${a})`
}
