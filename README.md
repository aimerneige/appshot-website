# AppShot

Wrap a webpage screenshot in a beautiful browser window — rounded corners, a soft drop
shadow, and a semi-transparent glass border — then download it or copy it to the clipboard.
Everything runs locally in the browser; images are never uploaded.

## Features

- **Window styles:** AnduinOS (featured), macOS, Windows 11, GNOME and KDE Plasma, each with a light and a dark variant
- **Backgrounds:** gradient presets, solid colors with a custom hex input, a blurred wash made from the screenshot, or transparent
- **Frame and shadow:** adjustable padding, glass-border width and opacity, and shadow strength
- **Export:** PNG, JPEG or WebP at 0.5×, 1× or 2×; copy to the clipboard as PNG
- **Input:** drag and drop anywhere, click to choose, or paste with Ctrl/⌘+V; Ctrl/⌘+S saves; Ctrl/⌘+C copies
- **Page theme:** light, dark or follow system; UI in 简体中文, English and 日本語
- **Custom controls:** every control is built for this page (dropdowns, sliders, segmented controls and toasts), so there are no native `<select>` elements and no `alert()` calls

## AnduinOS style notes

Checked against the AnduinOS sources:

- `src/mods/25-fluent-gtk-theme/install.sh` installs
  [vinceliuice/Fluent-gtk-theme](https://github.com/vinceliuice/Fluent-gtk-theme) (from an Aiursoft mirror)
  with `--tweaks noborder round --theme all`.
- `src/mods/35-dconf-patch/dconf.ini` sets `gtk-theme='Fluent-round-Dark'`, `color-scheme='prefer-dark'`,
  `icon-theme='Fluent-dark'` and `button-layout=':minimize,maximize,close'`.
- `src/mods/18-firefox-mod` ships Firefox as the browser.

The renderer uses the Fluent sass values: `$window-radius` 8px (round), `$corner-radius` 4px,
titlebar `#F7F7F7` / `#202020`, `$base` `#FFFFFF` / `#2B2B2B`, circular titlebuttons, and the
`theme()` accent palette (default `#1A73E8` / `#3281EA`, plus purple, pink, red, orange,
yellow, green, teal and grey). The `noborder` tweak means no window outline is drawn.

## Development

```bash
npm install
npm run dev      # dev server
npm run build    # static output in dist/
npm run preview  # serve dist/
```

`vite.config.ts` uses `base: './'`, so you can host `dist/` from any sub-path or static host.

## Adding a language

1. Copy `src/i18n/locales/en.ts` to `src/i18n/locales/<code>.ts` and translate it. Type it as
   `Messages` so TypeScript reports any missing keys.
2. Add an entry to `LOCALES` in `src/i18n/index.tsx`. The `match` prefixes are used to detect
   the language from the browser settings.

## Adding a window style

Create a `WindowStyle` in `src/render/styles/` (see `types.ts`). It draws its chrome in
logical pixels. Then register the style in `STYLES` in `src/render/compose.ts` and add its
name and description strings to the locale files.
