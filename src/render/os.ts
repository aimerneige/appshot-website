// Operating-system themes: palette, fonts, corner radius and window buttons.
import { ICONS, icon, roundRect, text } from './draw'
import type { OsDef, OsId, Palette, WindowControls } from './types'

// ---------------------------------------------------------------------------
// AnduinOS — Ubuntu-based GNOME shipping vinceliuice/Fluent-gtk-theme,
// installed with `--tweaks noborder round` (src/mods/25-fluent-gtk-theme) and
// gtk-theme='Fluent-round-Dark', button-layout=':minimize,maximize,close'
// (src/mods/35-dconf-patch/dconf.ini). Values from Fluent's sass sources:
//   $window-radius (round) 8px · titlebar() #F7F7F7 / #202020
//   $background #F2F2F2 / #333333 · $base #FFFFFF / #2B2B2B
//   on(): rgba(0,0,0,.87)/.6/.38 · white/.7/.5 · circular titlebuttons
//   theme() accents: default #1A73E8 / #3281EA + Material palette.
// It is installed WITHOUT `-l/--libadwaita`, so libadwaita apps such as
// GNOME Web stay stock Adwaita (see browsers.ts `adwaita`).
// ---------------------------------------------------------------------------
const anduinos: OsDef = {
  id: 'anduinos',
  font: '"Noto Sans", "Noto Sans CJK SC", "Ubuntu", "Cantarell", system-ui, sans-serif',
  radius: 8,
  outline: () => null, // `noborder` tweak
  decoration: 'csd',
  focusRing: true,
  palette: {
    light: { frame: '#F2F2F2', bar: '#FFFFFF', field: '#F0F0F0', fieldBorder: null, text: 'rgba(0,0,0,0.87)', sub: 'rgba(0,0,0,0.6)', dim: 'rgba(0,0,0,0.38)', line: 'rgba(0,0,0,0.12)', tabShadow: 'rgba(0,0,0,0.16)', btn: 'rgba(0,0,0,0.06)' },
    dark: { frame: '#202020', bar: '#2B2B2B', field: '#1C1C1C', fieldBorder: null, text: '#FFFFFF', sub: 'rgba(255,255,255,0.7)', dim: 'rgba(255,255,255,0.5)', line: 'rgba(255,255,255,0.12)', tabShadow: 'rgba(0,0,0,0.5)', btn: 'rgba(255,255,255,0.08)' },
  },
  controls: {
    side: 'right',
    width: 112,
    draw(ctx, x0, cy, pal) {
      // minimize, maximize, close — plain icons on circular (transparent) buttons
      icon(ctx, 'M4 12h16', x0 + 19, cy, 12, pal.text, 1.5)
      icon(ctx, 'M4 4h16v16H4z', x0 + 55, cy, 10.5, pal.text, 1.5)
      icon(ctx, ICONS.close, x0 + 91, cy, 14, pal.text, 1.5)
    },
  },
  defaultAccent: { id: 'default', light: '#1A73E8', dark: '#3281EA' },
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
  browsers: ['firefox', 'gnome-web', 'chrome', 'edge'],
}

// ---------------------------------------------------------------------------
const macos: OsDef = {
  id: 'macos',
  font: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", "Inter", system-ui, sans-serif',
  radius: 10,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.16)'),
  decoration: 'csd',
  palette: {
    light: { frame: '#E4E4E6', bar: '#F6F6F6', field: 'rgba(0,0,0,0.055)', fieldBorder: null, text: 'rgba(0,0,0,0.85)', sub: 'rgba(0,0,0,0.5)', dim: 'rgba(0,0,0,0.25)', line: 'rgba(0,0,0,0.12)', tabShadow: 'rgba(0,0,0,0.14)', btn: 'rgba(0,0,0,0.06)' },
    dark: { frame: '#1E1E20', bar: '#323234', field: 'rgba(255,255,255,0.09)', fieldBorder: null, text: 'rgba(255,255,255,0.88)', sub: 'rgba(255,255,255,0.55)', dim: 'rgba(255,255,255,0.25)', line: 'rgba(0,0,0,0.6)', tabShadow: 'rgba(0,0,0,0.5)', btn: 'rgba(255,255,255,0.08)' },
  },
  controls: {
    side: 'left',
    width: 78,
    draw(ctx, x0, cy) {
      const lights = ['#FF5F57', '#FEBC2E', '#28C840']
      lights.forEach((c, i) => {
        ctx.beginPath()
        ctx.arc(x0 + 20 + i * 20, cy, 6, 0, Math.PI * 2)
        ctx.fillStyle = c
        ctx.fill()
        ctx.lineWidth = 0.5
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'
        ctx.stroke()
      })
    },
  },
  defaultAccent: { id: 'default', light: '#0A84FF', dark: '#0A84FF' },
  browsers: ['safari', 'chrome', 'firefox', 'edge'],
}

