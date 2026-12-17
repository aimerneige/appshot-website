import type { BrowserId, OsId } from './render/types'
import { OS_MAP } from './render/os'

export type Appearance = 'auto' | 'light' | 'dark'
export type BgMode = 'none' | 'gradient' | 'solid' | 'blur'
export type Format = 'png' | 'jpeg' | 'webp'
export type ScaleMode = 'auto' | '1' | '1.5' | '2' | '3'
export type ExportScale = '0.5' | '1' | '2'

export interface Settings {
  os: OsId
  /** last browser chosen for each OS */
  browsers: Record<OsId, BrowserId>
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
  os: 'anduinos',
  browsers: { anduinos: 'firefox', macos: 'safari', windows: 'edge', chromeos: 'chrome', gnome: 'gnome-web', kde: 'firefox' },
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

const KEY = 'appshot.settings.v2'

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const out = { ...DEFAULTS }
      for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
        if (k in parsed && typeof parsed[k] === typeof DEFAULTS[k]) (out as Record<string, unknown>)[k] = parsed[k]
      }
      if (!OS_MAP[out.os]) out.os = DEFAULTS.os
      const bs = { ...DEFAULTS.browsers }
      for (const id of Object.keys(bs) as OsId[]) {
        const v = out.browsers?.[id]
        if (v && OS_MAP[id].browsers.includes(v)) bs[id] = v
      }
      out.browsers = bs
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
