/**
 * Design tokens for TypeScript (charts, inline SVG, tests). Mirrors tokens.css exactly;
 * tokens.test.ts fails if they drift. Prefer Tailwind utilities (bg-primary, text-fg-muted…) in components.
 */
export const color = {
  primary: '#1565f0',
  'primary-hover': '#1a63e8',
  'primary-soft': '#ebf3ff',
  'primary-soft-hover': '#dbeafe',
  'primary-strong': '#1254c7',
  'primary-border': '#93c5fd',
  accent: '#f97316',
  'accent-strong': '#c2410c',
  'accent-strong-hover': '#9a3412',
  'accent-soft': '#fff3e5',
  fg: '#111827',
  'fg-body': '#374151',
  'fg-secondary': '#4b5563',
  'fg-muted': '#6b7280',
  'fg-disabled': '#9ca3af',
  border: '#e5e7eb',
  'border-field': '#6b7280',
  surface: '#ffffff',
  'surface-page': '#f9fafb',
  'surface-muted': '#f3f4f6',
  'surface-inverse': '#1f2937',
  disabled: '#c4c4c4',
  danger: '#dc2626',
  'danger-strong': '#b91c1c',
  'warning-strong': '#b45309',
  'success-strong': '#15803d',
  'chart-blue': '#2563eb',
  'chart-green': '#059669',
  'chart-amber': '#d97706',
  'chart-violet': '#8b5cf6',
  'chart-neutral': '#9ca3af',
  'chart-red': '#dc2626',
  'chart-warning': '#f59e0b',
  'chart-track': '#e5e7eb',
} as const;

export const brand = {
  navy: { 50: '#eef4fb', 100: '#d6e4f4', 200: '#adc8e8', 300: '#7ea6d6', 400: '#4b7fbf', 500: '#2a62a3', 600: '#1b5491', 700: '#154880', 800: '#10375f', 900: '#0b2642' },
  orange: { 50: '#fef3e9', 100: '#fde3cb', 200: '#fbc795', 300: '#f8a65c', 400: '#f48120', 500: '#f05a28', 600: '#d4461a', 700: '#a93715', 800: '#7f2a12', 900: '#551d0d' },
} as const;

export const shadow = {
  popover: '0 12px 32px rgba(15, 23, 42, 0.12)',
  tooltip: '0 4px 12px rgba(0, 0, 0, 0.15)',
  raised: '0 4px 12px rgba(15, 23, 42, 0.08)',
  thumb: '0 1px 3px rgba(0, 0, 0, 0.2)',
  focus: '0 0 0 3px rgba(21, 101, 240, 0.12)',
  'focus-danger': '0 0 0 3px rgba(220, 38, 38, 0.12)',
} as const;

/** SaaS type scale (D-04). Sizes in px. Components currently use text-[13px] etc. directly. */
export const typeScale = [
  { token: 'hero', size: 36, weight: 700, use: 'Dashboard hero / welcome' },
  { token: 'page-title', size: 20, weight: 700, use: 'Page titles' },
  { token: 'card-title', size: 14, weight: 700, use: 'Card and section titles' },
  { token: 'body', size: 13, weight: 400, use: 'Body text and controls' },
  { token: 'label', size: 13, weight: 600, use: 'Form labels' },
  { token: 'caption', size: 12, weight: 400, use: 'Meta, helper text (minimum readable size)' },
  { token: 'micro', size: 11, weight: 700, use: 'Uppercase micro-labels and counts only' },
] as const;

export const spacing = [4, 8, 12, 16, 24, 32, 40, 48, 64, 80] as const;

/** Radius by component (px), from the SaaS rules. */
export const radius = { button: 8, input: 8, selectionCard: 10, card: 12, dashboardCard: 16, hero: 24, pill: 9999 } as const;

/** Text/background pairs that must meet WCAG 2.2 AA. Checked by tokens.test.ts. */
export const contrastPairs: ReadonlyArray<{ use: string; fg: string; bg: string; min: number }> = [
  { use: 'Body text', fg: color.fg, bg: color.surface, min: 4.5 },
  { use: 'Body text on page', fg: color['fg-body'], bg: color['surface-page'], min: 4.5 },
  { use: 'Muted text', fg: color['fg-muted'], bg: color.surface, min: 4.5 },
  { use: 'Secondary text on chip grey', fg: color['fg-secondary'], bg: color['surface-muted'], min: 4.5 },
  { use: 'Primary button', fg: color.surface, bg: color.primary, min: 4.5 },
  { use: 'Primary button hover', fg: color.surface, bg: color['primary-hover'], min: 4.5 },
  { use: 'Link / primary text', fg: color.primary, bg: color.surface, min: 4.5 },
  { use: 'Text on primary soft', fg: color['primary-strong'], bg: color['primary-soft'], min: 4.5 },
  { use: 'Accent button', fg: color.surface, bg: color['accent-strong'], min: 4.5 },
  { use: 'Accent button hover', fg: color.surface, bg: color['accent-strong-hover'], min: 4.5 },
  { use: 'Active nav label', fg: color['primary-strong'], bg: color['primary-soft'], min: 4.5 },
  { use: 'Orange accent label on soft', fg: color['accent-strong'], bg: color['accent-soft'], min: 4.5 },
  { use: 'Danger text', fg: color['danger-strong'], bg: color.surface, min: 4.5 },
  { use: 'Danger button', fg: color.surface, bg: color.danger, min: 4.5 },
  { use: 'Warning text', fg: color['warning-strong'], bg: color.surface, min: 4.5 },
  { use: 'Success text', fg: color['success-strong'], bg: color.surface, min: 4.5 },
  { use: 'Tooltip text', fg: color.surface, bg: color['surface-inverse'], min: 4.5 },
  { use: 'Field border (UI component)', fg: color['border-field'], bg: color.surface, min: 3 },
  { use: 'Focus ring (UI component)', fg: color.primary, bg: color.surface, min: 3 },
];

/** Pairs that are known to fail and must never be used for readable text. */
export const forbiddenPairs: ReadonlyArray<{ use: string; fg: string; bg: string }> = [
  { use: 'White on accent (orange-500)', fg: color.surface, bg: color.accent },
  { use: 'Accent as text on white', fg: color.accent, bg: color.surface },
  { use: 'Disabled grey as readable text', fg: color['fg-disabled'], bg: color.surface },
  { use: 'White on brand orange 400', fg: color.surface, bg: brand.orange[400] },
];

/** WCAG 2.x contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
