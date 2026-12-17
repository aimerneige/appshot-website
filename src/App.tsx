import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { useI18n, LOCALES } from './i18n'
import type { MessageKey } from './i18n/locales/en'
import { useTheme, type ThemePref } from './theme'
import { useToast } from './components/Toast'
import { Button } from './components/Button'
import { Segmented } from './components/Segmented'
import { Select } from './components/Select'
import { Slider } from './components/Slider'
import {
  IconCopy, IconDownload, IconGithub, IconImage, IconLanguage, IconLink, IconMonitor, IconMoon,
  IconReset, IconSparkle, IconSun, IconTab, IconTrash, IconUpload, Logo,
} from './components/Icons'
import { GRADIENTS, SOLIDS, autoScale, layout, render, resolveChrome, type Background, type RenderOptions } from './render/compose'
import { ADWAITA_ACCENTS, OSES, OS_MAP } from './render/os'
import { BROWSER_MAP, BROWSER_NAMES } from './render/browsers'
import { makeSample } from './render/sample'
import type { BrowserId, ChromeTheme, OsDef, OsId } from './render/types'
import {
  DEFAULTS, loadSettings, saveSettings,
  type Appearance, type BgMode, type ExportScale, type Format, type ScaleMode, type Settings,
} from './settings'
import { parseHex } from './render/draw'

const REPO = 'https://github.com/aimerneige/appshot-website'
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const MOD = isMac ? '⌘' : 'Ctrl'

type Img = HTMLImageElement | HTMLCanvasElement

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('load'))
    }
    img.src = url
  })
}

function stamp() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
}

