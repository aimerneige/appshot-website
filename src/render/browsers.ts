// Browser chrome layouts. They take their colours, fonts and window buttons
// from the OS theme (ChromeEnv), so any browser can sit on any OS.
import { getDomain } from 'tldts'
import { ICONS, favicon, fit, fillRound, hline, icon, rgba, roundRect, splitUrl, text, urlText } from './draw'
import type { BrowserDef, BrowserId, ChromeEnv } from './types'
import type { Ctx } from './draw'

/** Usable horizontal span of the first row once window buttons are placed. */
function firstRow(ctx: Ctx, w: number, cy: number, env: ChromeEnv) {
  const c = env.controls
  if (!c) return { L: 0, R: w }
  if (c.side === 'left') {
    c.draw(ctx, 0, cy, env.pal, env.theme)
    return { L: c.width, R: w }
  }
  c.draw(ctx, w - c.width, cy, env.pal, env.theme)
  return { L: 0, R: w - c.width - 6 }
}

function focusRing(ctx: Ctx, env: ChromeEnv, x: number, y: number, w: number, h: number, r: number) {
  // Firefox draws GTK-styled entries, so it picks up the theme's accent focus ring
  if (!env.os.focusRing || env.browser !== 'firefox') return
  roundRect(ctx, x - 0.5, y - 0.5, w + 1, h + 1, r + 0.5)
  ctx.strokeStyle = env.accent
  ctx.lineWidth = 1.5
  ctx.stroke()
  roundRect(ctx, x - 2, y - 2, w + 4, h + 4, r + 2)
  ctx.strokeStyle = rgba(env.accent, 0.25)
  ctx.lineWidth = 2
  ctx.stroke()
}

function field(ctx: Ctx, env: ChromeEnv, x: number, y: number, w: number, h: number, r: number) {
  fillRound(ctx, x, y, w, h, r, env.pal.field)
  if (env.pal.fieldBorder) {
    roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r)
    ctx.strokeStyle = env.pal.fieldBorder
    ctx.lineWidth = 1
    ctx.stroke()
  }
  focusRing(ctx, env, x, y, w, h, r)
}

// ---------------------------------------------------------------------------
// Firefox (Proton): floating tabs + navigation toolbar
const FF_TAB = 42
const FF_NAV = 40
const firefox: BrowserDef = {
  id: 'firefox',
  height: FF_TAB + FF_NAV,
  usesTitle: true,
  draw(ctx, w, env) {
    const p = env.pal
    ctx.fillStyle = p.frame
    ctx.fillRect(0, 0, w, FF_TAB)
    const cy = FF_TAB / 2
    const { L, R } = firstRow(ctx, w, cy, env)

    icon(ctx, ICONS.tabGroup, L + 22, cy, 16, p.sub, 1.6)
    const tx = L + 42
    const tw = Math.max(80, Math.min(240, R - tx - 44))
    const ty = 6
    const th = FF_TAB - 12
    ctx.save()
    ctx.shadowColor = p.tabShadow
    ctx.shadowBlur = 4
    ctx.shadowOffsetY = 0.5
    fillRound(ctx, tx, ty, tw, th, 4, p.bar)
    ctx.restore()
    favicon(ctx, tx + 18, ty + th / 2, 7, env.accent)
    text(ctx, env.title, tx + 32, ty + th / 2 + 0.5, { font: `400 12px ${env.font}`, color: p.text, maxW: tw - 62 })
    icon(ctx, ICONS.close, tx + tw - 14, ty + th / 2, 12, p.sub, 1.5)
    if (tx + tw + 30 < R) icon(ctx, ICONS.plus, tx + tw + 20, cy, 15, p.sub, 1.6)

    const ny = FF_TAB
    ctx.fillStyle = p.bar
    ctx.fillRect(0, ny, w, FF_NAV)
    const iy = ny + FF_NAV / 2
    icon(ctx, ICONS.back, 20, iy, 16, p.text, 1.6)
    icon(ctx, ICONS.forward, 52, iy, 16, p.dim, 1.6)
    icon(ctx, ICONS.reload, 84, iy, 15, p.text, 1.6)
    const showRight = w > 360
    const fx = 106
    const fw = Math.max(60, w - fx - (showRight ? 82 : 12))
    field(ctx, env, fx, ny + 5, fw, FF_NAV - 10, 4)
    const url = splitUrl(env.url)
    icon(ctx, ICONS.shield, fx + 16, iy, 15, p.sub, 1.5)
    icon(ctx, ICONS.lock, fx + 38, iy, 14, url.secure ? p.sub : p.dim, 1.5)
    const star = fw > 200 ? 30 : 6
    urlText(ctx, { strong: url.host, weak: url.rest }, fx + 54, iy + 0.5, fw - 54 - star, `400 13px ${env.font}`, p.text, p.sub)
    if (fw > 200) icon(ctx, ICONS.star, fx + fw - 16, iy, 15, p.sub, 1.5)
    if (showRight) {
      icon(ctx, ICONS.download, w - 54, iy, 16, p.text, 1.6)
      icon(ctx, ICONS.menu, w - 22, iy, 16, p.text, 1.6)
    }
    hline(ctx, 0, ny + FF_NAV, w, p.line)
  },
}

