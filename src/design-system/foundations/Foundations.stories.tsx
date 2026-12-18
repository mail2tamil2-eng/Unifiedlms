import type { Meta, StoryObj } from '@storybook/react-vite';
import { brand, color, contrast, contrastPairs, radius, shadow, spacing, typeScale } from '../tokens/tokens.ts';

const meta: Meta = {
  title: 'Foundations/Tokens',
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj;

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="h-10 w-10 shrink-0 rounded-lg border border-border" style={{ background: value }} aria-hidden="true" />
      <span>
        <span className="block text-[13px] font-semibold text-fg">{name}</span>
        <code className="text-[12px] text-fg-muted">{value}</code>
      </span>
    </li>
  );
}

export const Colors: Story = {
  render: () => (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-[14px] font-bold text-fg">Semantic colours</h2>
        <p className="mb-4 text-[13px] text-fg-secondary">
          Use as Tailwind utilities, e.g. <code>bg-primary</code>, <code>text-fg-muted</code>, <code>border-border-field</code>.
        </p>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Object.entries(color).map(([k, v]) => (
            <Swatch key={k} name={k} value={v} />
          ))}
        </ul>
      </section>
      {(['navy', 'orange'] as const).map((scale) => (
        <section key={scale}>
          <h2 className="mb-3 text-[14px] font-bold text-fg">Brand {scale}</h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {Object.entries(brand[scale]).map(([k, v]) => (
              <Swatch key={k} name={`brand-${scale}-${k}`} value={v} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  ),
};

export const Contrast: Story = {
  render: () => (
    <table className="w-full max-w-3xl border-collapse text-left text-[13px]">
      <caption className="mb-3 text-left text-[14px] font-bold text-fg">Approved text pairs (WCAG 2.2 AA)</caption>
      <thead>
        <tr className="border-b border-border text-fg-secondary">
          <th scope="col" className="py-2 pr-4 font-semibold">Use</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Sample</th>
          <th scope="col" className="py-2 pr-4 font-semibold">Ratio</th>
          <th scope="col" className="py-2 font-semibold">Minimum</th>
        </tr>
      </thead>
      <tbody>
        {contrastPairs.map((p) => (
          <tr key={p.use} className="border-b border-border">
            <td className="py-2 pr-4 text-fg">{p.use}</td>
            <td className="py-2 pr-4">
              <span className="inline-block rounded px-2 py-1" style={{ color: p.fg, background: p.bg }}>
                Aa sample
              </span>
            </td>
            <td className="py-2 pr-4 tabular-nums text-fg">{contrast(p.fg, p.bg).toFixed(2)}:1</td>
            <td className="py-2 tabular-nums text-fg-secondary">{p.min}:1</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const Typography: Story = {
  render: () => (
    <ul className="space-y-5">
      {typeScale.map((t) => (
        <li key={t.token} className="border-b border-border pb-4">
          <span className="block text-fg" style={{ fontSize: t.size, fontWeight: t.weight, lineHeight: 1.3 }}>
            {t.use}
          </span>
          <code className="text-[12px] text-fg-muted">
            {t.token} · {t.size}px / {t.weight}
          </code>
        </li>
      ))}
    </ul>
  ),
};

export const SpacingRadiusShadow: Story = {
  name: 'Spacing, radius & shadow',
  render: () => (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-[14px] font-bold text-fg">Spacing (px)</h2>
        <ul className="space-y-2">
          {spacing.map((s) => (
            <li key={s} className="flex items-center gap-3">
              <code className="w-10 text-[12px] text-fg-muted">{s}</code>
              <span className="h-3 rounded bg-primary" style={{ width: s }} aria-hidden="true" />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-[14px] font-bold text-fg">Radius (px)</h2>
        <ul className="flex flex-wrap gap-4">
          {Object.entries(radius).map(([k, v]) => (
            <li key={k} className="flex flex-col items-center gap-2">
              <span className="h-16 w-16 border-2 border-primary bg-primary-soft" style={{ borderRadius: v }} aria-hidden="true" />
              <code className="text-[12px] text-fg-muted">
                {k} {v === 9999 ? 'pill' : v}
              </code>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-[14px] font-bold text-fg">Shadow</h2>
        <ul className="flex flex-wrap gap-6">
          {Object.entries(shadow).map(([k, v]) => (
            <li key={k} className="flex flex-col items-center gap-2">
              <span className="h-16 w-24 rounded-xl border border-border bg-surface" style={{ boxShadow: v }} aria-hidden="true" />
              <code className="text-[12px] text-fg-muted">shadow-{k}</code>
            </li>
          ))}
        </ul>
      </section>
    </div>
  ),
};