export default function App() {
  const { t, locale, setLocale } = useI18n()
  const { pref, resolved, setPref } = useTheme()
  const toast = useToast()

  const [s, setS] = useState<Settings>(loadSettings)
  const set = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => setS((o) => ({ ...o, [k]: v })), [])
  useEffect(() => saveSettings(s), [s])

  const [img, setImg] = useState<Img | null>(null)
  const [isSample, setIsSample] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const osDef = OS_MAP[s.os]
  const browser = s.browsers[s.os]
  const chrome = resolveChrome(s.os, browser)
  const chromeTheme: ChromeTheme = s.appearance === 'auto' ? resolved : s.appearance
  const accent = accentFor(osDef, s.accentId, chromeTheme, browser)
  const setBrowser = (b: BrowserId) => setS((o) => ({ ...o, browsers: { ...o.browsers, [o.os]: b } }))

  const background: Background = useMemo(() => {
    switch (s.bgMode) {
      case 'none': return { type: 'none' }
      case 'solid': return { type: 'solid', color: s.solidColor }
      case 'blur': return { type: 'blur' }
      default: return { type: 'gradient', id: s.gradientId }
    }
  }, [s.bgMode, s.solidColor, s.gradientId])

  const opts: RenderOptions | null = useMemo(() => {
    if (!img) return null
    return {
      os: s.os,
      browser,
      theme: chromeTheme,
      url: s.url,
      title: s.title,
      accent,
      scale: s.scaleMode === 'auto' ? autoScale(img.width) : Number(s.scaleMode),
      padding: s.padding,
      frame: s.frame,
      frameOpacity: s.frameOpacity,
      shadow: s.shadow,
      background,
    }
  }, [img, s, browser, chromeTheme, accent, background])

  // ---- Sample image follows the page theme ----
  useEffect(() => {
    if (isSample) setImg(makeSample(chromeTheme === 'dark'))
  }, [isSample, chromeTheme])

  // ---- Preview rendering (throttled to animation frames) ----
  useEffect(() => {
    if (!img || !opts || !canvasRef.current) return
    const id = requestAnimationFrame(() => {
      const L = layout(img, opts)
      const scale = Math.min(1, 2200 / Math.max(L.W, L.H))
      render(canvasRef.current!, img, opts, scale)
    })
    return () => cancelAnimationFrame(id)
  }, [img, opts])

  const outSize = useMemo(() => {
    if (!img || !opts) return null
    const L = layout(img, opts)
    const k = Number(s.exportScale)
    return { w: Math.round(L.W * k), h: Math.round(L.H * k) }
  }, [img, opts, s.exportScale])

  // ---- Thumbnails for the style picker ----
  const thumbs = useMemo(() => {
    const src = makeSample(chromeTheme === 'dark', 480, 64)
    const out: Record<string, string> = {}
    for (const o of OSES) {
      const c = document.createElement('canvas')
      render(c, src, {
        os: o.id, browser: s.browsers[o.id], theme: chromeTheme, url: s.url || 'https://example.com', title: s.title, accent: accentFor(o, s.accentId, chromeTheme, s.browsers[o.id]),
        scale: 1, padding: 0, frame: 0, frameOpacity: 0, shadow: 0, background: { type: 'none' },
      }, 0.6)
      out[o.id] = c.toDataURL()
    }
    return out
  }, [chromeTheme, s.url, s.title, s.accentId, s.browsers])

  // ---- Input ----
  const acceptFile = useCallback(async (file: File | Blob | null | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast(t('toast.invalid'), 'error')
      return
    }
    try {
      const im = await loadImage(file)
      setImg((old) => {
        if (old instanceof HTMLImageElement && old.src.startsWith('blob:')) URL.revokeObjectURL(old.src)
        return im
      })
      setIsSample(false)
      toast(t('toast.loaded'))
    } catch {
      toast(t('toast.loadFailed'), 'error')
    }
  }, [t, toast])

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    acceptFile(e.target.files?.[0])
    e.target.value = ''
  }

  const openPicker = () => fileRef.current?.click()

  const useSample = () => {
    setIsSample(true)
    setImg(makeSample(chromeTheme === 'dark'))
  }

  const clearImage = () => {
    setImg((old) => {
      if (old instanceof HTMLImageElement && old.src.startsWith('blob:')) URL.revokeObjectURL(old.src)
      return null
    })
    setIsSample(false)
  }

  // paste
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const tgt = e.target as HTMLElement | null
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA')) {
        // allow normal text paste, unless an image is on the clipboard
        if (![...(e.clipboardData?.items ?? [])].some((i) => i.type.startsWith('image/'))) return
      }
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'))
      if (item) {
        e.preventDefault()
        acceptFile(item.getAsFile())
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [acceptFile])

  // drag & drop anywhere
  useEffect(() => {
    let depth = 0
    const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files')
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth++
      setDragging(true)
    }
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault()
    }
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragging(false)
    }
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setDragging(false)
      acceptFile(e.dataTransfer?.files?.[0])
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
    }
  }, [acceptFile])

  // ---- Output ----
  const renderBlob = useCallback(
    (type: string, scale: number): Promise<Blob> =>
      new Promise((resolve, reject) => {
        if (!img || !opts) return reject(new Error('no image'))
        const c = document.createElement('canvas')
        render(c, img, opts, scale)
        let out = c
        if (type === 'image/jpeg' && opts.background.type === 'none') {
          out = document.createElement('canvas')
          out.width = c.width
          out.height = c.height
          const x = out.getContext('2d')!
          x.fillStyle = '#ffffff'
          x.fillRect(0, 0, c.width, c.height)
          x.drawImage(c, 0, 0)
        }
        out.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), type, 0.95)
      }),
    [img, opts],
  )

  const download = useCallback(async () => {
    if (!img) return toast(t('toast.noImage'), 'info')
    setBusy(true)
    try {
      const mime = `image/${s.format}`
      const blob = await renderBlob(mime, Number(s.exportScale))
      const name = `appshot-${s.os}-${browser}-${stamp()}.${s.format === 'jpeg' ? 'jpg' : s.format}`
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      toast(t('toast.downloaded', { name }))
    } catch {
      toast(t('toast.loadFailed'), 'error')
    } finally {
      setBusy(false)
    }
  }, [img, renderBlob, s.format, s.exportScale, s.os, browser, t, toast])

  const copy = useCallback(async () => {
    if (!img) return toast(t('toast.noImage'), 'info')
    try {
      if (!('ClipboardItem' in window) || !navigator.clipboard?.write) throw new Error('unsupported')
      const blob = renderBlob('image/png', Number(s.exportScale))
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast(t('toast.copied'))
    } catch {
      toast(t('toast.copyFailed'), 'error')
    }
  }, [img, renderBlob, s.exportScale, t, toast])

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      const tgt = e.target as HTMLElement
      const typing = tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA'
      const k = e.key.toLowerCase()
      if (k === 's') {
        e.preventDefault()
        download()
      } else if (k === 'c' && !typing && !window.getSelection()?.toString() && img) {
        e.preventDefault()
        copy()
      } else if (k === 'o') {
        e.preventDefault()
        openPicker()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [download, copy, img])

  const reset = () => {
    setS({ ...DEFAULTS })
    toast(t('toast.reset'), 'info')
  }

  // ---- custom colour input ----
  const [hexDraft, setHexDraft] = useState(s.solidColor)
  useEffect(() => setHexDraft(s.solidColor), [s.solidColor])
  const commitHex = (v: string) => {
    const h = v.startsWith('#') ? v : '#' + v
    if (parseHex(h)) {
      set('solidColor', h.toUpperCase())
      set('bgMode', 'solid')
    } else setHexDraft(s.solidColor)
  }

  const themeOptions: { value: ThemePref; label: React.ReactNode; title: string }[] = [
    { value: 'light', label: <IconSun />, title: t('theme.light') },
    { value: 'system', label: <IconMonitor />, title: t('theme.system') },
    { value: 'dark', label: <IconMoon />, title: t('theme.dark') },
  ]

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="./" aria-label="AppShot">
          <Logo />
          <span className="brand-name">AppShot</span>
          <span className="brand-tag">{t('app.tagline')}</span>
        </a>
        <div className="top-actions">
          <Select
            compact
            align="right"
            ariaLabel={t('header.language')}
            icon={<IconLanguage />}
            value={locale}
            onChange={setLocale}
            options={LOCALES.map((l) => ({ value: l.code, label: l.name }))}
          />
          <Segmented size="sm" full={false} ariaLabel={t('header.theme')} value={pref} onChange={setPref} options={themeOptions} />
          <a className="btn btn-ghost btn-icon gh" href={REPO} target="_blank" rel="noreferrer" aria-label={t('header.github')} data-tip={t('header.github')} data-tip-side="bottom" data-tip-align="right">
            <span className="btn-content"><IconGithub /></span>
          </a>
        </div>
      </header>

      <main className="workspace">
        <section className={`stage${img ? ' has-img' : ''}`} aria-label={t('preview.empty')}>
          {img ? (
            <>
              <div className="stage-tools">
                <Button variant="secondary" icon={<IconUpload />} onClick={openPicker}>{t('upload.replace')}</Button>
                <Button variant="ghost" iconOnly label={t('upload.remove')} icon={<IconTrash />} onClick={clearImage} />
              </div>
              <div className="canvas-wrap checker">
                <canvas ref={canvasRef} className="preview-canvas" key="preview" />
              </div>
              <div className="stage-foot">
                <span className="kbd-hint">
                  {t('preview.shortcuts', { paste: `${MOD}+V`, save: `${MOD}+S`, copy: `${MOD}+C` })}
                </span>
              </div>
            </>
          ) : (
            <div
              className="dropzone"
              role="button"
              tabIndex={0}
              onClick={openPicker}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openPicker())}
            >
              <div className="dz-art" aria-hidden>
                <div className="dz-window">
                  <div className="dz-bar"><i /><i /><i /><span /></div>
                  <div className="dz-body"><IconImage width={34} height={34} /></div>
                </div>
              </div>
              <h1 className="dz-title">{t('upload.title')}</h1>
              <p className="dz-hint">{t('upload.hint', { key: `${MOD}+V` })}</p>
              <div className="dz-actions" onClick={(e) => e.stopPropagation()}>
                <Button variant="primary" icon={<IconUpload />} onClick={openPicker}>{t('upload.choose')}</Button>
                <Button variant="secondary" icon={<IconSparkle />} onClick={useSample}>{t('upload.sample')}</Button>
              </div>
              <p className="dz-formats">{t('upload.formats')}</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFileInput} />
        </section>

        <aside className="panel">
          <div className="panel-scroll">
            <section className="group">
              <h2 className="group-title">{t('section.os')}</h2>
              <div className="styles" role="radiogroup" aria-label={t('section.os')}>
                {OSES.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={s.os === o.id}
                    className={`style-card${s.os === o.id ? ' active' : ''}${o.id === 'anduinos' ? ' wide' : ''}`}
                    onClick={() => set('os', o.id as OsId)}
                  >
                    <span className="style-thumb">
                      <img src={thumbs[o.id]} alt="" draggable={false} />
                    </span>
                    <span className="style-meta">
                      <span className="style-name">{t(`os.${o.id}` as MessageKey)}</span>
                      <span className="style-desc">{t(`os.${o.id}.desc` as MessageKey)} · {BROWSER_NAMES[s.browsers[o.id]]}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="field">
                <span className="field-label">{t('section.browser')}</span>
                <Segmented<BrowserId>
                  ariaLabel={t('section.browser')}
                  value={browser}
                  onChange={setBrowser}
                  options={osDef.browsers.map((b) => ({ value: b, label: BROWSER_NAMES[b] }))}
                />
              </div>
              {s.os === 'anduinos' && chrome.br.adwaita && <p className="note" key="adw">{t('os.anduinos.adwaitaNote')}</p>}
              {s.os === 'anduinos' && !chrome.br.adwaita && <p className="note" key="flu">{t('os.anduinos.note')}</p>}
            </section>

            <section className="group">
              <h2 className="group-title">{t('section.window')}</h2>
              <div className="field">
                <span className="field-label">{t('window.appearance')}</span>
                <Segmented<Appearance>
                  ariaLabel={t('window.appearance')}
                  value={s.appearance}
                  onChange={(v) => set('appearance', v)}
                  options={[
                    { value: 'auto', label: t('window.appearance.auto') },
                    { value: 'light', label: t('theme.light') },
                    { value: 'dark', label: t('theme.dark') },
                  ]}
                />
              </div>
              <label className="field">
                <span className="field-label">{t('window.url')}</span>
                <span className="input-wrap">
                  <IconLink />
                  <input className="input" value={s.url} spellCheck={false} onChange={(e) => set('url', e.target.value)} placeholder="https://example.com" />
                </span>
              </label>
              {chrome.br.usesTitle && (
                <label className="field">
                  <span className="field-label">{t('window.title')}</span>
                  <span className="input-wrap">
                    <IconTab />
                    <input className="input" value={s.title} onChange={(e) => set('title', e.target.value)} placeholder={t('window.titlePlaceholder')} />
                  </span>
                </label>
              )}
              {osDef.accents && (
                <div className="field">
                  <span className="field-label">
                    {t('window.accent')}
                    <span className="field-sub">{t(`accent.${s.accentId}` as MessageKey)}</span>
                  </span>
                  <div className="swatches" role="radiogroup" aria-label={t('window.accent')}>
                    {osDef.accents.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={s.accentId === a.id}
                        aria-label={t(`accent.${a.id}` as MessageKey)}
                        data-tip={t(`accent.${a.id}` as MessageKey)}
                        className={`swatch round${s.accentId === a.id ? ' active' : ''}`}
                        style={{ '--sw': accentFor(osDef, a.id, chromeTheme, browser) } as React.CSSProperties}
                        onClick={() => set('accentId', a.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="field">
                <span className="field-label">{t('window.scale')}</span>
                <Segmented<ScaleMode>
                  ariaLabel={t('window.scale')}
                  value={s.scaleMode}
                  onChange={(v) => set('scaleMode', v)}
                  options={[
                    { value: 'auto', label: t('window.scaleAuto') },
                    { value: '1', label: '1×' },
                    { value: '1.5', label: '1.5×' },
                    { value: '2', label: '2×' },
                    { value: '3', label: '3×' },
                  ]}
                />
              </div>
            </section>

            <section className="group">
              <h2 className="group-title">{t('section.background')}</h2>
              <Segmented<BgMode>
                ariaLabel={t('section.background')}
                value={s.bgMode}
                onChange={(v) => set('bgMode', v)}
                options={[
                  { value: 'gradient', label: t('bg.gradient') },
                  { value: 'solid', label: t('bg.solid') },
                  { value: 'blur', label: t('bg.blur') },
                  { value: 'none', label: t('bg.none') },
                ]}
              />
              <div className="bg-detail" key={s.bgMode}>
                {s.bgMode === 'gradient' && (
                  <div className="swatches grid5" role="radiogroup" aria-label={t('bg.gradient')}>
                    {GRADIENTS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        role="radio"
                        aria-checked={s.gradientId === g.id}
                        aria-label={g.id}
                        className={`swatch tile${s.gradientId === g.id ? ' active' : ''}`}
                        style={{ background: `linear-gradient(${g.angle}deg, ${g.stops.join(', ')})` }}
                        onClick={() => set('gradientId', g.id)}
                      />
                    ))}
                  </div>
                )}
                {s.bgMode === 'solid' && (
                  <>
                    <div className="swatches grid8" role="radiogroup" aria-label={t('bg.solid')}>
                      {SOLIDS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-checked={s.solidColor.toUpperCase() === c}
                          aria-label={c}
                          data-tip={c}
                          className={`swatch tile${s.solidColor.toUpperCase() === c ? ' active' : ''}`}
                          style={{ background: c }}
                          onClick={() => set('solidColor', c)}
                        />
                      ))}
                    </div>
                    <label className="field inline">
                      <span className="field-label">{t('bg.custom')}</span>
                      <span className="input-wrap hex">
                        <span className="hex-dot" style={{ background: parseHex(hexDraft) ? (hexDraft.startsWith('#') ? hexDraft : '#' + hexDraft) : s.solidColor }} />
                        <input
                          className="input mono"
                          value={hexDraft}
                          maxLength={7}
                          spellCheck={false}
                          onChange={(e) => {
                            setHexDraft(e.target.value)
                            const v = e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value
                            if (/^#[0-9a-f]{6}$/i.test(v)) set('solidColor', v.toUpperCase())
                          }}
                          onBlur={(e) => commitHex(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && commitHex((e.target as HTMLInputElement).value)}
                        />
                      </span>
                    </label>
                  </>
                )}
                {s.bgMode === 'blur' && <p className="hint">{t('bg.blurHint')}</p>}
                {s.bgMode === 'none' && <p className="hint">{t('bg.noneHint')}</p>}
              </div>
            </section>

            <section className="group">
              <h2 className="group-title">{t('section.frame')}</h2>
              <Slider label={t('frame.padding')} value={s.padding} min={0} max={200} step={4} onChange={(v) => set('padding', v)} format={(v) => `${v}`} />
              <Slider label={t('frame.border')} value={s.frame} min={0} max={40} step={1} onChange={(v) => set('frame', v)} format={(v) => `${v}`} />
              <Slider label={t('frame.opacity')} value={Math.round(s.frameOpacity * 100)} min={0} max={100} step={1} onChange={(v) => set('frameOpacity', v / 100)} format={(v) => `${v}%`} />
              <Slider label={t('frame.shadow')} value={Math.round(s.shadow * 100)} min={0} max={100} step={1} onChange={(v) => set('shadow', v / 100)} format={(v) => `${v}%`} />
            </section>

            <div className="reset-row">
              <Button variant="ghost" icon={<IconReset />} onClick={reset}>{t('export.reset')}</Button>
            </div>
          </div>

          <section className="export">
            <div className="export-row">
              <div className="field grow">
                <span className="field-label">{t('export.format')}</span>
                <Select<Format>
                  ariaLabel={t('export.format')}
                  value={s.format}
                  onChange={(v) => set('format', v)}
                  options={[
                    { value: 'png', label: 'PNG', hint: t('export.png.hint') },
                    { value: 'jpeg', label: 'JPEG', hint: t('export.jpeg.hint') },
                    { value: 'webp', label: 'WebP', hint: t('export.webp.hint') },
                  ]}
                />
              </div>
              <div className="field grow">
                <span className="field-label">{t('export.scale')}</span>
                <Segmented<ExportScale>
                  ariaLabel={t('export.scale')}
                  value={s.exportScale}
                  onChange={(v) => set('exportScale', v)}
                  options={[
                    { value: '0.5', label: '0.5×' },
                    { value: '1', label: '1×' },
                    { value: '2', label: '2×' },
                  ]}
                />
              </div>
            </div>
            <div className="export-size">{outSize ? t('export.size', { w: outSize.w, h: outSize.h }) : '\u00a0'}</div>
            <div className="export-actions">
              <Button variant="secondary" icon={<IconCopy />} onClick={copy} disabled={!img}>{t('export.copy')}</Button>
              <Button variant="primary" icon={<IconDownload />} onClick={download} disabled={!img || busy} className="grow">{t('export.download')}</Button>
            </div>
          </section>
        </aside>
      </main>

      <footer className="footer">{t('footer.privacy')}</footer>

      <div className={`drop-overlay${dragging ? ' show' : ''}`} aria-hidden={!dragging}>
        <div className="drop-card">
          <IconUpload width={40} height={40} />
          <span>{t('upload.drop')}</span>
        </div>
      </div>
    </div>
  )
}

function accentFor(os: OsDef, id: string, theme: ChromeTheme, browser: BrowserId) {
  const a = os.accents?.find((x) => x.id === id) ?? os.defaultAccent
  // libadwaita ignores the GTK theme's colours but follows the GNOME accent setting
  if (os.accents && BROWSER_MAP[browser].adwaita) return ADWAITA_ACCENTS[a.id] ?? a[theme]
  return a[theme]
}
