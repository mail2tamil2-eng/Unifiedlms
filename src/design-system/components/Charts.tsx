import { useState, type ReactNode } from 'react';
import { cn } from '../utils/cn';

/**
 * Hand-built charts for dashboards (D-25: no chart dependency). Colours come from the chart tokens
 * (D-26). Each chart is one `role="img"` with a text summary for screen readers; the marks are
 * decorative, and pointer hover adds a tooltip with the exact value. Visible legends and labels
 * carry the values too, so nothing depends on colour or hover alone.
 */

export interface ChartDatum {
  label: string;
  value: number;
  /** CSS colour, normally a chart token: `var(--color-chart-green)`. */
  color: string;
}

export const chartColor = {
  blue: 'var(--color-chart-blue)',
  green: 'var(--color-chart-green)',
  amber: 'var(--color-chart-amber)',
  violet: 'var(--color-chart-violet)',
  neutral: 'var(--color-chart-neutral)',
  red: 'var(--color-chart-red)',
  warning: 'var(--color-chart-warning)',
  track: 'var(--color-chart-track)',
} as const;

const fmt = (n: number) => n.toLocaleString('en-US');

/** "Completed 312, In progress 187, Yet to start 94". */
export function describeData(data: readonly { label: string; value: number }[], unit = '') {
  return data.map((d) => `${d.label} ${fmt(d.value)}${unit}`).join(', ');
}

/* ── Tooltip ────────────────────────────────────────────────────────────── */

interface Tip {
  x: number;
  y: number;
  content: ReactNode;
}

/** Hover tooltip shared by the charts. Position is in % of the chart box. */
function useTip() {
  const [tip, setTip] = useState<Tip | null>(null);
  const node = tip && (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-md bg-surface-inverse px-2.5 py-1.5 text-xs text-white shadow-tooltip"
      style={{ left: `${tip.x}%`, top: `${tip.y}%` }}
    >
      {tip.content}
    </div>
  );
  return { show: setTip, hide: () => setTip(null), node };
}

function TipRow({ color, label, value }: { color: string; label: string; value: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-0.5 w-3 rounded-full" style={{ background: color }} />
      <span className="font-semibold">{value}</span>
      <span className="text-white/80">{label}</span>
    </span>
  );
}

/* ── Donut ──────────────────────────────────────────────────────────────── */

export interface DonutChartProps {
  data: readonly ChartDatum[];
  /** Accessible name, e.g. "Course completion". The summary of the data is added automatically. */
  label: string;
  size?: number;
  thickness?: number;
  /** Centre content, e.g. the total. */
  center?: ReactNode;
  className?: string;
}