// ---------------------------------------------------------------------------
// Chromium family: flared tabs + pill omnibox
const CR_TAB = 40
const CR_BAR = 44
function chromium(id: 'chrome' | 'edge'): BrowserDef {
  const edge = id === 'edge'
  return {
    id,
    height: CR_TAB + CR_BAR,
    usesTitle: true,
    draw(ctx, w, env) {
      const p = env.pal
      ctx.fillStyle = p.frame
      ctx.fillRect(0, 0, w, CR_TAB)
      const cy = CR_TAB / 2 + 2
      const { L, R } = firstRow(ctx, w, cy, env)

      let tx = L + 10
      if (edge) {
        icon(ctx, ICONS.tabGroup, L + 22, cy, 16, p.sub, 1.5)
        tx = L + 44
      }
      const tw = Math.max(90, Math.min(250, R - tx - 40))
      const ty = 8
      const r = 8
      ctx.beginPath()
      ctx.moveTo(tx - r, CR_TAB)
      ctx.arcTo(tx, CR_TAB, tx, CR_TAB - r, r)
      ctx.lineTo(tx, ty + r)
      ctx.arcTo(tx, ty, tx + r, ty, r)
      ctx.lineTo(tx + tw - r, ty)
      ctx.arcTo(tx + tw, ty, tx + tw, ty + r, r)
      ctx.lineTo(tx + tw, CR_TAB - r)
      ctx.arcTo(tx + tw, CR_TAB, tx + tw + r, CR_TAB, r)
      ctx.closePath()
      ctx.fillStyle = p.bar
      ctx.fill()
      const tcy = ty + (CR_TAB - ty) / 2
      favicon(ctx, tx + 18, tcy, 7.5, env.accent)
      text(ctx, env.title, tx + 33, tcy + 0.5, { font: `400 12px ${env.font}`, color: p.text, maxW: tw - 63 })
      icon(ctx, ICONS.close, tx + tw - 15, tcy, 12, p.sub, 1.4)
      if (tx + tw + 34 < R) icon(ctx, ICONS.plus, tx + tw + 22, tcy, 15, p.text, 1.4)

      const by = CR_TAB
      ctx.fillStyle = p.bar
      ctx.fillRect(0, by, w, CR_BAR)
      const iy = by + CR_BAR / 2
      icon(ctx, ICONS.back, 20, iy, 16, p.text, 1.5)
      icon(ctx, ICONS.forward, 54, iy, 16, p.dim, 1.5)
      icon(ctx, ICONS.reload, 88, iy, 16, p.text, 1.5)
      const showRight = w > 380
      const fx = 112
      const fw = Math.max(60, w - fx - (showRight ? (edge ? 92 : 124) : 12))
      const fh = edge ? 32 : 34
      field(ctx, env, fx, iy - fh / 2, fw, fh, edge ? 16 : fh / 2)
      const url = splitUrl(env.url)
      if (edge) icon(ctx, ICONS.lock, fx + 20, iy, 14, p.sub, 1.4)
      else {
        // Chrome "page info" tune chip
        fillRound(ctx, fx + 6, iy - 12, 24, 24, 12, env.theme === 'light' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)')
        icon(ctx, 'M5 8h8M17 8h2M5 16h2M11 16h8M15 6v4M9 14v4', fx + 18, iy, 14, p.text, 1.5)
      }
      const star = fw > 200 ? 34 : 8
      urlText(ctx, { strong: url.host, weak: url.rest }, fx + 38, iy + 0.5, fw - 38 - star, `400 13.5px ${env.font}`, p.text, p.sub)
      if (fw > 200) icon(ctx, ICONS.star, fx + fw - 20, iy, 15, p.sub, 1.4)
      if (showRight) {
        let rx = w - 24
        icon(ctx, edge ? ICONS.dots : 'M12 5h.01M12 12h.01M12 19h.01', rx, iy, 18, p.text, 2.4)
        rx -= 38
        ctx.beginPath()
        ctx.arc(rx, iy, 10, 0, Math.PI * 2)
        ctx.fillStyle = env.accent
        ctx.fill()
        icon(ctx, ICONS.user, rx, iy + 1, 13, '#fff', 1.6)
        if (!edge) icon(ctx, ICONS.puzzle, rx - 34, iy, 16, p.text, 1.4)
      }
      hline(ctx, 0, by + CR_BAR, w, p.line)
    },
  }
}

