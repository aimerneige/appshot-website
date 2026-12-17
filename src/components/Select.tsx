import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { IconCheck, IconChevron } from './Icons'

export interface SelectOption<T extends string> {
  value: T
  label: ReactNode
  hint?: ReactNode
}

interface Props<T extends string> {
  value: T
  options: SelectOption<T>[]
  onChange: (v: T) => void
  ariaLabel: string
  icon?: ReactNode
  align?: 'left' | 'right'
  compact?: boolean
  className?: string
}

/** Fully custom listbox dropdown (no native <select>). */
export function Select<T extends string>({ value, options, onChange, ariaLabel, icon, align = 'left', compact, className = '' }: Props<T>) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const current = options.find((o) => o.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onDoc = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDoc)
    return () => document.removeEventListener('pointerdown', onDoc)
  }, [open])

  useEffect(() => {
    if (open) {
      setActive(Math.max(0, options.findIndex((o) => o.value === value)))
      requestAnimationFrame(() => list.current?.focus())
    }
  }, [open, options, value])

  const choose = (i: number) => {
    onChange(options[i].value)
    setOpen(false)
    trigger.current?.focus()
  }

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') setActive((a) => (a + 1) % options.length)
    else if (e.key === 'ArrowUp') setActive((a) => (a - 1 + options.length) % options.length)
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(options.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') choose(active)
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      if (e.key === 'Escape') trigger.current?.focus()
      return
    } else return
    e.preventDefault()
  }

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
    }
  }

  return (
    <div ref={root} className={`select${open ? ' open' : ''}${compact ? ' compact' : ''} ${className}`}>
      <button
        ref={trigger}
        type="button"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
      >
        {icon}
        <span className="select-value">{current?.label}</span>
        <IconChevron className="select-chev" />
      </button>
      <ul
        ref={list}
        id={id}
        role="listbox"
        tabIndex={-1}
        aria-label={ariaLabel}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className={`select-pop pop-${align}`}
        onKeyDown={onListKey}
        aria-hidden={!open}
      >
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={o.value === value}
            className={`select-opt${i === active ? ' active' : ''}`}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(i)}
          >
            <span className="opt-main">
              <span>{o.label}</span>
              {o.hint && <span className="opt-hint">{o.hint}</span>}
            </span>
            {o.value === value && <IconCheck className="opt-check" />}
          </li>
        ))}
      </ul>
    </div>
  )
}
