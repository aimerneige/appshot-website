// GNOME (Epiphany / GNOME Web on libadwaita).
import { ICONS, fillRound, hline, icon, splitUrl, text } from '../draw'
import type { WindowStyle } from '../types'

const FONT = '"Adwaita Sans", "Cantarell", "Inter", system-ui, sans-serif'
const H = 47

const C = {
  light: { bar: '#EBEBED', field: 'rgba(0,0,6,0.08)', btn: 'rgba(0,0,6,0.1)', text: 'rgba(0,0,6,0.8)', sub: 'rgba(0,0,6,0.55)', dim: 'rgba(0,0,6,0.3)', line: 'rgba(0,0,6,0.12)' },
  dark: { bar: '#2E2E32', field: 'rgba(255,255,255,0.1)', btn: 'rgba(255,255,255,0.1)', text: '#FFFFFF', sub: 'rgba(255,255,255,0.65)', dim: 'rgba(255,255,255,0.3)', line: 'rgba(0,0,6,0.36)' },
}

export const gnome: WindowStyle = {
  id: 'gnome',
  radius: 12,
  chromeHeight: H,
  usesTitle: false,
  outline: (t) => (t === 'light' ? 'rgba(0,0,6,0.14)' : 'rgba(255,255,255,0.08)'),
  draw(ctx, w, p) {
    const c = C[p.theme]
    ctx.fillStyle = c.bar
    ctx.fillRect(0, 0, w, H)
    const cy = H / 2
    icon(ctx, ICONS.back, 23, cy, 16, c.text, 1.7)
    icon(ctx, ICONS.forward, 57, cy, 16, c.dim, 1.7)
    icon(ctx, ICONS.reload, 91, cy, 16, c.text, 1.7)

    // Close button (libadwaita circular)
    const closeX = w - 22
    ctx.beginPath()
    ctx.arc(closeX, cy, 12, 0, Math.PI * 2)
    ctx.fillStyle = c.btn
    ctx.fill()
    icon(ctx, ICONS.close, closeX, cy, 12, c.text, 1.8)

    const compact = w < 520
    let rx = closeX - 40
    icon(ctx, ICONS.menu, rx, cy, 16, c.text, 1.7)
    if (!compact) {
      rx -= 36
      icon(ctx, ICONS.tabs, rx, cy, 16, c.text, 1.6)
    }
    const left = 112
    const right = rx - 22
    let fw = Math.min(Math.max(w * 0.48, 220), 640, right - left)
    let fx = w / 2 - fw / 2
    if (fx < left) fx = left
    if (fx + fw > right) fw = Math.max(60, right - fx)
    const fh = 34
    fillRound(ctx, fx, cy - fh / 2, fw, fh, 6, c.field)
    const url = splitUrl(p.url)
    icon(ctx, url.secure ? ICONS.lock : ICONS.globe, fx + 18, cy, 15, c.sub, 1.6)
    if (fw > 200) icon(ctx, ICONS.star, fx + fw - 18, cy, 15, c.sub, 1.6)
    const maxW = fw - 80
    text(ctx, url.host + url.rest, fx + fw / 2, cy + 0.5, { font: `400 14px ${FONT}`, color: c.text, align: 'center', maxW })
    hline(ctx, 0, H, w, c.line)
  },
}