// ---------------------------------------------------------------------------
const windows: OsDef = {
  id: 'windows',
  font: '"Segoe UI Variable Text", "Segoe UI", "Inter", system-ui, sans-serif',
  radius: 8,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.12)'),
  decoration: 'csd',
  palette: {
    light: { frame: '#E9EDF1', bar: '#FFFFFF', field: '#F1F3F5', fieldBorder: null, text: '#1B1B1B', sub: '#5F6368', dim: '#B5B8BC', line: 'rgba(0,0,0,0.08)', tabShadow: 'rgba(0,0,0,0.12)', btn: 'rgba(0,0,0,0.05)' },
    dark: { frame: '#1C1C1E', bar: '#2E2E30', field: '#1F1F21', fieldBorder: null, text: '#F3F3F3', sub: '#C2C2C2', dim: '#6E6E70', line: 'rgba(0,0,0,0.5)', tabShadow: 'rgba(0,0,0,0.5)', btn: 'rgba(255,255,255,0.06)' },
  },
  controls: {
    side: 'right',
    width: 138,
    draw(ctx, x0, cy, pal) {
      // Segoe Fluent caption glyphs, 46px wide buttons
      const xs = [x0 + 23, x0 + 69, x0 + 115]
      ctx.save()
      ctx.strokeStyle = pal.text
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(xs[0] - 5, cy + 0.5)
      ctx.lineTo(xs[0] + 5, cy + 0.5)
      ctx.stroke()
      ctx.beginPath()
      roundRect(ctx, xs[1] - 5, cy - 5, 10, 10, 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(xs[2] - 5, cy - 5)
      ctx.lineTo(xs[2] + 5, cy + 5)
      ctx.moveTo(xs[2] + 5, cy - 5)
      ctx.lineTo(xs[2] - 5, cy + 5)
      ctx.stroke()
      ctx.restore()
    },
  },
  defaultAccent: { id: 'default', light: '#0067C0', dark: '#4CC2FF' },
  browsers: ['edge', 'chrome', 'firefox'],
}

// ---------------------------------------------------------------------------
// ChromeOS: Chrome with the Material 3 ("Chrome Refresh 2023") look.
// Rounded 12px windows, tinted tab strip, plain caption icons on the right.
const chromeos: OsDef = {
  id: 'chromeos',
  font: '"Google Sans", "Google Sans Text", "Roboto", "Inter", system-ui, sans-serif',
  radius: 12,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.1)'),
  decoration: 'csd',
  palette: {
    light: { frame: '#D3E3FD', bar: '#FFFFFF', field: '#E9EEF6', fieldBorder: null, text: '#1F1F1F', sub: '#474747', dim: '#A8ABB0', line: 'rgba(0,0,0,0.08)', tabShadow: 'rgba(0,0,0,0.12)', btn: 'rgba(0,0,0,0.06)' },
    dark: { frame: '#1F1F1F', bar: '#3C3C3C', field: '#282828', fieldBorder: null, text: '#E3E3E3', sub: '#C7C7C7', dim: '#6F6F6F', line: 'rgba(0,0,0,0.4)', tabShadow: 'rgba(0,0,0,0.5)', btn: 'rgba(255,255,255,0.08)' },
  },
  controls: {
    side: 'right',
    width: 108,
    draw(ctx, x0, cy, pal) {
      icon(ctx, 'M6 12h12', x0 + 18, cy, 16, pal.text, 1.6)
      icon(ctx, 'M6.5 6.5h11v11h-11z', x0 + 52, cy, 14, pal.text, 1.6)
      icon(ctx, ICONS.close, x0 + 86, cy, 15, pal.text, 1.6)
    },
  },
  defaultAccent: { id: 'default', light: '#0B57D0', dark: '#A8C7FA' },
  browsers: ['chrome'],
}

// ---------------------------------------------------------------------------
// GNOME (Adwaita / libadwaita)
const adwaitaPalette: Record<'light' | 'dark', Palette> = {
  light: { frame: '#DEDEE2', bar: '#EBEBED', field: 'rgba(0,0,6,0.08)', fieldBorder: null, text: 'rgba(0,0,6,0.8)', sub: 'rgba(0,0,6,0.55)', dim: 'rgba(0,0,6,0.3)', line: 'rgba(0,0,6,0.12)', tabShadow: 'rgba(0,0,6,0.14)', btn: 'rgba(0,0,6,0.1)' },
  dark: { frame: '#232327', bar: '#2E2E32', field: 'rgba(255,255,255,0.1)', fieldBorder: null, text: '#FFFFFF', sub: 'rgba(255,255,255,0.65)', dim: 'rgba(255,255,255,0.3)', line: 'rgba(0,0,6,0.36)', tabShadow: 'rgba(0,0,0,0.45)', btn: 'rgba(255,255,255,0.1)' },
}

