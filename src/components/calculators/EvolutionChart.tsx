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
  interestColor = '#163A5F',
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
    <div class="editorial-card rounded-2xl p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-bold text-[#14181F]">{title}</h3>
        <div class="flex items-center gap-3 text-[11px] font-semibold text-[#4B5563]">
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
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-xs">
          <span class="font-bold text-[#14181F]">{selected.label}</span>
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-[#4B5563]">
              {principalLabel}: <strong class="font-mono text-[#14181F] tabular-nums">{formatValue(selected.principal)}</strong>
            </span>
            <span class="text-[#4B5563]">
              {interestLabel}: <strong class="font-mono tabular-nums" style={{ color: interestColor }}>{formatValue(selected.interest)}</strong>
            </span>
            <span class="font-mono font-bold text-[#14181F] tabular-nums">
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
            stroke="#E5E2DA"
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
                  fill="#F1EFEA"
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
                class={`text-[10px] font-semibold ${isSel ? 'fill-[#14181F]' : 'fill-[#4B5563]'}`}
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
