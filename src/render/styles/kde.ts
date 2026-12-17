// KDE Plasma 6 (Breeze decoration + Breeze-styled browser toolbar).
import { ICONS, fillRound, hline, icon, roundRect, splitUrl, text, urlText } from '../draw'
import type { WindowStyle } from '../types'

const FONT = '"Noto Sans", "Inter", system-ui, sans-serif'
const TITLE_H = 30
const BAR_H = 42

const C = {
  light: { title: '#DEE0E2', bar: '#EFF0F1', field: '#FCFCFC', border: '#BABCBE', text: '#232629', sub: '#707479', dim: '#B4B6B9', line: 'rgba(0,0,0,0.1)' },
  dark: { title: '#2A2E32', bar: '#202326', field: '#141618', border: '#45484C', text: '#FCFCFC', sub: '#A1A9B1', dim: '#5A5E63', line: 'rgba(0,0,0,0.4)' },
}

export const kde: WindowStyle = {
  id: 'kde',
  radius: 6,
  bottomRadius: 4,
  chromeHeight: TITLE_H + BAR_H,
  usesTitle: true,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.1)'),
  draw(ctx, w, p) {
    const c = C[p.theme]
    // Title bar
    ctx.fillStyle = c.title
    ctx.fillRect(0, 0, w, TITLE_H)
    const ty = TITLE_H / 2
    icon(ctx, ICONS.globe, 16, ty, 16, p.accent, 1.6)
    // Breeze buttons: minimize ▾, maximize ▴, close ✕
    const bx = [w - 18, w - 44, w - 70]
    icon(ctx, ICONS.close, bx[0], ty, 12, c.text, 1.5)
    icon(ctx, ICONS.chevUp, bx[1], ty, 14, c.text, 1.5)
    icon(ctx, ICONS.chevDown, bx[2], ty, 14, c.text, 1.5)
    const title = p.title ? `${p.title} — Browser` : 'Browser'
    text(ctx, title, w / 2, ty + 0.5, { font: `400 12.5px ${FONT}`, color: c.text, align: 'center', maxW: w - 200 })

    // Toolbar
    const by = TITLE_H
    ctx.fillStyle = c.bar
    ctx.fillRect(0, by, w, BAR_H)
    hline(ctx, 0, by + 0.5, w, c.line, 0.5)
    const iy = by + BAR_H / 2
    icon(ctx, ICONS.back, 18, iy, 16, c.text, 1.5)
    icon(ctx, ICONS.forward, 48, iy, 16, c.dim, 1.5)
    icon(ctx, ICONS.reload, 78, iy, 15, c.text, 1.5)
    const wide = w > 440
    if (wide) icon(ctx, ICONS.home, 108, iy, 16, c.text, 1.5)
    const fx = wide ? 130 : 100
    const fw = Math.max(60, w - fx - (wide ? 76 : 12))
    const fh = 30
    fillRound(ctx, fx, iy - fh / 2, fw, fh, 3, c.field)
    roundRect(ctx, fx + 0.5, iy - fh / 2 + 0.5, fw - 1, fh - 1, 3)
    ctx.strokeStyle = c.border
    ctx.lineWidth = 1
    ctx.stroke()
    const url = splitUrl(p.url)
    icon(ctx, ICONS.lock, fx + 16, iy, 14, url.secure ? '#27AE60' : c.sub, 1.5)
    urlText(ctx, { strong: url.scheme + '://' + url.host, weak: url.rest }, fx + 32, iy + 0.5, fw - 44, `400 13px ${FONT}`, c.text, c.sub)
    if (wide) {
      icon(ctx, ICONS.download, w - 52, iy, 16, c.text, 1.5)
      icon(ctx, ICONS.menu, w - 22, iy, 16, c.text, 1.5)
    }
    hline(ctx, 0, by + BAR_H, w, c.line)
  },
}
