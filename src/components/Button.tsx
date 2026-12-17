import { useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'

interface Ripple {
  id: number
  x: number
  y: number
  size: number
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  icon?: ReactNode
  /** Square icon-only button; `label` becomes the tooltip + aria-label. */
  iconOnly?: boolean
  label?: string
  tipSide?: 'top' | 'bottom'
}

let rid = 0

/** Button with a material-ish ripple plus a springy press animation. */
export function Button({ variant = 'secondary', icon, iconOnly, label, tipSide = 'bottom', className = '', children, onPointerDown, ...rest }: ButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const ref = useRef<HTMLButtonElement>(null)

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(e)
    const el = ref.current
    if (!el || rest.disabled) return
    const r = el.getBoundingClientRect()
    const size = Math.hypot(r.width, r.height) * 2
    const id = ++rid
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top, size }])
    window.setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 650)
  }

  return (
    <button
      ref={ref}
      type="button"
      className={`btn btn-${variant}${iconOnly ? ' btn-icon' : ''} ${className}`}
      onPointerDown={down}
      aria-label={iconOnly ? label : undefined}
      data-tip={iconOnly ? label : undefined}
      data-tip-side={iconOnly ? tipSide : undefined}
      {...rest}
    >
      <span className="btn-content">
        {icon}
        {children != null && <span className="btn-label">{children}</span>}
      </span>
      <span className="ripples" aria-hidden>
        {ripples.map((r) => (
          <span key={r.id} className="ripple" style={{ left: r.x - r.size / 2, top: r.y - r.size / 2, width: r.size, height: r.size }} />
        ))}
      </span>
    </button>
  )
}
