import type { StyleId } from './render/types'

export type Appearance = 'auto' | 'light' | 'dark'
export type BgMode = 'none' | 'gradient' | 'solid' | 'blur'
export type Format = 'png' | 'jpeg' | 'webp'
export type ScaleMode = 'auto' | '1' | '1.5' | '2' | '3'
export type ExportScale = '0.5' | '1' | '2'

export interface Settings {
  style: StyleId
  appearance: Appearance
  url: string
  title: string
  accentId: string
  scaleMode: ScaleMode
  padding: number
  frame: number
  frameOpacity: number
  shadow: number
  bgMode: BgMode
  gradientId: string
  solidColor: string
  format: Format
  exportScale: ExportScale
}

export const DEFAULTS: Settings = {
  style: 'anduinos',
  appearance: 'auto',
  url: 'https://nimbus.app/dashboard',
  title: 'Nimbus — Ship ideas at the speed of thought',
  accentId: 'default',
  scaleMode: 'auto',
  padding: 72,
  frame: 12,
  frameOpacity: 0.35,
  shadow: 0.6,
  bgMode: 'gradient',
  gradientId: 'fluent',
  solidColor: '#E8EEF9',
  format: 'png',
  exportScale: '1',
}

/** Fixed accent for styles that have no accent palette. */
export const STYLE_ACCENT: Record<StyleId, string> = {
  anduinos: '#1A73E8',
  macos: '#0A84FF',
  windows: '#0067C0',
  gnome: '#3584E4',
  kde: '#3DAEE9',
}

const KEY = 'appshot.settings.v1'

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const out = { ...DEFAULTS }
      for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
        if (k in parsed && typeof parsed[k] === typeof DEFAULTS[k]) (out as Record<string, unknown>)[k] = parsed[k]
      }
      return out
    }
  } catch {
    /* ignore */
  }
  return { ...DEFAULTS }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* ignore */
  }
}
