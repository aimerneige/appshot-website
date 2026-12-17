import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export interface SegOption<T extends string> {
  value: T
  label: ReactNode
  title?: string
}

interface Props<T extends string> {
  value: T
  options: SegOption<T>[]
  onChange: (v: T) => void
  ariaLabel: string
  size?: 'sm' | 'md'
  full?: boolean
}

/** Radio-group style segmented control with a sliding indicator. */
export function Segmented<T extends string>({ value, options, onChange, ariaLabel, size = 'md', full = true }: Props<T>) {
  const wrap = useRef<HTMLDivElement>(null)
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const update = () => {
      const active = el.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      if (active) setInd({ x: active.offsetLeft, w: active.offsetWidth })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [value, options])

  const onKey = (e: KeyboardEvent) => {
    const i = options.findIndex((o) => o.value === value)
    let n = i
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % options.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + options.length) % options.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = options.length - 1
    else return
    e.preventDefault()
    onChange(options[n].value)
    const btns = wrap.current?.querySelectorAll<HTMLButtonElement>('button')
    btns?.[n]?.focus()
  }

  return (
    <div ref={wrap} className={`seg seg-${size}${full ? ' seg-full' : ''}`} role="radiogroup" aria-label={ariaLabel} onKeyDown={onKey}>
      {ind && <span className="seg-ind" style={{ transform: `translateX(${ind.x}px)`, width: ind.w }} />}
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className="seg-btn"
          onClick={() => onChange(o.value)}
          aria-label={o.title}
          data-tip={o.title}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
