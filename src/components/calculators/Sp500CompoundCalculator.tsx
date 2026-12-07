import { useMemo, useState } from 'preact/hooks';
import BreakdownBar from '../charts/BreakdownBar';
import EvolutionChart from './EvolutionChart';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export default function Sp500CompoundCalculator() {
  const [initialAmount, setInitialAmount] = useState<number>(5000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
  const [years, setYears] = useState<number>(20);
  const [annualReturnPct, setAnnualReturnPct] = useState<number>(9.5);
  const [inflationPct, setInflationPct] = useState<number>(2.5);

  const result = useMemo(() => {
    const P = Math.max(0, Number.isFinite(initialAmount) ? initialAmount : 0);
    const C = Math.max(0, Number.isFinite(monthlyContribution) ? monthlyContribution : 0);
    const y = Math.min(50, Math.max(1, Number.isFinite(years) ? years : 20));
    const r = Math.max(0, Number.isFinite(annualReturnPct) ? annualReturnPct : 0) / 100 / 12;
    const inf = Math.max(0, Number.isFinite(inflationPct) ? inflationPct : 0) / 100;

    let nominal = P;
    let totalContributed = P;
    for (let m = 0; m < y * 12; m++) {
      nominal = nominal * (1 + r) + C;
      totalContributed += C;
    }

    const totalGain = Math.max(0, nominal - totalContributed);
    const realValue = nominal / Math.pow(1 + inf, y);

    return { P, C, y, nominal, totalContributed, totalGain, realValue };
  }, [initialAmount, monthlyContribution, years, annualReturnPct, inflationPct]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="sp-initial" class="text-sm font-semibold text-[#0B1528]">Inversión inicial (USD)</label>
            <span class="text-xs font-bold text-indigo-700 tabular-nums">{formatCurrency(result.P)}</span>
          </div>
          <input
            id="sp-initial"
            type="number"
            min={0}
            max={2000000}
            step={500}
            value={initialAmount}
            onInput={(e) => setInitialAmount(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
          />
        </div>

        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="sp-monthly" class="text-sm font-semibold text-[#0B1528]">Aporte mensual a ETFs S&P 500 ($)</label>
            <span class="text-xs font-bold text-indigo-700 tabular-nums">{formatCurrency(result.C)}/mes</span>
          </div>
          <input
            id="sp-monthly"
            type="number"
            min={0}
            max={50000}
            step={50}
            value={monthlyContribution}
            onInput={(e) => setMonthlyContribution(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
          />
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label for="sp-years" class="block text-xs font-semibold text-[#0B1528]">Plazo (años)</label>
            <input
              id="sp-years"
              type="number"
              min={1}
              max={50}
              value={years}
              onInput={(e) => setYears(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="sp-return" class="block text-xs font-semibold text-[#0B1528]">Retorno (%)</label>
            <input
              id="sp-return"
              type="number"
              min={0}
              max={20}
              step={0.5}
              value={annualReturnPct}
              onInput={(e) => setAnnualReturnPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="sp-inf" class="block text-xs font-semibold text-[#0B1528]">Inflación (%)</label>
            <input
              id="sp-inf"
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={inflationPct}
              onInput={(e) => setInflationPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div class="rounded-2xl border border-slate-800 bg-[#0B1528] p-5 text-white shadow-sm sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Cartera S&P 500 · {result.y} años ({formatPercent(annualReturnPct)})
            </span>
            <span class="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-300 tabular-nums">
              Valor real hoy: {formatCurrency(result.realValue)}
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-1 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-slate-400">Capital final nominal proyectado</p>
              <p class="mt-1 text-3xl font-extrabold tracking-tight text-amber-400 tabular-nums sm:text-4xl">
                {formatCurrency(result.nominal)}
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-slate-400">Ganancia por interés compuesto</p>
              <p class="text-xl font-bold text-indigo-300 tabular-nums">
                +{formatCurrency(result.totalGain)}
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Composición de tu patrimonio proyectado"
            formatValue={formatCurrency}
            segments={[
              { label: 'Inversión inicial', value: result.P, color: 'bg-slate-300' },
              { label: 'Aportaciones mensuales', value: result.totalContributed - result.P, color: 'bg-indigo-500' },
              { label: 'Ganancia compuesta', value: result.totalGain, color: 'bg-amber-400' },
            ]}
          />
        </div>

        <EvolutionChart
          title="Crecimiento anual compuesto (Aportes vs. Ganancia)"
          principalLabel="Total aportado"
          interestLabel="Ganancia compuesta"
          principalColor="#64748B"
          interestColor="#4F46E5"
          formatValue={formatCurrency}
          data={Array.from({ length: Math.min(8, result.y) }, (_, idx) => {
            const stepYear = Math.max(1, Math.round(((idx + 1) / Math.min(8, result.y)) * result.y));
            const r = Math.max(0, annualReturnPct) / 100 / 12;
            let bal = result.P;
            let contrib = result.P;
            for (let m = 0; m < stepYear * 12; m++) {
              bal = bal * (1 + r) + result.C;
              contrib += result.C;
            }
            return {
              label: `Año ${stepYear}`,
              principal: contrib,
              interest: Math.max(0, bal - contrib),
            };
          })}
        />
      </div>
    </div>
  );
}
