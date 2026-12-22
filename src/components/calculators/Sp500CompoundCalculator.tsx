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
      <div class="editorial-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="sp-initial" class="text-sm font-semibold text-[#14181F]">Inversión inicial (USD)</label>
            <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">{formatCurrency(result.P)}</span>
          </div>
          <input
            id="sp-initial"
            type="number"
            min={0}
            max={2000000}
            step={500}
            value={initialAmount}
            onInput={(e) => setInitialAmount(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="sp-monthly" class="text-sm font-semibold text-[#14181F]">Aporte mensual a ETFs S&P 500 ($)</label>
            <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">{formatCurrency(result.C)}/mes</span>
          </div>
          <input
            id="sp-monthly"
            type="number"
            min={0}
            max={50000}
            step={50}
            value={monthlyContribution}
            onInput={(e) => setMonthlyContribution(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
          />
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label for="sp-years" class="block text-xs font-semibold text-[#14181F]">Plazo (años)</label>
            <input
              id="sp-years"
              type="number"
              min={1}
              max={50}
              value={years}
              onInput={(e) => setYears(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label for="sp-return" class="block text-xs font-semibold text-[#14181F]">Retorno (%)</label>
            <input
              id="sp-return"
              type="number"
              min={0}
              max={20}
              step={0.5}
              value={annualReturnPct}
              onInput={(e) => setAnnualReturnPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label for="sp-inf" class="block text-xs font-semibold text-[#14181F]">Inflación (%)</label>
            <input
              id="sp-inf"
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={inflationPct}
              onInput={(e) => setInflationPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div
          data-result-panel="true"
          class="editorial-card rounded-2xl border-t-4 border-t-[#163A5F] p-5 sm:p-6"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-[#163A5F] uppercase">
              Cartera S&P 500 · {result.y} años (<span class="font-mono">{formatPercent(annualReturnPct)}</span>)
            </span>
            <span class="font-mono rounded-full border border-[#D4E7DC] bg-[#ECF5F0] px-2.5 py-1 text-xs font-semibold text-[#1F6E4A] tabular-nums">
              Valor real hoy: {formatCurrency(result.realValue)}
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-[#4B5563]">Capital final nominal proyectado</p>
              <p
                data-primary-value="true"
                class="font-mono mt-1 text-3xl font-semibold tracking-tight text-[#163A5F] tabular-nums sm:text-4xl"
              >
                {formatCurrency(result.nominal)}
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-[#4B5563]">Ganancia por interés compuesto</p>
              <p class="font-mono text-xl font-semibold text-[#1F6E4A] tabular-nums">
                +{formatCurrency(result.totalGain)}
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Composición de tu patrimonio proyectado"
            formatValue={formatCurrency}
            segments={[
              { label: 'Inversión inicial', value: result.P, color: 'bg-[#64748B]' },
              { label: 'Aportaciones mensuales', value: result.totalContributed - result.P, color: 'bg-[#163A5F]' },
              { label: 'Ganancia compuesta', value: result.totalGain, color: 'bg-[#1F6E4A]' },
            ]}
          />
        </div>

        <EvolutionChart
          title="Crecimiento anual compuesto (Aportes vs. Ganancia)"
          principalLabel="Total aportado"
          interestLabel="Ganancia compuesta"
          principalColor="#64748B"
          interestColor="#1F6E4A"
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
