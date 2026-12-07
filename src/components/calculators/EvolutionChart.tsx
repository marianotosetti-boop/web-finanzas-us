import { useState } from 'preact/hooks';

export interface EvolutionPoint {
  label: string;
  principal: number;
  interest: number;
}

interface EvolutionChartProps {
  title: string;
  principalLabel: string;
  interestLabel: string;
  principalColor?: string;
  interestColor?: string;
  data: EvolutionPoint[];
  formatValue: (val: number) => string;
}

export default function EvolutionChart({
  title,
  principalLabel,
  interestLabel,
  principalColor = '#64748B',
  interestColor = '#4F46E5',
  data,
  formatValue,
}: EvolutionChartProps) {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, data.length - 1));

  if (!data || data.length === 0) return null;

  const safeIdx = Math.min(activeIdx, data.length - 1);
  const selected = data[safeIdx];
  const maxTotal = Math.max(...data.map((d) => d.principal + d.interest), 1);

  const w = 440;
  const h = 150;
  const groupW = w / data.length;
  const barW = Math.min(26, Math.max(10, groupW * 0.55));

  return (
    <div class="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-bold text-[#0B1528]">{title}</h3>
        <div class="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span class="flex items-center gap-1.5">
            <span class="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: principalColor }} />
            {principalLabel}
          </span>
          <span class="flex items-center gap-1.5">
            <span class="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: interestColor }} />
            {interestLabel}
          </span>
        </div>
      </div>

      {selected && (
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
          <span class="font-bold text-[#0B1528]">{selected.label}</span>
          <div class="flex flex-wrap items-center gap-3 tabular-nums">
            <span class="text-slate-600">
              {principalLabel}: <strong class="text-[#0B1528]">{formatValue(selected.principal)}</strong>
            </span>
            <span class="text-slate-600">
              {interestLabel}: <strong style={{ color: interestColor }}>{formatValue(selected.interest)}</strong>
            </span>
            <span class="font-bold text-[#0B1528]">
              Total: {formatValue(selected.principal + selected.interest)}
            </span>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${w} ${h + 24}`}
        class="mt-4 h-44 w-full overflow-visible"
        role="img"
        aria-label={title}
      >
        {[0.25, 0.5, 0.75, 1].map((frac) => (
          <line
            key={frac}
            x1={0}
            x2={w}
            y1={h * (1 - frac)}
            y2={h * (1 - frac)}
            stroke="#E2E8F0"
            stroke-width="1"
          />
        ))}

        {data.map((pt, idx) => {
          const xCenter = idx * groupW + groupW / 2;
          const x = xCenter - barW / 2;
          const pH = Math.max(0, (pt.principal / maxTotal) * (h - 8));
          const iH = Math.max(0, (pt.interest / maxTotal) * (h - 8));
          const isSel = idx === safeIdx;

          return (
            <g
              key={pt.label}
              class="cursor-pointer"
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
            >
              {isSel && (
                <rect
                  x={x - 4}
                  y={0}
                  width={barW + 8}
                  height={h + 20}
                  rx={6}
                  fill="#F1F5F9"
                />
              )}
              <rect
                x={x}
                y={h - pH}
                width={barW}
                height={pH}
                rx={3}
                fill={principalColor}
                opacity={isSel ? 1 : 0.8}
              />
              <rect
                x={x}
                y={h - pH - iH}
                width={barW}
                height={iH}
                rx={3}
                fill={interestColor}
                opacity={isSel ? 1 : 0.85}
              />
              <text
                x={xCenter}
                y={h + 15}
                text-anchor="middle"
                class={`text-[10px] font-semibold ${isSel ? 'fill-[#0B1528]' : 'fill-slate-400'}`}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
