/**
 * Barras visuales proporcionales (sin dependencias) para paneles de resultados editoriales — US.
 */

export interface BreakdownSegment {
  label: string;
  value: number;
  color: string;
}

interface BreakdownBarProps {
  title: string;
  segments: BreakdownSegment[];
  formatValue?: (value: number) => string;
}

const LOCALE = 'en-US';

const safe = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

const formatPct = (pct: number) =>
  `${pct.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export default function BreakdownBar({ title, segments, formatValue }: BreakdownBarProps) {
  const clean = segments.map((s) => ({ ...s, value: safe(s.value) }));
  const total = clean.reduce((acc, s) => acc + s.value, 0);
  const withPct = clean.map((s) => ({ ...s, pct: total > 0 ? (s.value / total) * 100 : 0 }));
  const ariaLabel = `${title}: ${withPct.map((s) => `${s.label} ${formatPct(s.pct)}`).join(', ')}`;

  return (
    <div class="mt-5 rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-[11px] font-semibold tracking-wider text-[#4B5563] uppercase">{title}</p>
        {formatValue && total > 0 && (
          <p class="text-[11px] font-medium text-[#4B5563] tabular-nums">
            Total: <span class="font-mono font-semibold text-[#14181F]">{formatValue(total)}</span>
          </p>
        )}
      </div>

      <div
        class="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[#E5E2DA]"
        role="img"
        aria-label={ariaLabel}
      >
        {withPct.map((s) => (
          <div
            key={s.label}
            class={`h-full ${s.color} transition-all duration-300 ease-out`}
            style={{ width: `${s.pct}%` }}
            title={`${s.label}: ${formatPct(s.pct)}`}
          />
        ))}
      </div>

      <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-[#4B5563]">
        {withPct.map((s) => (
          <li key={s.label} class="flex items-center gap-1.5">
            <span class={`inline-block h-2.5 w-2.5 rounded-full ${s.color}`} aria-hidden="true" />
            <span>{s.label}</span>
            <span class="font-mono font-semibold text-[#14181F] tabular-nums">{formatPct(s.pct)}</span>
            {formatValue && (
              <span class="font-mono text-[#4B5563] tabular-nums">({formatValue(s.value)})</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ComparisonItem {
  label: string;
  value: number;
  color: string;
  caption?: string;
}

interface ComparisonBarsProps {
  title: string;
  items: ComparisonItem[];
  formatValue: (value: number) => string;
}

export function ComparisonBars({ title, items, formatValue }: ComparisonBarsProps) {
  const max = Math.max(...items.map((i) => safe(i.value)), 1);

  return (
    <div class="mt-5 rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-4">
      <p class="text-[11px] font-semibold tracking-wider text-[#4B5563] uppercase">{title}</p>
      <div class="mt-3 space-y-3">
        {items.map((item) => {
          const pct = (safe(item.value) / max) * 100;
          return (
            <div key={item.label}>
              <div class="flex items-center justify-between gap-2 text-[11px]">
                <span class="flex items-center gap-1.5 font-medium text-[#14181F]">
                  <span class={`inline-block h-2.5 w-2.5 rounded-full ${item.color}`} aria-hidden="true" />
                  {item.label}
                </span>
                <span class="font-mono font-semibold text-[#14181F] tabular-nums">{formatValue(item.value)}</span>
              </div>
              <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E5E2DA]">
                <div
                  class={`h-full rounded-full ${item.color} transition-all duration-300 ease-out`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {item.caption && <p class="mt-1 text-[10px] text-[#4B5563]">{item.caption}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
