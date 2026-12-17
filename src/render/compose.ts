import { roundRect, parseHex } from './draw'
import type { BrowserId, ChromeTheme, OsId } from './types'
import { ADWAITA_THREE_BUTTONS, GNOME, OS_MAP } from './os'
import { BROWSER_MAP } from './browsers'

/** Combine an OS theme with a browser layout. */
export function resolveChrome(osId: OsId, browserId: BrowserId) {
  const os = OS_MAP[osId]
  const br = BROWSER_MAP[os.browsers.includes(browserId) ? browserId : os.browsers[0]]
  // libadwaita apps ignore the GTK theme and always draw Adwaita CSD
  const eff = br.adwaita ? GNOME : os
  const ssd = eff.decoration === 'ssd'
  const titlebar = ssd ? (eff.titlebarHeight ?? 0) : 0
  const controls = ssd ? null : br.adwaita && os.id !== 'gnome' ? ADWAITA_THREE_BUTTONS : eff.controls
  return {
    controls,
    os,
    eff,
    br,
    ssd,
    titlebar,
    height: br.height + titlebar,
    radius: eff.radius,
    bottomRadius: eff.bottomRadius ?? eff.radius,
  }
}

export interface Gradient {
  id: string
  stops: string[]
  angle: number
}

export const GRADIENTS: Gradient[] = [
  { id: 'fluent', stops: ['#0F5FD6', '#3E8BF5', '#9CC7FF'], angle: 135 },
  { id: 'aurora', stops: ['#6D7CFF', '#C164FF', '#FF7EB3'], angle: 135 },
  { id: 'sunset', stops: ['#FF9A8B', '#FF6A88', '#FF99AC'], angle: 120 },
  { id: 'ocean', stops: ['#2BC0E4', '#3A7BD5'], angle: 150 },
  { id: 'mint', stops: ['#43E97B', '#38F9D7'], angle: 135 },
  { id: 'peach', stops: ['#FFE29F', '#FFA99F', '#FF719A'], angle: 135 },
  { id: 'dusk', stops: ['#2C3E50', '#4CA1AF'], angle: 135 },
  { id: 'night', stops: ['#141E30', '#243B55', '#3D2C8D'], angle: 160 },
  { id: 'mono', stops: ['#E6E9EF', '#C8CED9'], angle: 160 },
  { id: 'graphite', stops: ['#434343', '#1A1A1A'], angle: 160 },
]

export const SOLIDS = ['#FFFFFF', '#F2F3F5', '#E8EEF9', '#FDF1E7', '#1E1E22', '#0B1020', '#2B5BD7', '#7C3AED']

export type Background =
  | { type: 'none' }
  | { type: 'gradient'; id: string }
  | { type: 'solid'; color: string }
  | { type: 'blur' }

export interface RenderOptions {
  os: OsId
  browser: BrowserId
  theme: ChromeTheme
  url: string
  title: string
  accent: string
  /** chrome scale factor relative to logical px */
  scale: number
  /** padding around the frame in logical px */
  padding: number
  /** semi-transparent glass border thickness in logical px */
  frame: number
  /** 0..1 */
  frameOpacity: number
  /** 0..1 */
  shadow: number
  background: Background
}

/** Pick a sensible chrome scale for an image of the given width. */
export function autoScale(imgW: number) {
  const s = imgW / 1440
  return Math.min(3, Math.max(1, Math.round(s * 4) / 4))
}

export function layout(img: { width: number; height: number }, o: RenderOptions) {
  const st = resolveChrome(o.os, o.browser)
  const k = o.scale
  const chromeH = Math.round(st.height * k)
  const winW = img.width
  const winH = img.height + chromeH
  const frame = Math.round(o.frame * k)
  const pad = Math.round(o.padding * k)
  const W = winW + 2 * (frame + pad)
  const H = winH + 2 * (frame + pad)
  return { st, k, chromeH, winW, winH, frame, pad, W, H, winX: pad + frame, winY: pad + frame }
}

const blurCache = new WeakMap<CanvasImageSource, HTMLCanvasElement>()
function blurredSource(img: HTMLImageElement | HTMLCanvasElement) {
  let c = blurCache.get(img)
  if (c) return c
  // Downsample a lot, then let bilinear upscaling produce a soft wash.
  c = document.createElement('canvas')
  const w = 48
  const h = Math.max(1, Math.round((img.height / img.width) * w))
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  x.filter = 'blur(2px) saturate(1.4)'
  x.drawImage(img, -4, -4, w + 8, h + 8)
  blurCache.set(img, c)
  return c
}

function paintBackground(ctx: CanvasRenderingContext2D, W: number, H: number, bg: Background, img: HTMLImageElement | HTMLCanvasElement) {
  if (bg.type === 'none') return
  if (bg.type === 'solid') {
    ctx.fillStyle = parseHex(bg.color) ? bg.color : '#ffffff'
    ctx.fillRect(0, 0, W, H)
    return
  }
  if (bg.type === 'blur') {
    const src = blurredSource(img)
    ctx.save()
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    // cover
    const s = Math.max(W / src.width, H / src.height) * 1.15
    const dw = src.width * s
    const dh = src.height * s
    ctx.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh)
    ctx.fillStyle = 'rgba(0,0,0,0.06)'
    ctx.fillRect(0, 0, W, H)
    ctx.restore()
    return
  }
  const g = GRADIENTS.find((x) => x.id === bg.id) ?? GRADIENTS[0]
  const a = ((g.angle - 90) * Math.PI) / 180
  const len = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a))
  const cx = W / 2
  const cy = H / 2
  const dx = (Math.cos(a) * len) / 2
  const dy = (Math.sin(a) * len) / 2
  const lg = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy)
  g.stops.forEach((s, i) => lg.addColorStop(i / (g.stops.length - 1), s))
  ctx.fillStyle = lg
  ctx.fillRect(0, 0, W, H)
  // subtle soft light blobs for depth
  const rg = ctx.createRadialGradient(W * 0.2, H * 0.1, 0, W * 0.2, H * 0.1, Math.max(W, H) * 0.7)
  rg.addColorStop(0, 'rgba(255,255,255,0.22)')
  rg.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, W, H)
}