const gnome: OsDef = {
  id: 'gnome',
  font: '"Adwaita Sans", "Cantarell", "Inter", system-ui, sans-serif',
  radius: 12,
  outline: (t) => (t === 'light' ? 'rgba(0,0,6,0.14)' : 'rgba(255,255,255,0.08)'),
  decoration: 'csd',
  palette: adwaitaPalette,
  controls: {
    side: 'right',
    width: 44,
    draw(ctx, x0, cy, pal) {
      // libadwaita default layout: a single round close button
      ctx.beginPath()
      ctx.arc(x0 + 22, cy, 12, 0, Math.PI * 2)
      ctx.fillStyle = pal.btn
      ctx.fill()
      icon(ctx, ICONS.close, x0 + 22, cy, 12, pal.text, 1.8)
    },
  },
  defaultAccent: { id: 'default', light: '#3584E4', dark: '#3584E4' },
  browsers: ['gnome-web', 'firefox', 'chrome', 'edge'],
}

// ---------------------------------------------------------------------------
// KDE Plasma 6 (Breeze) — server-side title bar
const kde: OsDef = {
  id: 'kde',
  font: '"Noto Sans", "Inter", system-ui, sans-serif',
  radius: 6,
  bottomRadius: 4,
  outline: (t) => (t === 'light' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.1)'),
  decoration: 'ssd',
  titlebarHeight: 30,
  palette: {
    light: { frame: '#DEE0E2', bar: '#EFF0F1', field: '#FCFCFC', fieldBorder: '#BABCBE', text: '#232629', sub: '#707479', dim: '#B4B6B9', line: 'rgba(0,0,0,0.1)', tabShadow: 'rgba(0,0,0,0.12)', btn: 'rgba(0,0,0,0.06)' },
    dark: { frame: '#2A2E32', bar: '#202326', field: '#141618', fieldBorder: '#45484C', text: '#FCFCFC', sub: '#A1A9B1', dim: '#5A5E63', line: 'rgba(0,0,0,0.4)', tabShadow: 'rgba(0,0,0,0.5)', btn: 'rgba(255,255,255,0.08)' },
  },
  controls: {
    side: 'right',
    width: 84,
    draw(ctx, x0, cy, pal) {
      // Breeze: minimize ▾, maximize ▴, close ✕
      icon(ctx, ICONS.chevDown, x0 + 14, cy, 14, pal.text, 1.5)
      icon(ctx, ICONS.chevUp, x0 + 40, cy, 14, pal.text, 1.5)
      icon(ctx, ICONS.close, x0 + 66, cy, 12, pal.text, 1.5)
    },
  },
  drawTitlebar(ctx, w, env) {
    const h = 30
    const cy = h / 2
    ctx.fillStyle = env.pal.frame
    ctx.fillRect(0, 0, w, h)
    icon(ctx, ICONS.globe, 16, cy, 16, env.accent, 1.6)
    kde.controls.draw(ctx, w - kde.controls.width, cy, env.pal, env.theme)
    const app = { firefox: 'Firefox', chrome: 'Chrome', edge: 'Edge', safari: 'Safari', 'gnome-web': 'Web' } as const
    const name = app[env.browser] ?? 'Browser'
    const title = env.title ? `${env.title} — ${name}` : name
    text(ctx, title, w / 2, cy + 0.5, { font: `400 12.5px ${env.font}`, color: env.pal.text, align: 'center', maxW: w - 200 })
  },
  defaultAccent: { id: 'default', light: '#3DAEE9', dark: '#3DAEE9' },
  browsers: ['firefox', 'chrome', 'edge', 'gnome-web'],
}

export const OSES: OsDef[] = [anduinos, macos, windows, chromeos, gnome, kde]
export const OS_MAP = Object.fromEntries(OSES.map((o) => [o.id, o])) as Record<OsId, OsDef>
export const GNOME = gnome

/**
 * GNOME 47+ accent colours used by libadwaita. AnduinOS's accent extensions
 * sync the same accent choice to org.gnome.desktop.interface accent-color,
 * so a libadwaita app shows these instead of Fluent's hex values.
 */
export const ADWAITA_ACCENTS: Record<string, string> = {
  default: '#3584E4',
  purple: '#9141AC',
  pink: '#D56199',
  red: '#E62D42',
  orange: '#ED5B00',
  yellow: '#C88800',
  green: '#3A944A',
  teal: '#2190A4',
  grey: '#6F8396',
}

/**
 * libadwaita honours the desktop's button-layout. GNOME defaults to close
 * only; AnduinOS sets ':minimize,maximize,close' and KDE's GTK settings
 * expose minimize/maximize/close too, so libadwaita draws three round buttons.
 */
export const ADWAITA_THREE_BUTTONS: WindowControls = {
  side: 'right',
  width: 104,
  draw(ctx, x0, cy, pal) {
    const xs = [x0 + 22, x0 + 52, x0 + 82]
    xs.forEach((x) => {
      ctx.beginPath()
      ctx.arc(x, cy, 12, 0, Math.PI * 2)
      ctx.fillStyle = pal.btn
      ctx.fill()
    })
    icon(ctx, 'M7 12h10', xs[0], cy, 14, pal.text, 1.8)
    icon(ctx, 'M6.5 6.5h11v11h-11z', xs[1], cy, 12, pal.text, 1.7)
    icon(ctx, ICONS.close, xs[2], cy, 12, pal.text, 1.8)
  },
}
