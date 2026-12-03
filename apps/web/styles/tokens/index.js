import { brand } from '@carvo/shared/brand'

const toRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const rgba = (hex, alpha) => `rgba(${toRgb(hex).join(',')},${alpha})`

// Positive amount mixes toward black, negative toward white.
const shade = (hex, amount) => {
  const target = amount > 0 ? 0 : 255
  const weight = Math.abs(amount)
  const channels = toRgb(hex).map((c) => Math.round(c + (target - c) * weight))
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

// Status text colours. Each also gets a `-bg` tint (12 percent in light, 20 percent in dark).
const status = {
  light: { success: '#166534', warning: '#9A4A07', error: '#BA1A1A', info: brand.accent },
  dark: { success: '#34D399', warning: '#FBBF24', error: '#FF8A80', info: brand.accentDark },
}

const statusColors = (palette, tint) =>
  Object.fromEntries(
    Object.entries(palette).flatMap(([name, value]) => [
      [name, value],
      [`${name}-bg`, rgba(value, tint)],
    ]),
  )

const light = {
  // Neutral cool greys with white panels on them (owner's reference design, 30 November 2026).
  bg: '#F7F8FA',
  'bg-grouped': '#F2F4F7',
  surface: '#FFFFFF',
  // Menus, sheets, dialogs and toasts. In light they are white like a card; in dark, each step up is lighter.
  'surface-raised': '#FFFFFF',
  fill: '#F0F3F7',
  label: '#111827',
  'label-2': '#4B5563',
  'label-3': '#5F6878',
  // The grey of a control that is off or unchosen: a switch's track, the edge of an empty radio.
  'control-off': rgba('#5F6878', 0.75),
  separator: '#E6E9EF',
  primary: brand.primary,
  'on-primary': '#FFFFFF',
  // A frosted patch on a primary panel.
  'primary-glass': 'rgba(255,255,255,0.2)',
  tertiary: '#713B00',
  'tertiary-bg': '#FFDCC3',
  accent: brand.accent,
  'accent-pressed': shade(brand.accent, 0.28),
  'accent-subtle': rgba(brand.accent, 0.14),
  'on-accent': '#FFFFFF',
  verified: '#92400E',
  'verified-bg': '#FEF3C7',
  'mark-pin': brand.markPin,
  overlay: 'rgba(255,255,255,0.85)',
  scrim: 'rgba(20,27,43,0.4)',
  // The photo viewer: a dark room for looking at a picture, the same in light and dark.
  viewer: '#10141C',
  'on-viewer': '#F2F4FA',
  'viewer-glass': 'rgba(255,255,255,0.16)',
  hero: brand.navy,
  // The gradient's own middle: the button colour turns pale in the dark theme.
  'hero-mid': brand.primary,
  'hero-to': brand.accent,
  'on-hero': '#FFFFFF',
  'on-hero-2': 'rgba(255,255,255,0.9)',
  'hero-glass': 'rgba(255,255,255,0.12)',
  ...statusColors(status.light, 0.12),
}

const dark = {
  bg: '#10141C',
  'bg-grouped': '#151B25',
  surface: '#1B222F',
  'surface-raised': '#232C3B',
  fill: '#2C3647',
  label: '#F2F4FA',
  'label-2': '#C0C6D4',
  'label-3': '#A3AABC',
  'control-off': rgba('#A3AABC', 0.75),
  separator: '#323B4B',
  primary: shade(brand.accentDark, -0.35),
  'on-primary': '#10141C',
  'primary-glass': 'rgba(16,20,28,0.2)',
  tertiary: '#FFB77D',
  'tertiary-bg': rgba('#F59E0B', 0.18),
  accent: brand.accentDark,
  'accent-pressed': shade(brand.accentDark, -0.28),
  'accent-subtle': rgba(brand.accentDark, 0.16),
  'on-accent': '#10141C',
  verified: '#FFB77D',
  'verified-bg': rgba('#F59E0B', 0.16),
  'mark-pin': '#F59E0B',
  overlay: 'rgba(27,34,47,0.85)',
  scrim: 'rgba(0,0,0,0.6)',
  viewer: '#10141C',
  'on-viewer': '#F2F4FA',
  'viewer-glass': 'rgba(255,255,255,0.16)',
  hero: '#0A2350',
  'hero-mid': '#1B437F',
  'hero-to': '#2B5DAA',
  'on-hero': '#FFFFFF',
  'on-hero-2': 'rgba(255,255,255,0.9)',
  'hero-glass': 'rgba(255,255,255,0.1)',
  ...statusColors(status.dark, 0.2),
}

export const colors = { light, dark }

// Sizes are written as the pixels they measure at the standard 16 px text size, and sent out in rem, so that
// padding and control heights grow with the reader's text. Hairlines and shadows stay in pixels.
const rem = (px) => `${px / 16}rem`

// A 4 px scale: p-1 is 4 px, p-4 is 16 px, p-6 is 24 px. The design uses 4, 8, 12, 16, 24, 32, 48, 64
// (docs/design-system.md); the other steps fill the gaps for layout.
const STEPS = [
  0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48,
  52, 56, 60, 64, 72, 80, 96,
]
export const space = Object.fromEntries(STEPS.map((step) => [step, rem(step * 4)]))

export const radius = {
  control: rem(8),
  card: rem(12),
  panel: rem(16),
  sheet: rem(20),
  pill: '999px',
}

export const size = {
  // A finger does not shrink when someone chooses smaller text.
  touch: 'max(44px, 2.75rem)',
  control: rem(48),
  compact: rem(40),
  row: rem(32),
  tabbar: rem(64),
  rail: rem(88),
  header: rem(56),
  'header-wide': rem(72),
  // Space at the sides on a phone. It stops growing with the text, which needs the width more than the margin does.
  gutter: 'min(1rem, 5vw)',
  'gutter-wide': 'min(1.25rem, 6vw)',
}

// The widest a page's content grows.
export const maxWidth = { page: rem(1440) }

// Layout changes at 768, 1024, 1280 and 1440 px at the standard text size, and sooner for larger text.
export const screens = { md: '48em', lg: '64em', xl: '80em', wide: '90em' }

export const z = { header: 100, stickyBar: 200, sheet: 300, dialog: 400, toast: 500 }

export const motion = {
  // UI motion stays under 300 ms. The built-in easings are too weak, so each curve is a stronger one: a hard
  // ease-out for things that enter or respond, an ease-in-out for things that move across the screen, and the
  // iOS drawer curve for sheets and panels.
  // `reveal` is the one longer move, for an entrance seen once: a headline or a car's first photo.
  duration: { fast: '120ms', standard: '200ms', slow: '300ms', drawer: '320ms', reveal: '520ms' },
  easing: {
    fast: 'cubic-bezier(0.23, 1, 0.32, 1)',
    standard: 'cubic-bezier(0.23, 1, 0.32, 1)',
    slow: 'cubic-bezier(0.77, 0, 0.175, 1)',
    drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
    reveal: 'cubic-bezier(0.77, 0, 0.175, 1)',
  },
}

export const shadow = {
  light: {
    1: '0 1px 2px rgba(17,24,39,0.03)',
    2: '0 12px 32px rgba(17,24,39,0.10)',
  },
  dark: {
    1: '0 1px 3px rgba(0,0,0,0.4)',
    2: '0 12px 40px rgba(0,0,0,0.5)',
  },
}

// The one typeface, Hanken Grotesk, loaded by next/font in app/layout.js and exposed as --font-sans (the name
// Tailwind uses for the default family). The system sans stack is the fallback while it loads.
export const fontFamily = {
  sans: 'var(--font-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}

// One ramp of six sizes for the whole app: 12, 14, 16, 20, 28 and 40 px. A name says what the text is for; two names
// may share a size and differ in weight. [size px, line height px, weight, tracking em]; `-lg` is for desktop.
const scale = {
  display: [28, 36, 700, -0.025],
  'display-lg': [40, 48, 700, -0.03],
  'title-1': [20, 28, 700, -0.015],
  'title-1-lg': [28, 36, 700, -0.025],
  'title-2': [20, 28, 700, -0.015],
  headline: [16, 24, 700, -0.01],
  body: [14, 22, 400, 0],
  // Paragraphs a visitor sits and reads: section intros, descriptions, answers.
  reading: [14, 22, 400, 0],
  // Typed text on phones: under 16 px, iOS zooms the page when the field is focused.
  input: [16, 24, 400, 0],
  callout: [14, 20, 400, 0],
  footnote: [12, 16, 400, 0],
  caption: [12, 16, 500, 0.02],
  price: [20, 28, 700, -0.015],
  'staff-label': [14, 20, 400, 0],
  'staff-heading': [12, 16, 600, 0.04],
  // The operator console and admin name the same sizes by their job on a working screen.
  page: [20, 28, 700, -0.015],
  'page-lg': [28, 36, 700, -0.025],
  section: [16, 24, 700, -0.01],
  metric: [28, 36, 700, -0.025],
  cell: [14, 20, 400, 0],
  meta: [12, 16, 500, 0],
  micro: [12, 16, 700, 0.05],
}

export const type = Object.fromEntries(
  Object.entries(scale).map(([name, [px, line, weight, tracking]]) => [
    name,
    [rem(px), { lineHeight: rem(line), fontWeight: weight, letterSpacing: `${tracking}em` }],
  ]),
)