/** Render the final composition into `canvas` at `outScale`× the native size. */
export function render(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | HTMLCanvasElement,
  o: RenderOptions,
  outScale = 1,
) {
  const L = layout(img, o)
  const { st, k, chromeH, winW, winH, frame, W, H, winX, winY } = L
  canvas.width = Math.max(1, Math.round(W * outScale))
  canvas.height = Math.max(1, Math.round(H * outScale))
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(outScale, 0, 0, outScale, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  paintBackground(ctx, W, H, o.background, img)

  const r = st.radius * k
  const br = st.bottomRadius * k
  const fr = r + frame
  const fbr = br + frame
  const outerX = winX - frame
  const outerY = winY - frame
  const outerW = winW + frame * 2
  const outerH = winH + frame * 2

  // ---- Drop shadow (only outside the shape, so the glass frame stays clean) ----
  if (o.shadow > 0) {
    const sh = document.createElement('canvas')
    sh.width = canvas.width
    sh.height = canvas.height
    const s = sh.getContext('2d')!
    s.setTransform(outScale, 0, 0, outScale, 0, 0)
    const strength = o.shadow
    const base = Math.max(winW, winH)
    const layers = [
      { blur: base * 0.012 * strength + 2 * k, y: base * 0.004 * strength, a: 0.18 * strength + 0.04 },
      { blur: base * 0.05 * strength + 6 * k, y: base * 0.02 * strength, a: 0.32 * strength },
    ]
    for (const l of layers) {
      s.save()
      s.shadowColor = `rgba(0,0,0,${Math.min(1, l.a)})`
      s.shadowBlur = l.blur * outScale
      s.shadowOffsetY = l.y * outScale
      roundRect(s, outerX, outerY, outerW, outerH, [fr, fr, fbr, fbr])
      s.fillStyle = '#000'
      s.fill()
      s.restore()
    }
    s.globalCompositeOperation = 'destination-out'
    roundRect(s, outerX, outerY, outerW, outerH, [fr, fr, fbr, fbr])
    s.fill()
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(sh, 0, 0)
    ctx.restore()
  }

  // ---- Semi-transparent glass frame ----
  if (frame > 0) {
    ctx.save()
    roundRect(ctx, outerX, outerY, outerW, outerH, [fr, fr, fbr, fbr])
    roundRect(ctx, winX, winY, winW, winH, [r, r, br, br])
    ctx.fillStyle = o.theme === 'dark' ? `rgba(40,40,46,${o.frameOpacity})` : `rgba(255,255,255,${o.frameOpacity})`
    ctx.fill('evenodd')
    // crisp highlight on the outer edge
    roundRect(ctx, outerX + 0.5 * k, outerY + 0.5 * k, outerW - k, outerH - k, [fr, fr, fbr, fbr])
    ctx.strokeStyle = o.theme === 'dark' ? `rgba(255,255,255,${0.1 + o.frameOpacity * 0.15})` : `rgba(255,255,255,${0.35 + o.frameOpacity * 0.4})`
    ctx.lineWidth = k
    ctx.stroke()
    ctx.restore()
  }

  // ---- Window ----
  ctx.save()
  roundRect(ctx, winX, winY, winW, winH, [r, r, br, br])
  ctx.clip()
  ctx.fillStyle = o.theme === 'dark' ? '#1b1b1d' : '#ffffff'
  ctx.fillRect(winX, winY, winW, winH)
  ctx.drawImage(img, winX, winY + chromeH, img.width, img.height)
  ctx.save()
  ctx.translate(winX, winY)
  ctx.scale(k, k)
  // Ensure the chrome exactly fills its rounded pixel height
  ctx.scale(1, chromeH / k / st.height)
  const lw = winW / k
  const env = {
    os: st.eff,
    pal: st.eff.palette[o.theme],
    theme: o.theme,
    url: o.url,
    title: o.title,
    accent: o.accent,
    font: st.eff.font,
    browser: st.br.id,
    controls: st.controls,
  }
  if (st.ssd && st.eff.drawTitlebar) {
    st.eff.drawTitlebar(ctx, lw, env)
    ctx.translate(0, st.titlebar)
  }
  st.br.draw(ctx, lw, env)
  ctx.restore()
  ctx.restore()

  const outline = st.eff.outline(o.theme)
  if (outline) {
    ctx.save()
    roundRect(ctx, winX + 0.5, winY + 0.5, winW - 1, winH - 1, [r, r, br, br])
    ctx.strokeStyle = outline
    ctx.lineWidth = Math.max(1, k * 0.75)
    ctx.stroke()
    ctx.restore()
  }
  return { width: canvas.width, height: canvas.height }
}
