import type { Ctx } from './draw'

export type StyleId = 'anduinos' | 'macos' | 'windows' | 'gnome' | 'kde'
export type ChromeTheme = 'light' | 'dark'

export interface ChromeParams {
  theme: ChromeTheme
  url: string
  title: string
  accent: string
}

export interface WindowStyle {
  id: StyleId
  /** Window corner radius in logical px. */
  radius: number
  /** Bottom corner radius (defaults to radius). */
  bottomRadius?: number
  /** Height of the browser chrome in logical px. */
  chromeHeight: number
  /** 1px outline drawn around the window, or null. */
  outline: (theme: ChromeTheme) => string | null
  /** Draws the chrome into (0,0)-(w,chromeHeight) in logical px. */
  draw: (ctx: Ctx, w: number, p: ChromeParams) => void
  /** Whether the style shows a tab (uses the title). */
  usesTitle: boolean
  /** Accent palette, if the style supports one. */
  accents?: { id: string; light: string; dark: string }[]
}
