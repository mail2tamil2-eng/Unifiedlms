import { color } from '../tokens/tokens.ts';

/**
 * Compatibility palette with the same keys as the original `saas/tokens.ts`, so code migrated
 * from the source modules keeps compiling. Values come from the design tokens.
 * New code should use Tailwind token utilities (bg-primary, text-fg-muted…) or `color` directly.
 */
export const SAAS = {
  primary: color.primary,
  primaryHover: color['primary-hover'],
  primarySoft: color['primary-soft'],
  primaryOnSoft: color['primary-strong'],
  primaryBorder: color['primary-border'],
  accent: color.accent,
  accentStrong: color['accent-strong'],
  brandNavy: '#134780', // legacy value from the source library; the logo navy token is brand.navy[700] (#154880)
  brandOrange: '#f48120',
  text: color.fg,
  textBody: color['fg-body'],
  textMuted: color['fg-muted'],
  border: color.border,
  borderField: color['border-field'],
  surface: color.surface,
  page: color['surface-page'],
  chip: color['surface-muted'],
  disabled: color.disabled,
  danger: color.danger,
} as const;