// ---------------------------------------------------------------------------
// Safari: single compact row
const SF_H = 52
const safari: BrowserDef = {
  id: 'safari',
  height: SF_H,
  usesTitle: false,
  draw(ctx, w, env) {
    const p = env.pal
    ctx.fillStyle = p.bar
    ctx.fillRect(0, 0, w, SF_H)
    const cy = SF_H / 2
    const { L: L0, R: R0 } = firstRow(ctx, w, cy, env)
    const compact = w < 560
    let left = L0 + 2
    if (!compact) {
      icon(ctx, ICONS.sidebar, left + 16, cy, 17, p.sub, 1.5)
      left += 40
    }
    icon(ctx, ICONS.chevLeft, left + 10, cy, 17, p.sub, 1.8)
    icon(ctx, ICONS.chevRight, left + 38, cy, 17, p.dim, 1.8)
    left += 60
    const icons = compact ? 1 : 3
    const right = R0 - 18 - icons * 32
    let fw = Math.min(Math.max(w * 0.42, 220), 600, right - left - 8)
    let fx = w / 2 - fw / 2
    if (fx < left) fx = left
    if (fx + fw > right) fw = Math.max(80, right - fx)
    const fh = 30
    field(ctx, env, fx, cy - fh / 2, fw, fh, 8)
    const url = splitUrl(env.url)
    const f = `500 13px ${env.font}`
    ctx.font = f
    const maxT = fw - 64
    const tw = Math.min(ctx.measureText(url.host).width, maxT)
    const tx = fx + fw / 2 + 8
    if (url.secure) icon(ctx, ICONS.lockFill, tx - tw / 2 - 11, cy, 11, p.sub, 1, true)
    text(ctx, url.host, tx, cy + 0.5, { font: f, color: p.text, align: 'center', maxW: maxT })
    if (fw > 160) icon(ctx, ICONS.reload, fx + fw - 16, cy, 13, p.sub, 1.7)
    let rx = R0 - 34
    icon(ctx, ICONS.tabs, rx, cy, 17, p.sub, 1.5)
    if (!compact) {
      rx -= 32
      icon(ctx, ICONS.plus, rx, cy, 17, p.sub, 1.6)
      rx -= 32
      icon(ctx, ICONS.share, rx, cy, 17, p.sub, 1.5)
    }
    hline(ctx, 0, SF_H, w, p.line)
  },
}

