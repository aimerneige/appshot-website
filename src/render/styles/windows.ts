// Windows 11 (Edge-like: Mica tab strip, caption buttons, pill address bar).
import { ICONS, fillRound, favicon, hline, icon, splitUrl, text, urlText } from '../draw'
import type { WindowStyle } from '../types'

const FONT = '"Segoe UI Variable Text", "Segoe UI", "Inter", system-ui, sans-serif'
const TAB_H = 40
const BAR_H = 44

const C = {
  light: { strip: '#E9EDF1', tab: '#FFFFFF', field: '#F1F3F5', text: '#1B1B1B', sub: '#5F6368', dim: '#B5B8BC', line: 'rgba(0,0,0,0.08)' },
  dark: { strip: '#1C1C1E', tab: '#2E2E30', field: '#1F1F21', text: '#F3F3F3', sub: '#C2C2C2', dim: '#6E6E70', line: 'rgba(0,0,0,0.5)' },
}

export const windows: WindowStyle = {
  id: 'windows',
  radius: 8,
  chromeHeight: TAB_H + BAR_H,
  usesTitle: true,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.12)'),
  draw(ctx, w, p) {
    const c = C[p.theme]
    ctx.fillStyle = c.strip
    ctx.fillRect(0, 0, w, TAB_H)

    // Caption buttons (46 wide each), thin Segoe Fluent glyphs
    const capW = 46
    const gy = 16
    const xs = [w - capW / 2, w - capW * 1.5, w - capW * 2.5]
    ctx.strokeStyle = c.text
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(xs[0] - 5, gy - 5); ctx.lineTo(xs[0] + 5, gy + 5)
    ctx.moveTo(xs[0] + 5, gy - 5); ctx.lineTo(xs[0] - 5, gy + 5)
    ctx.stroke()
    fillRound(ctx, xs[1] - 5, gy - 5, 10, 10, 2, 'transparent')
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(xs[2] - 5, gy + 0.5); ctx.lineTo(xs[2] + 5, gy + 0.5)
    ctx.stroke()

    const stripRight = w - capW * 3 - 8
    icon(ctx, ICONS.tabGroup, 22, TAB_H / 2 + 2, 16, c.sub, 1.5)

    // Active tab with flared bottom corners
    const tx = 44
    const tw = Math.max(90, Math.min(250, stripRight - tx - 40))
    const ty = 8
    const r = 8
    ctx.beginPath()
    ctx.moveTo(tx - r, TAB_H)
    ctx.arcTo(tx, TAB_H, tx, TAB_H - r, r)
    ctx.lineTo(tx, ty + r)
    ctx.arcTo(tx, ty, tx + r, ty, r)
    ctx.lineTo(tx + tw - r, ty)
    ctx.arcTo(tx + tw, ty, tx + tw, ty + r, r)
    ctx.lineTo(tx + tw, TAB_H - r)
    ctx.arcTo(tx + tw, TAB_H, tx + tw + r, TAB_H, r)
    ctx.closePath()
    ctx.fillStyle = c.tab
    ctx.fill()
    const tcy = ty + (TAB_H - ty) / 2
    favicon(ctx, tx + 18, tcy, 7.5, p.accent)
    text(ctx, p.title, tx + 33, tcy + 0.5, { font: `400 12px ${FONT}`, color: c.text, maxW: tw - 33 - 30 })
    icon(ctx, ICONS.close, tx + tw - 15, tcy, 12, c.sub, 1.4)
    if (tx + tw + 34 < stripRight) icon(ctx, ICONS.plus, tx + tw + 22, tcy, 15, c.text, 1.4)

    // Toolbar
    const by = TAB_H
    ctx.fillStyle = c.tab
    ctx.fillRect(0, by, w, BAR_H)
    const iy = by + BAR_H / 2
    icon(ctx, ICONS.back, 20, iy, 16, c.text, 1.4)
    icon(ctx, ICONS.forward, 54, iy, 16, c.dim, 1.4)
    icon(ctx, ICONS.reload, 88, iy, 16, c.text, 1.4)
    const showRight = w > 380
    const fx = 112
    const fw = Math.max(60, w - fx - (showRight ? 92 : 12))
    const fh = 32
    fillRound(ctx, fx, iy - fh / 2, fw, fh, fh / 2, c.field)
    const url = splitUrl(p.url)
    icon(ctx, ICONS.lock, fx + 20, iy, 14, c.sub, 1.4)
    const starRoom = fw > 200 ? 34 : 8
    urlText(ctx, { strong: url.host, weak: url.rest }, fx + 36, iy + 0.5, fw - 36 - starRoom, `400 13.5px ${FONT}`, c.text, c.sub)
    if (fw > 200) icon(ctx, ICONS.star, fx + fw - 20, iy, 15, c.sub, 1.4)
    if (showRight) {
      // profile avatar
      ctx.beginPath()
      ctx.arc(w - 62, iy, 10, 0, Math.PI * 2)
      ctx.fillStyle = p.accent
      ctx.fill()
      icon(ctx, ICONS.user, w - 62, iy + 1, 13, '#fff', 1.6)
      icon(ctx, ICONS.dots, w - 24, iy, 18, c.text, 2.4)
    }
    hline(ctx, 0, by + BAR_H, w, c.line)
  },
}
