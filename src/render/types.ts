import type { Ctx } from './draw'

export type OsId = 'anduinos' | 'macos' | 'windows' | 'chromeos' | 'gnome' | 'kde'
export type BrowserId = 'firefox' | 'chrome' | 'edge' | 'safari' | 'gnome-web'
export type ChromeTheme = 'light' | 'dark'

/** Colours an OS theme gives to browser chrome. */
export interface Palette {
  /** tab strip / title area background */
  frame: string
  /** toolbar + selected tab background */
  bar: string
  /** address field background */
  field: string
  fieldBorder: string | null
  text: string
  sub: string
  dim: string
  line: string
  tabShadow: string
  /** subtle round button background (libadwaita) */
  btn: string
}

export interface Accent {
  id: string
  light: string
  dark: string
}

export interface WindowControls {
  side: 'left' | 'right'
  /** horizontal space reserved for the buttons in logical px */
  width: number
  /** draw buttons; x0 is the left edge of the reserved area, cy the row centre */
  draw: (ctx: Ctx, x0: number, cy: number, pal: Palette, theme: ChromeTheme) => void
}

export interface OsDef {
  id: OsId
  font: string
  radius: number
  bottomRadius?: number
  outline: (theme: ChromeTheme) => string | null
  palette: Record<ChromeTheme, Palette>
  /** client-side decorations (buttons inside the browser) or a separate title bar */
  decoration: 'csd' | 'ssd'
  /** height of the server-side title bar */
  titlebarHeight?: number
  drawTitlebar?: (ctx: Ctx, w: number, env: ChromeEnv) => void
  controls: WindowControls
  /** draws an accent focus ring around the address bar */
  focusRing?: boolean
  accents?: Accent[]
  defaultAccent: Accent
  browsers: BrowserId[]
}

export interface ChromeEnv {
  os: OsDef
  pal: Palette
  theme: ChromeTheme
  url: string
  title: string
  accent: string
  font: string
  browser: BrowserId
  /** window controls to place in the first row, or null when the OS draws a title bar */
  controls: WindowControls | null
}

export interface BrowserDef {
  id: BrowserId
  /** height of the browser's own chrome (excluding any SSD title bar) */
  height: number
  usesTitle: boolean
  /** libadwaita apps ignore GTK themes and always draw Adwaita CSD */
  adwaita?: boolean
  draw: (ctx: Ctx, w: number, env: ChromeEnv) => void
}
