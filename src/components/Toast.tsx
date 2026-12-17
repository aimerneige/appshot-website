/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { IconAlert, IconCheckCircle, IconInfo } from './Icons'

type Kind = 'success' | 'error' | 'info'
interface Toast {
  id: number
  kind: Kind
  msg: string
  leaving?: boolean
}

const Ctx = createContext<(msg: string, kind?: Kind) => void>(() => {})
let tid = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((ts) => ts.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    window.setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 260)
  }, [])

  const push = useCallback(
    (msg: string, kind: Kind = 'success') => {
      const id = ++tid
      setToasts((ts) => [...ts.slice(-2), { id, kind, msg }])
      window.setTimeout(() => dismiss(id), kind === 'error' ? 4200 : 2600)
    },
    [dismiss],
  )

  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}${t.leaving ? ' leaving' : ''}`} onClick={() => dismiss(t.id)}>
            {t.kind === 'success' ? <IconCheckCircle /> : t.kind === 'error' ? <IconAlert /> : <IconInfo />}
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