/** Donut with 2 px gaps between segments ("Course Completion", "Activity Distribution"). */
export function DonutChart({ data, label, size = 160, thickness = 22, center, className }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const gap = data.filter((d) => d.value > 0).length > 1 ? 2 : 0;
  const tip = useTip();
  let offset = 0;
  return (
    <div role="img" aria-label={`${label}: ${describeData(data)}`} className={cn('relative shrink-0', className)} style={{ width: size, height: size }}>
      <svg aria-hidden width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {total === 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={chartColor.track} strokeWidth={thickness} />}
        {data.map((d) => {
          const len = total ? (d.value / total) * c : 0;
          const seg = (
            <circle
              key={d.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(len - gap, 0)} ${c}`}
              strokeDashoffset={-offset}
              onPointerEnter={() => {
                const mid = ((offset + len / 2) / c) * 2 * Math.PI - Math.PI / 2;
                tip.show({
                  x: 50 + (Math.cos(mid) * r * 100) / size,
                  y: 50 + (Math.sin(mid) * r * 100) / size,
                  content: <TipRow color={d.color} label={d.label} value={`${fmt(d.value)} (${Math.round((d.value / total) * 100)}%)`} />,
                });
              }}
              onPointerLeave={tip.hide}
            />
          );
          offset += len;
          return seg;
        })}
      </svg>
      {center && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
      {tip.node}
    </div>
  );
}

/* ── Ring progress ──────────────────────────────────────────────────────── */

export interface RingProgressProps {
  /** 0–100. */
  value: number;
  label: string;
  size?: number;
  thickness?: number;
  color?: string;
  /** Second segment drawn after the main value (e.g. "In progress" after "Achieved"). */
  secondary?: number;
  secondaryColor?: string;
  center?: ReactNode;
  className?: string;
}

/** Single-value ring ("95%", "58% achieved"). */
export function RingProgress({ value, label, size = 96, thickness = 10, color = chartColor.green, secondary = 0, secondaryColor = chartColor.blue, center, className }: RingProgressProps) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const main = (Math.min(Math.max(value, 0), 100) / 100) * c;
  const second = (Math.min(Math.max(secondary, 0), 100 - value) / 100) * c;
  return (
    <div role="img" aria-label={label} className={cn('relative shrink-0', className)} style={{ width: size, height: size }}>
      <svg aria-hidden width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={chartColor.track} strokeWidth={thickness} />
        {second > 0 && (
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={secondaryColor} strokeWidth={thickness} strokeDasharray={`${second} ${c}`} strokeDashoffset={-main} />
        )}
        {main > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={thickness} strokeDasharray={`${main} ${c}`} />}
      </svg>
      {center && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  );
}

/* ── Axis helpers ───────────────────────────────────────────────────────── */

function YAxis({ ticks, max }: { ticks: readonly number[]; max: number }) {
  return (
    <>
      {ticks.map((t) => (
        <div key={t} aria-hidden className="absolute inset-x-0 flex items-center" style={{ bottom: `${(t / max) * 100}%` }}>
          <span className="w-8 shrink-0 -translate-y-px pr-2 text-right text-xs leading-none text-fg-muted">{fmt(t)}</span>
          <span className={cn('h-px flex-1', t === 0 ? 'bg-border' : 'border-t border-dashed border-border')} />
        </div>
      ))}
    </>
  );
}

/* ── Bar chart ──────────────────────────────────────────────────────────── */

export interface BarSeries {
  label: string;
  color: string;
}

export interface BarChartProps {
  /** Each category has one value per series (stacked bottom-up), or one value with its own `color`. */
  data: readonly { label: string; values: readonly number[]; color?: string }[];
  /** Series names for stacked bars. Omit for one value per category. */
  series?: readonly BarSeries[];
  label: string;
  /** Y axis ticks, lowest first; the last one is the top of the plot. */
  ticks: readonly number[];
  height?: number;
  /** Bar width in px. */
  barWidth?: number;
  /** Rotated Y axis title ("Courses Status"). */
  yTitle?: string;
  className?: string;
}

/** Vertical bars, single or stacked, with a dashed grid ("Enrollment Completions", "Team Report"). */
export function BarChart({ data, series, label, ticks, height = 200, barWidth = 36, yTitle, className }: BarChartProps) {
  const max = ticks[ticks.length - 1] ?? 1;
  const tip = useTip();
  const summary = series
    ? data.map((d) => `${d.label}: ${d.values.map((v, i) => `${series[i]?.label} ${fmt(v)}`).join(', ')}`).join('; ')
    : describeData(data.map((d) => ({ label: d.label, value: d.values[0] ?? 0 })));
  return (
    <div role="img" aria-label={`${label}. ${summary}`} className={cn('flex gap-1', className)}>
      {yTitle && (
        <span aria-hidden className="flex w-4 items-center justify-center text-xs text-fg-muted [writing-mode:vertical-rl] rotate-180" style={{ height }}>
          {yTitle}
        </span>
      )}
      <div className="flex-1">
        <div className="relative" style={{ height }}>
          <YAxis ticks={ticks} max={max} />
          <div aria-hidden className="absolute inset-y-0 left-8 right-0 flex items-end justify-around">
            {data.map((d, ci) => (
              <div key={d.label} className="flex h-full flex-col-reverse items-center" style={{ width: barWidth }}>
                {d.values.map((v, si) => {
                  const color = d.color ?? series?.[si]?.color ?? chartColor.blue;
                  const top = si === d.values.length - 1;
                  const name = series?.[si]?.label ?? d.label;
                  return (
                    <div
                      key={si}
                      className={cn('w-full shrink-0', top && 'rounded-t', si > 0 && 'border-b-2 border-white')}
                      style={{ height: `${(v / max) * 100}%`, background: color }}
                      onPointerEnter={() => {
                        const below = d.values.slice(0, si + 1).reduce((s, x) => s + x, 0);
                        tip.show({ x: ((ci + 0.5) / data.length) * 100, y: 100 - (below / max) * 100, content: <TipRow color={color} label={series ? `${name} · ${d.label}` : name} value={fmt(v)} /> });
                      }}
                      onPointerLeave={tip.hide}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          {tip.node}
        </div>
        <div aria-hidden className="ml-8 mt-2 flex justify-around">
          {data.map((d) => (
            <span key={d.label} className="flex-1 text-center text-xs text-fg-secondary">
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Line chart ─────────────────────────────────────────────────────────── */

export interface LineSeries {
  label: string;
  color: string;
  values: readonly number[];
}

export interface LineChartProps {
  series: readonly LineSeries[];
  /** X axis labels, one per value. */
  xLabels: readonly string[];
  ticks: readonly number[];
  label: string;
  height?: number;
  className?: string;
}

/** Catmull-Rom curve through the points, as cubic Béziers (smooth, passes every point). */
function smoothPath(points: readonly [number, number][]) {
  if (points.length === 0) return '';
  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Smooth multi-series line chart with a hover crosshair ("Platform Activity"). */
export function LineChart({ series, xLabels, ticks, label, height = 180, className }: LineChartProps) {
  const max = ticks[ticks.length - 1] ?? 1;
  const n = xLabels.length;
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - (v / max) * 100;
  const [hover, setHover] = useState<number | null>(null);
  const summary = series.map((s) => `${s.label}: ${s.values.map((v, i) => `${xLabels[i]} ${fmt(v)}`).join(', ')}`).join('; ');
  return (
    <div role="img" aria-label={`${label}. ${summary}`} className={className}>
      <div className="relative" style={{ height }}>
        <YAxis ticks={ticks} max={max} />
        <div aria-hidden className="absolute inset-y-0 left-10 right-2">
          <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            {series.map((s) => (
              <path
                key={s.label}
                d={smoothPath(s.values.map((v, i) => [x(i), y(v)]))}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {hover !== null && <div className="absolute inset-y-0 w-px bg-fg-muted/50" style={{ left: `${x(hover)}%` }} />}
          {series.map((s) =>
            s.values.map((v, i) => (
              <span
                key={`${s.label}-${i}`}
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
                style={{ left: `${x(i)}%`, top: `${y(v)}%`, background: s.color }}
              />
            )),
          )}
          <div className="absolute inset-0 flex">
            {xLabels.map((l, i) => (
              <div key={l} className="h-full flex-1" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} />
            ))}
          </div>
          {hover !== null && (
            <div
              className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-surface-inverse px-2.5 py-1.5 text-xs text-white shadow-tooltip"
              style={{ left: `${x(hover)}%` }}
            >
              <span className="mb-0.5 block text-white/80">{xLabels[hover]}</span>
              {series.map((s) => (
                <TipRow key={s.label} color={s.color} label={s.label} value={fmt(s.values[hover] ?? 0)} />
              ))}
            </div>
          )}
        </div>
      </div>
      <div aria-hidden className="relative ml-10 mr-2 mt-2 h-4">
        {xLabels.map((l, i) => (
          <span key={l} className="absolute -translate-x-1/2 text-xs text-fg-muted" style={{ left: `${x(i)}%` }}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Segment bar ────────────────────────────────────────────────────────── */

/** Horizontal stacked bar with 2 px gaps ("Learning Hours" split by delivery type). */
export function SegmentBar({ data, label, className }: { data: readonly ChartDatum[]; label: string; className?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const tip = useTip();
  let start = 0;
  return (
    <div role="img" aria-label={`${label}: ${describeData(data)}`} className={cn('relative flex h-2.5 gap-0.5 rounded-full', className)}>
      {data.map((d) => {
        const w = total ? (d.value / total) * 100 : 0;
        const mid = start + w / 2;
        start += w;
        return (
          <span
            key={d.label}
            aria-hidden
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{ width: `${w}%`, background: d.color }}
            onPointerEnter={() => tip.show({ x: mid, y: 0, content: <TipRow color={d.color} label={d.label} value={fmt(d.value)} /> })}
            onPointerLeave={tip.hide}
          />
        );
      })}
      {tip.node}
    </div>
  );
}

/* ── Legend ─────────────────────────────────────────────────────────────── */

export interface LegendItem {
  label: string;
  color: string;
  /** Small text after the label: "(>75% completion)". */
  hint?: string;
  value?: ReactNode;
  /** Shown muted after the value: "53%". */
  share?: ReactNode;
}

/** Key for a chart, with values. `inline` lays the keys out in a row ("Login Count · Completion Count"). */
export function ChartLegend({ items, inline, className }: { items: readonly LegendItem[]; inline?: boolean; className?: string }) {
  if (inline) {
    return (
      <ul className={cn('m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px] text-fg-body', className)}>
        {items.map((i) => (
          <li key={i.label} className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: i.color }} />
            {i.label}
            {i.value !== undefined && <strong className="font-semibold text-fg">{i.value}</strong>}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <dl className={cn('m-0 space-y-2.5', className)}>
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-2 text-[13px]">
          <dt className="flex min-w-0 flex-1 items-center gap-2 text-fg-body">
            <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: i.color }} />
            <span>
              {i.label}
              {i.hint && <span className="ml-1 text-xs text-fg-muted">{i.hint}</span>}
            </span>
          </dt>
          <dd className="m-0 flex items-baseline gap-2">
            <span className="font-semibold text-fg">{i.value}</span>
            {i.share !== undefined && <span className="w-8 text-right text-xs text-fg-muted">{i.share}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