// ---------------------------------------------------------------------------
// GNOME Web (Epiphany): libadwaita header bar
const GW_H = 47
const gnomeWeb: BrowserDef = {
  id: 'gnome-web',
  height: GW_H,
  usesTitle: false,
  adwaita: true,
  draw(ctx, w, env) {
    const p = env.pal
    ctx.fillStyle = p.bar
    ctx.fillRect(0, 0, w, GW_H)
    const cy = GW_H / 2
    hline(ctx, 0, GW_H, w, p.line)
    const { R } = firstRow(ctx, w, cy, env)
    if (R >= 35) icon(ctx, ICONS.chevLeft, 23, cy, 14, p.text, 1.2)
    if (R >= 75) icon(ctx, ICONS.chevRight, 63, cy, 14, p.dim, 1.2)
    if (R >= 114) icon(ctx, ICONS.plus, 102, cy, 17, p.text, 1.2)

    const menuX = R - 17
    const bookmarksX = menuX - 40
    const tabsX = bookmarksX - 40
    const left = 124
    if (menuX < left) return
    icon(ctx, ICONS.dots, menuX, cy, 17, p.text, 2)
    const showOverview = tabsX >= left + 100
    if (showOverview) {
      icon(ctx, 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', tabsX, cy, 15, p.text, 1.2)
      icon(ctx, 'M5 3v18M10 3v18M15 3v18M18 3l4 18', bookmarksX, cy, 14, p.text, 1.2)
    }

    const right = (showOverview ? tabsX : menuX) - 22
    const available = right - left
    if (available >= 36) {
      // Epiphany clamps the centered location entry with a cubic transition.
      // Reserve room around it for the header actions as the window shrinks.
      const centered = Math.max(0, w - 2 * (w - right + 36))
      const progress = Math.max(0, Math.min(1, (centered - 560) / 900))
      const preferred = centered <= 560 ? centered : 860 - 300 * (1 - progress) ** 3
      const fw = Math.min(available, Math.max(220, preferred))
      const fx = Math.max(left, Math.min((w - fw) / 2, right - fw))
      const fh = 34
      fillRound(ctx, fx, cy - fh / 2, fw, fh, 8, p.field)
      icon(ctx, 'M5 6h12M5 12h16M5 18h7', fx + 17, cy, 12, p.text, 1.9)
      if (fw >= 68) icon(ctx, ICONS.reload, fx + fw - 17, cy, 14, p.text, 1.2)

      const url = splitUrl(env.url)
      const host = URL.parse(env.url)?.hostname ?? url.host
      const domain = getDomain(host, { allowPrivateDomains: true })
      const prefix = domain ? url.host.slice(0, host.length - domain.length) : ''
      const warning = url.secure ? '' : 'Not Secure — '
      const address = domain ? url.host : env.url
      const font = `400 16px ${env.font}`
      ctx.font = font
      const label = fit(ctx, warning + address, fw - 76)
      let x = fx + (fw - ctx.measureText(label).width) / 2
      x += text(ctx, label.slice(0, warning.length), x, cy, { font, color: p.text })
      x += text(ctx, label.slice(warning.length, warning.length + prefix.length), x, cy, { font, color: p.sub })
      text(ctx, label.slice(warning.length + prefix.length), x, cy, { font, color: p.text })
    }
  },
}

export const BROWSERS: BrowserDef[] = [firefox, chromium('chrome'), chromium('edge'), safari, gnomeWeb]
export const BROWSER_MAP = Object.fromEntries(BROWSERS.map((b) => [b.id, b])) as Record<BrowserId, BrowserDef>
export const BROWSER_NAMES: Record<BrowserId, string> = {
  firefox: 'Firefox',
  chrome: 'Chrome',
  edge: 'Edge',
  safari: 'Safari',
  'gnome-web': 'GNOME Web',
}
