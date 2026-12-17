// AnduinOS = Ubuntu-based GNOME desktop shipping Firefox with the
// Fluent GTK theme (vinceliuice/Fluent-gtk-theme) installed with
// `--tweaks noborder round` and gtk-theme 'Fluent-round-Dark'
// (see AnduinOS src/mods/25-fluent-gtk-theme & 35-dconf-patch/dconf.ini).
//
// Values below are taken from Fluent's sass sources:
//   $window-radius (round) = 8px, $corner-radius (round) = 4px
//   titlebar(): light #F7F7F7, dark #202020
//   $background: light #F2F2F2, dark #333333 · $base: light #FFFFFF, dark #2B2B2B
//   text: on(): rgba(0,0,0,.87)/.6 · white/rgba(255,255,255,.7)
//   titlebuttons: 'circular', close hover = $red-300 (#E57373)
//   button-layout ':minimize,maximize,close' (AnduinOS dconf)
//   theme() accents: default #1A73E8 / #3281EA, Material palette otherwise.

import { ICONS, fillRound, favicon, hline, icon, roundRect, splitUrl, text, urlText, rgba } from '../draw'
import type { WindowStyle } from '../types'

const FONT = '"Noto Sans", "Noto Sans CJK SC", "Ubuntu", "Cantarell", system-ui, sans-serif'

const C = {
  light: {
    strip: '#F2F2F2',
    nav: '#FFFFFF',
    field: '#F0F0F0',
    tabShadow: 'rgba(0,0,0,0.16)',
    text: 'rgba(0,0,0,0.87)',
    sub: 'rgba(0,0,0,0.6)',
    dim: 'rgba(0,0,0,0.38)',
    divider: 'rgba(0,0,0,0.12)',
  },
  dark: {
    strip: '#202020',
    nav: '#2B2B2B',
    field: '#1C1C1C',
    tabShadow: 'rgba(0,0,0,0.5)',
    text: '#FFFFFF',
    sub: 'rgba(255,255,255,0.7)',
    dim: 'rgba(255,255,255,0.5)',
    divider: 'rgba(255,255,255,0.12)',
  },
}

const TAB_H = 42
const NAV_H = 40

export const anduinos: WindowStyle = {
  id: 'anduinos',
  radius: 8,
  chromeHeight: TAB_H + NAV_H,
  usesTitle: true,
  outline: () => null, // `noborder` tweak
  accents: [
    { id: 'default', light: '#1A73E8', dark: '#3281EA' },
    { id: 'purple', light: '#AB47BC', dark: '#BA68C8' },
    { id: 'pink', light: '#EC407A', dark: '#F06292' },
    { id: 'red', light: '#E53935', dark: '#F44336' },
    { id: 'orange', light: '#F57C00', dark: '#FB8C00' },
    { id: 'yellow', light: '#FBC02D', dark: '#FFD600' },
    { id: 'green', light: '#4CAF50', dark: '#66BB6A' },
    { id: 'teal', light: '#009688', dark: '#26A69A' },
    { id: 'grey', light: '#616161', dark: '#757575' },
  ],
  draw(ctx, w, p) {
    const c = C[p.theme]
    const url = splitUrl(p.url)

    // ---- Tab strip (GTK headerbar area, CSD) ----
    ctx.fillStyle = c.strip
    ctx.fillRect(0, 0, w, TAB_H)

    // Circular title buttons on the right: minimize, maximize, close
    const btnY = TAB_H / 2
    const cx = [w - 21, w - 57, w - 93]
    icon(ctx, ICONS.close, cx[0], btnY, 14, c.text, 1.5)
    icon(ctx, 'M4 4h16v16H4z', cx[1], btnY, 10.5, c.text, 1.5)
    icon(ctx, 'M4 12h16', cx[2], btnY, 12, c.text, 1.5)

    const stripRight = w - 112
    // Firefox View / list tabs button at left
    icon(ctx, ICONS.tabGroup, 22, btnY, 16, c.sub, 1.6)

    // Selected tab (Proton style floating tab with Fluent 4px corner radius)
    const tabX = 42
    const tabW = Math.max(80, Math.min(240, stripRight - tabX - 44))
    const tabY = 6
    const tabH = TAB_H - 12
    ctx.save()
    ctx.shadowColor = c.tabShadow
    ctx.shadowBlur = 4
    ctx.shadowOffsetY = 0.5
    fillRound(ctx, tabX, tabY, tabW, tabH, 4, c.nav)
    ctx.restore()
    favicon(ctx, tabX + 18, tabY + tabH / 2, 7, p.accent)
    text(ctx, p.title, tabX + 32, tabY + tabH / 2 + 0.5, {
      font: `400 12px ${FONT}`,
      color: c.text,
      maxW: tabW - 32 - 30,
    })
    icon(ctx, ICONS.close, tabX + tabW - 14, tabY + tabH / 2, 12, c.sub, 1.5)

    // New tab button
    if (tabX + tabW + 30 < stripRight) icon(ctx, ICONS.plus, tabX + tabW + 20, btnY, 15, c.sub, 1.6)

    // ---- Navigation toolbar ----
    const ny = TAB_H
    ctx.fillStyle = c.nav
    ctx.fillRect(0, ny, w, NAV_H)
    const iy = ny + NAV_H / 2
    icon(ctx, ICONS.back, 20, iy, 16, c.text, 1.6)
    icon(ctx, ICONS.forward, 52, iy, 16, c.dim, 1.6)
    icon(ctx, ICONS.reload, 84, iy, 15, c.text, 1.6)

    const showRight = w > 360
    const fx = 106
    const fw = Math.max(60, w - fx - (showRight ? 82 : 12))
    const fy = ny + 5
    const fh = NAV_H - 10
    // Focused url bar: accent outline like Firefox follows the GTK accent
    fillRound(ctx, fx, fy, fw, fh, 4, c.field)
    roundRect(ctx, fx - 0.5, fy - 0.5, fw + 1, fh + 1, 4.5)
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 1.5
    ctx.stroke()
    roundRect(ctx, fx - 2, fy - 2, fw + 4, fh + 4, 6)
    ctx.strokeStyle = rgba(p.accent, 0.25)
    ctx.lineWidth = 2
    ctx.stroke()

    icon(ctx, ICONS.shield, fx + 16, iy, 15, c.sub, 1.5)
    icon(ctx, ICONS.lock, fx + 38, iy, 14, url.secure ? c.sub : c.dim, 1.5)
    const starRoom = fw > 200 ? 30 : 6
    urlText(ctx, { strong: url.host, weak: url.rest }, fx + 54, iy + 0.5, fw - 54 - starRoom, `400 13px ${FONT}`, c.text, c.sub)
    if (fw > 200) icon(ctx, ICONS.star, fx + fw - 16, iy, 15, c.sub, 1.5)

    if (showRight) {
      icon(ctx, ICONS.download, w - 54, iy, 16, c.text, 1.6)
      icon(ctx, ICONS.menu, w - 22, iy, 16, c.text, 1.6)
    }
    hline(ctx, 0, ny + NAV_H, w, c.divider)
  },
}
