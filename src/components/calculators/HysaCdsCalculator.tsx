import { useMemo, useState } from 'preact/hooks';
import BreakdownBar, { ComparisonBars } from '../charts/BreakdownBar';
import EvolutionChart from './EvolutionChart';
import { formatCurrency, formatPercent } from '../../utils/formatters';

const NATIONAL_AVG_APY = 0.45; // Promedio nacional referencial FDIC

export default function HysaCdsCalculator() {
  const [initialDeposit, setInitialDeposit] = useState<number>(15000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(400);
  const [termMonths, setTermMonths] = useState<number>(24);
  const [hysaApy, setHysaApy] = useState<number>(4.5);
  const [cdApy, setCdApy] = useState<number>(4.25);

  const result = useMemo(() => {
    const P = Math.min(2000000, Math.max(500, Number.isFinite(initialDeposit) ? initialDeposit : 15000));
    const C = Math.max(0, Number.isFinite(monthlyContribution) ? monthlyContribution : 0);
    const months = Math.min(120, Math.max(1, Number.isFinite(termMonths) ? termMonths : 24));

    const simulateApy = (apyPct: number, allowMonthly: boolean) => {
      const annual = Math.max(0, apyPct) / 100;
      const monthlyRate = Math.pow(1 + annual, 1 / 12) - 1;
      let bal = P;
      let contributed = P;
      for (let m = 0; m < months; m++) {
        if (allowMonthly && m > 0) {
          bal += C;
          contributed += C;
        }
        bal *= 1 + monthlyRate;
      }
      return {
        finalBalance: bal,
        totalContributed: contributed,
        interestEarned: Math.max(0, bal - contributed),
      };
    };

    const hysa = simulateApy(hysaApy, true);
    const traditional = simulateApy(NATIONAL_AVG_APY, true);
    const cd = simulateApy(cdApy, false);
    const extraVsBank = Math.max(0, hysa.interestEarned - traditional.interestEarned);

    return { P, C, months, hysa, traditional, cd, extraVsBank };
  }, [initialDeposit, monthlyContribution, termMonths, hysaApy, cdApy]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="hysa-initial" class="text-sm font-semibold text-[#0B1528]">
              Depósito inicial (USD)
            </label>
            <span class="text-xs font-bold text-indigo-700 tabular-nums">
              {formatCurrency(result.P)}
            </span>
          </div>
          <input
            id="hysa-initial"
            type="number"
            min={500}
            max={2000000}
            step={500}
            value={initialDeposit}
            onInput={(e) => setInitialDeposit(Number((e.target as HTMLInputElement).value))}
            class="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0B1528] tabular-nums"
          />
          <input
            type="range"
            min={500}
            max={250000}
            step={1000}
            value={Math.min(250000, Math.max(500, initialDeposit || 500))}
            onInput={(e) => setInitialDeposit(Number((e.target as HTMLInputElement).value))}
            class="fintech-slider mt-2 w-full"
            aria-label="Deslizador de depósito inicial"
          />
        </div>

        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="hysa-monthly" class="text-sm font-semibold text-[#0B1528]">
              Aportación mensual (USD)
            </label>
            <span class="text-xs font-bold text-indigo-700 tabular-nums">
              {formatCurrency(result.C)}/mes
            </span>
          </div>
          <input
            id="hysa-monthly"
            type="number"
            min={0}
            max={50000}
            step={50}
            value={monthlyContribution}
            onInput={(e) => setMonthlyContribution(Number((e.target as HTMLInputElement).value))}
            class="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0B1528] tabular-nums"
          />
        </div>

        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="hysa-months" class="text-sm font-semibold text-[#0B1528]">
              Plazo en meses
            </label>
            <span class="text-xs font-bold text-indigo-700 tabular-nums">{result.months} meses</span>
          </div>
          <input
            id="hysa-months"
            type="number"
            min={1}
            max={120}
            step={1}
            value={termMonths}
            onInput={(e) => setTermMonths(Number((e.target as HTMLInputElement).value))}
            class="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0B1528] tabular-nums"
          />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="hysa-apy" class="block text-xs font-semibold text-[#0B1528]">
              APY HYSA online (%)
            </label>
            <input
              id="hysa-apy"
              type="number"
              min={0}
              max={15}
              step={0.05}
              value={hysaApy}
              onInput={(e) => setHysaApy(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="cd-apy" class="block text-xs font-semibold text-[#0B1528]">
              APY CD plazo fijo (%)
            </label>
            <input
              id="cd-apy"
              type="number"
              min={0}
              max={15}
              step={0.05}
              value={cdApy}
              onInput={(e) => setCdApy(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div class="rounded-2xl border border-slate-800 bg-[#0B1528] p-5 text-white shadow-sm sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Proyección HYSA ({formatPercent(hysaApy)} APY) · {result.months} meses
            </span>
            <span class="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-300 tabular-nums">
              +{formatCurrency(result.extraVsBank)} extra vs. banco trad.
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-1 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-slate-400">Saldo final acumulado en HYSA</p>
              <p class="mt-1 text-3xl font-extrabold tracking-tight text-amber-400 tabular-nums sm:text-4xl">
                {formatCurrency(result.hysa.finalBalance)}
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-slate-400">Interés compuesto ganado</p>
              <p class="text-xl font-bold text-indigo-300 tabular-nums">
                +{formatCurrency(result.hysa.interestEarned)}
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Composición de tu saldo final en HYSA"
            formatValue={formatCurrency}
            segments={[
              { label: 'Depósito inicial', value: result.P, color: 'bg-slate-300' },
              { label: 'Aportaciones mensuales', value: result.hysa.totalContributed - result.P, color: 'bg-indigo-500' },
              { label: 'Intereses ganados', value: result.hysa.interestEarned, color: 'bg-amber-400' },
            ]}
          />

          <ComparisonBars
            title="Interés ganado: HYSA Online vs. Banco Tradicional (0.45% APY FDIC)"
            formatValue={formatCurrency}
            items={[
              { label: `HYSA Online (${formatPercent(hysaApy)})`, value: result.hysa.interestEarned, color: 'bg-amber-400' },
              { label: `Banco tradicional (${formatPercent(NATIONAL_AVG_APY)})`, value: result.traditional.interestEarned, color: 'bg-slate-500' },
            ]}
          />

          <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div class="rounded-xl bg-slate-800/80 p-3">
              <p class="text-[11px] text-slate-400">Total aportado</p>
              <p class="mt-1 text-sm font-bold text-white tabular-nums">
                {formatCurrency(result.hysa.totalContributed)}
              </p>
            </div>
            <div class="rounded-xl bg-slate-800/80 p-3">
              <p class="text-[11px] text-slate-400">CD solo inicial ({formatPercent(cdApy)})</p>
              <p class="mt-1 text-sm font-bold text-indigo-300 tabular-nums">
                +{formatCurrency(result.cd.interestEarned)}
              </p>
            </div>
            <div class="rounded-xl bg-slate-800/80 p-3">
              <p class="text-[11px] text-slate-400">Banco trad. ({formatPercent(NATIONAL_AVG_APY)})</p>
              <p class="mt-1 text-sm font-bold text-slate-300 tabular-nums">
                +{formatCurrency(result.traditional.interestEarned)}
              </p>
            </div>
          </div>
        </div>

        <EvolutionChart
          title="Evolución de ahorros en HYSA (1 a 5 años)"
          principalLabel="Depósitos acumulados"
          interestLabel="Intereses HYSA"
          principalColor="#64748B"
          interestColor="#D97706"
          formatValue={formatCurrency}
          data={[1, 2, 3, 4, 5].map((yr) => {
            const mr = Math.pow(1 + Math.max(0, hysaApy) / 100, 1 / 12) - 1;
            let bal = result.P;
            let contrib = result.P;
            for (let m = 0; m < yr * 12; m++) {
              if (m > 0) {
                bal += result.C;
                contrib += result.C;
              }
              bal *= 1 + mr;
            }
            return {
              label: `Año ${yr}`,
              principal: contrib,
              interest: Math.max(0, bal - contrib),
            };
          })}
        />
      </div>
    </div>
  );
}
