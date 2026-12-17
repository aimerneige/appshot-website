import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

interface Props {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
}

/** Custom slider: pointer-captured drag, keyboard support, value bubble. */
export function Slider({ label, value, min, max, step = 1, onChange, format = (v) => String(v) }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState(false)
  const pct = ((value - min) / (max - min)) * 100

  const clamp = (v: number) => {
    const s = Math.round((v - min) / step) * step + min
    return Math.min(max, Math.max(min, Number(s.toFixed(4))))
  }
  const fromPointer = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect()
    const ratio = (e.clientX - r.left) / r.width
    onChange(clamp(min + ratio * (max - min)))
  }

  const onKey = (e: KeyboardEvent) => {
    const big = (max - min) / 10
    let v = value
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v += step
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v -= step
    else if (e.key === 'PageUp') v += big
    else if (e.key === 'PageDown') v -= big
    else if (e.key === 'Home') v = min
    else if (e.key === 'End') v = max
    else return
    e.preventDefault()
    onChange(clamp(v))
  }

  return (
    <div className={`slider${drag ? ' dragging' : ''}`}>
      <div className="slider-head">
        <span className="field-label">{label}</span>
        <span className="slider-val">{format(value)}</span>
      </div>
      <div
        ref={track}
        className="slider-track"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag(true)
          fromPointer(e)
        }}
        onPointerMove={(e) => drag && fromPointer(e)}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
      >
        <div className="slider-rail" />
        <div className="slider-fill" style={{ width: `${pct}%` }} />
        <div className="slider-thumb" style={{ left: `${pct}%` }}>
          <span className="slider-bubble">{format(value)}</span>
        </div>
      </div>
    </div>
  )
}
