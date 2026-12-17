/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import en, { type MessageKey, type Messages } from './locales/en'
import zhCN from './locales/zh-CN'
import ja from './locales/ja'

/**
 * Locale registry. To add a language:
 *   1. create `locales/<code>.ts` exporting a `Messages` object (TypeScript
 *      will flag any missing key);
 *   2. add one entry below. `match` lists BCP-47 prefixes used for detection.
 */
export interface LocaleDef {
  code: string
  /** Name in its own language, shown in the language menu. */
  name: string
  match: string[]
  messages: Messages
}

export const LOCALES: LocaleDef[] = [
  { code: 'zh-CN', name: '简体中文', match: ['zh'], messages: zhCN },
  { code: 'en', name: 'English', match: ['en'], messages: en },
  { code: 'ja', name: '日本語', match: ['ja'], messages: ja },
]

const FALLBACK = 'en'
const STORAGE_KEY = 'appshot.locale'

function detect(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && LOCALES.some((l) => l.code === saved)) return saved
  } catch {
    /* ignore */
  }
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const p of prefs) {
    const lower = p.toLowerCase()
    const exact = LOCALES.find((l) => l.code.toLowerCase() === lower)
    if (exact) return exact.code
    const pre = LOCALES.find((l) => l.match.some((m) => lower === m || lower.startsWith(m + '-')))
    if (pre) return pre.code
  }
  return FALLBACK
}

export type TFunc = (key: MessageKey, params?: Record<string, string | number>) => string

interface I18nCtx {
  locale: string
  setLocale: (code: string) => void
  t: TFunc
}

const Ctx = createContext<I18nCtx | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState(detect)

  const setLocale = useCallback((code: string) => {
    setLocaleState(code)
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      /* ignore */
    }
  }, [])

  const t = useCallback<TFunc>(
    (key, params) => {
      const dict = LOCALES.find((l) => l.code === locale)?.messages ?? en
      let s = dict[key] ?? en[key] ?? key
      if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m))
      return s
    },
    [locale],
  )

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = `AppShot — ${t('app.tagline')}`
  }, [locale, t])

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useI18n must be used inside I18nProvider')
  return c
}
