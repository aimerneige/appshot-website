// macOS (Safari-like compact toolbar with traffic lights).
import { ICONS, fillRound, hline, icon, splitUrl, text } from '../draw'
import type { WindowStyle } from '../types'

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", "Inter", system-ui, sans-serif'
const H = 52

const C = {
  light: { bar: '#F6F6F6', field: 'rgba(0,0,0,0.055)', text: 'rgba(0,0,0,0.85)', sub: 'rgba(0,0,0,0.5)', dim: 'rgba(0,0,0,0.25)', line: 'rgba(0,0,0,0.12)' },
  dark: { bar: '#323234', field: 'rgba(255,255,255,0.09)', text: 'rgba(255,255,255,0.88)', sub: 'rgba(255,255,255,0.55)', dim: 'rgba(255,255,255,0.25)', line: 'rgba(0,0,0,0.6)' },
}

function light(ctx: CanvasRenderingContext2D, x: number, y: number, fill: string, ring: string) {
  ctx.beginPath()
  ctx.arc(x, y, 6, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineWidth = 0.5
  ctx.strokeStyle = ring
  ctx.stroke()
}

export const macos: WindowStyle = {
  id: 'macos',
  radius: 10,
  chromeHeight: H,
  usesTitle: false,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.16)'),
  draw(ctx, w, p) {
    const c = C[p.theme]
    ctx.fillStyle = c.bar
    ctx.fillRect(0, 0, w, H)
    const cy = H / 2
    light(ctx, 20, cy, '#FF5F57', 'rgba(0,0,0,0.12)')
    light(ctx, 40, cy, '#FEBC2E', 'rgba(0,0,0,0.12)')
    light(ctx, 60, cy, '#28C840', 'rgba(0,0,0,0.12)')

    const compact = w < 560
    let left = 80
    if (!compact) {
      icon(ctx, ICONS.sidebar, 96, cy, 17, c.sub, 1.5)
      left = 120
    }
    icon(ctx, ICONS.chevLeft, left + 10, cy, 17, c.sub, 1.8)
    icon(ctx, ICONS.chevRight, left + 38, cy, 17, c.dim, 1.8)
    left += 60

    const rightIcons = compact ? 1 : 3
    const right = w - 18 - rightIcons * 32
    const avail = right - left - 8
    let fw = Math.min(Math.max(w * 0.42, 220), 600, avail)
    let fx = w / 2 - fw / 2
    if (fx < left) fx = left
    if (fx + fw > right) fw = Math.max(80, right - fx)
    const fh = 30
    fillRound(ctx, fx, cy - fh / 2, fw, fh, 8, c.field)

    const url = splitUrl(p.url)
    ctx.font = `500 13px ${FONT}`
    const maxText = fw - 64
    const tw = Math.min(ctx.measureText(url.host).width, maxText)
    const tx = fx + fw / 2 + 8
    if (url.secure) icon(ctx, ICONS.lockFill, tx - tw / 2 - 11, cy, 11, c.sub, 1, true)
    text(ctx, url.host, tx, cy + 0.5, { font: `500 13px ${FONT}`, color: c.text, align: 'center', maxW: maxText })
    if (fw > 160) icon(ctx, ICONS.reload, fx + fw - 16, cy, 13, c.sub, 1.7)

    let rx = w - 34
    icon(ctx, ICONS.tabs, rx, cy, 17, c.sub, 1.5)
    if (!compact) {
      rx -= 32
      icon(ctx, ICONS.plus, rx, cy, 17, c.sub, 1.6)
      rx -= 32
      icon(ctx, ICONS.share, rx, cy, 17, c.sub, 1.5)
    }
    hline(ctx, 0, H, w, c.line)
  },
}
