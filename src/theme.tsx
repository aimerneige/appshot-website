/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ThemePref = 'light' | 'dark' | 'system'
const KEY = 'appshot.theme'

interface ThemeCtx {
  pref: ThemePref
  resolved: 'light' | 'dark'
  setPref: (p: ThemePref) => void
}
const Ctx = createContext<ThemeCtx | null>(null)

const mq = () => window.matchMedia('(prefers-color-scheme: dark)')

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>(() => {
    try {
      const v = localStorage.getItem(KEY)
      if (v === 'light' || v === 'dark' || v === 'system') return v
    } catch {
      /* ignore */
    }
    return 'system'
  })
  const [sysDark, setSysDark] = useState(() => mq().matches)

  useEffect(() => {
    const m = mq()
    const fn = () => setSysDark(m.matches)
    m.addEventListener('change', fn)
    return () => m.removeEventListener('change', fn)
  }, [])

  const resolved = pref === 'system' ? (sysDark ? 'dark' : 'light') : pref

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('theme-switching')
    root.dataset.theme = resolved
    const id = window.setTimeout(() => root.classList.remove('theme-switching'), 350)
    return () => window.clearTimeout(id)
  }, [resolved])

  const value = useMemo(
    () => ({
      pref,
      resolved,
      setPref: (p: ThemePref) => {
        setPrefState(p)
        try {
          localStorage.setItem(KEY, p)
        } catch {
          /* ignore */
        }
      },
    }),
    [pref, resolved],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTheme() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useTheme outside provider')
  return c
}
