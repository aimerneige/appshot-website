import { fillRound } from './draw'

const FONT = '"Inter", "Noto Sans", system-ui, sans-serif'

/** Generates a fake landing-page screenshot so users can try the tool instantly. */
export function makeSample(dark = false, W = 1440, H = 900): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')!
  const bg = dark ? '#0E1116' : '#FBFBFD'
  const fg = dark ? '#F2F4F8' : '#12141A'
  const sub = dark ? 'rgba(242,244,248,.6)' : 'rgba(18,20,26,.58)'
  const card = dark ? '#171B22' : '#FFFFFF'
  const line = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'
  x.fillStyle = bg
  x.fillRect(0, 0, W, H)

  // glow
  const g = x.createRadialGradient(W * 0.72, H * 0.2, 0, W * 0.72, H * 0.2, W * 0.5)
  g.addColorStop(0, dark ? 'rgba(109,124,255,.35)' : 'rgba(109,124,255,.22)')
  g.addColorStop(1, 'rgba(109,124,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, W, H)

  // nav
  x.fillStyle = fg
  const lg = x.createLinearGradient(80, 30, 112, 62)
  lg.addColorStop(0, '#6D7CFF')
  lg.addColorStop(1, '#C164FF')
  fillRound(x, 80, 30, 32, 32, 9, lg)
  x.font = `700 22px ${FONT}`
  x.textBaseline = 'middle'
  x.fillStyle = fg
  x.fillText('Nimbus', 124, 47)
  x.font = `500 16px ${FONT}`
  x.fillStyle = sub
  ;['Product', 'Pricing', 'Docs', 'Blog'].forEach((t, i) => x.fillText(t, 560 + i * 100, 47))
  fillRound(x, W - 210, 26, 130, 40, 20, fg)
  x.fillStyle = bg
  x.font = `600 15px ${FONT}`
  x.textAlign = 'center'
  x.fillText('Get started', W - 145, 47)
  x.textAlign = 'left'
  x.fillStyle = line
  x.fillRect(0, 92, W, 1)

  // hero
  fillRound(x, 80, 170, 220, 34, 17, dark ? 'rgba(109,124,255,.18)' : 'rgba(109,124,255,.12)')
  x.fillStyle = '#6D7CFF'
  x.font = `600 14px ${FONT}`
  x.fillText('New: Realtime sync  →', 100, 188)
  x.fillStyle = fg
  x.font = `800 64px ${FONT}`
  x.fillText('Ship ideas at the', 80, 270)
  const tg = x.createLinearGradient(80, 0, 640, 0)
  tg.addColorStop(0, '#6D7CFF')
  tg.addColorStop(1, '#FF6FB5')
  x.fillStyle = tg
  x.fillText('speed of thought.', 80, 346)
  x.fillStyle = sub
  x.font = `400 20px ${FONT}`
  x.fillText('A calm, fast workspace for teams who care about craft.', 80, 410)
  x.fillText('Plan, write and build — all in one place.', 80, 440)
  fillRound(x, 80, 490, 170, 52, 12, '#6D7CFF')
  fillRound(x, 266, 490, 150, 52, 12, card)
  x.strokeStyle = line
  x.lineWidth = 1
  x.stroke()
  x.textAlign = 'center'
  x.font = `600 17px ${FONT}`
  x.fillStyle = '#fff'
  x.fillText('Start free', 165, 517)
  x.fillStyle = fg
  x.fillText('Live demo', 341, 517)
  x.textAlign = 'left'

  // dashboard mock card
  const cx = 780
  const cy = 150
  const cw = 580
  const ch = 400
  x.save()
  x.shadowColor = dark ? 'rgba(0,0,0,.5)' : 'rgba(30,40,90,.14)'
  x.shadowBlur = 40
  x.shadowOffsetY = 16
  fillRound(x, cx, cy, cw, ch, 18, card)
  x.restore()
  x.fillStyle = fg
  x.font = `700 18px ${FONT}`
  x.fillText('Weekly activity', cx + 28, cy + 38)
  x.fillStyle = sub
  x.font = `400 14px ${FONT}`
  x.fillText('+24% vs last week', cx + 28, cy + 62)
  const bars = [0.42, 0.66, 0.5, 0.82, 0.58, 0.94, 0.72]
  bars.forEach((b, i) => {
    const bw = 52
    const bh = 230 * b
    const bx = cx + 36 + i * 76
    const by = cy + ch - 40 - bh
    const bgd = x.createLinearGradient(0, by, 0, by + bh)
    bgd.addColorStop(0, i === 5 ? '#FF6FB5' : '#6D7CFF')
    bgd.addColorStop(1, i === 5 ? 'rgba(255,111,181,.35)' : 'rgba(109,124,255,.25)')
    fillRound(x, bx, by, bw, bh, 10, bgd)
  })

  // feature cards
  const feats = [
    ['#6D7CFF', 'Instant', 'Everything loads in under 50ms.'],
    ['#FF6FB5', 'Private', 'End-to-end encrypted by default.'],
    ['#2BC0A4', 'Extensible', 'Hundreds of integrations.'],
    ['#FFA94D', 'Everywhere', 'Web, desktop and mobile.'],
  ]
  feats.forEach(([e, t, d], i) => {
    const fx = 80 + i * 328
    const fy = 640
    fillRound(x, fx, fy, 300, 180, 16, card)
    x.strokeStyle = line
    x.stroke()
    fillRound(x, fx + 24, fy + 26, 40, 40, 12, e)
    x.fillStyle = 'rgba(255,255,255,.9)'
    x.beginPath()
    x.arc(fx + 44, fy + 46, 8, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = fg
    x.font = `700 19px ${FONT}`
    x.fillText(t, fx + 24, fy + 98)
    x.font = `400 15px ${FONT}`
    x.fillStyle = sub
    x.fillText(d, fx + 24, fy + 130)
  })
  return c
}
