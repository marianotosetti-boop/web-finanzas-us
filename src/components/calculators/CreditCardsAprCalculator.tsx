import { useMemo, useState } from 'preact/hooks';
import BreakdownBar, { ComparisonBars } from '../charts/BreakdownBar';
import { formatCurrency, formatPercent } from '../../utils/formatters';

interface DebtInput {
  id: string;
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
}

const DEFAULT_DEBTS: DebtInput[] = [
  { id: 'c1', name: 'Tarjeta Store / Retail', balance: 3200, apr: 28.9, minPayment: 95 },
  { id: 'c2', name: 'Tarjeta Principal Visa/MC', balance: 6800, apr: 22.4, minPayment: 185 },
  { id: 'c3', name: 'Tarjeta Secundaria', balance: 1900, apr: 18.5, minPayment: 55 },
];

function simulatePayoff(debts: DebtInput[], extraMonthly: number, method: 'avalanche' | 'snowball') {
  const state = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({ ...d, bal: d.balance }));
  if (!state.length) return { months: 0, totalInterest: 0, totalPaid: 0 };

  const totalBudget = state.reduce((s, d) => s + Math.max(25, d.minPayment), 0) + Math.max(0, extraMonthly);
  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;

  while (state.some((d) => d.bal > 0.01) && months < 360) {
    months++;
    // 1) Aplicar interés mensual APR / 12
    for (const d of state) {
      if (d.bal <= 0) continue;
      const interest = d.bal * (Math.max(0, d.apr) / 100 / 12);
      d.bal += interest;
      totalInterest += interest;
    }

    // 2) Pagar mínimos primero
    let remainingBudget = totalBudget;
    for (const d of state) {
      if (d.bal <= 0) continue;
      const pay = Math.min(d.bal, Math.max(25, d.minPayment), remainingBudget);
      d.bal -= pay;
      remainingBudget -= pay;
      totalPaid += pay;
    }

    // 3) Dirigir excedente según Avalancha (mayor APR) o Bola de Nieve (menor saldo)
    while (remainingBudget > 0.01 && state.some((d) => d.bal > 0.01)) {
      const alive = state.filter((d) => d.bal > 0.01);
      alive.sort((a, b) => (method === 'avalanche' ? b.apr - a.apr : a.bal - b.bal));
      const target = alive[0];
      const pay = Math.min(target.bal, remainingBudget);
      target.bal -= pay;
      remainingBudget -= pay;
      totalPaid += pay;
    }
  }

  return { months, totalInterest, totalPaid };
}

export default function CreditCardsAprCalculator() {
  const [debts, setDebts] = useState<DebtInput[]>(DEFAULT_DEBTS);
  const [extraMonthly, setExtraMonthly] = useState<number>(250);

  const updateDebt = (idx: number, field: keyof DebtInput, val: string | number) => {
    setDebts((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, [field]: typeof val === 'string' ? val : Number(val) } : d))
    );
  };

  const result = useMemo(() => {
    const totalBalance = debts.reduce((s, d) => s + Math.max(0, d.balance || 0), 0);
    const avalanche = simulatePayoff(debts, extraMonthly, 'avalanche');
    const snowball = simulatePayoff(debts, extraMonthly, 'snowball');
    const baselineMinOnly = simulatePayoff(debts, 0, 'avalanche');

    const interestSavedVsMin = Math.max(0, baselineMinOnly.totalInterest - avalanche.totalInterest);
    const monthsSavedVsMin = Math.max(0, baselineMinOnly.months - avalanche.months);

    return { totalBalance, avalanche, snowball, baselineMinOnly, interestSavedVsMin, monthsSavedVsMin };
  }, [debts, extraMonthly]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="editorial-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5">
        {debts.map((debt, idx) => (
          <div key={debt.id} class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3.5">
            <p class="text-xs font-bold text-[#14181F]">{debt.name}</p>
            <div class="mt-2.5 grid grid-cols-3 gap-2">
              <div>
                <label class="block text-[10px] font-semibold text-[#4B5563] uppercase">Saldo ($)</label>
                <input
                  type="number"
                  min={0}
                  max={250000}
                  step={100}
                  value={debt.balance}
                  onInput={(e) => updateDebt(idx, 'balance', Number((e.target as HTMLInputElement).value))}
                  class="mt-1 w-full rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-[10px] font-semibold text-[#4B5563] uppercase">APR (%)</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={0.1}
                  value={debt.apr}
                  onInput={(e) => updateDebt(idx, 'apr', Number((e.target as HTMLInputElement).value))}
                  class="mt-1 w-full rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-[10px] font-semibold text-[#4B5563] uppercase">Mínimo ($)</label>
                <input
                  type="number"
                  min={15}
                  max={10000}
                  step={10}
                  value={debt.minPayment}
                  onInput={(e) => updateDebt(idx, 'minPayment', Number((e.target as HTMLInputElement).value))}
                  class="mt-1 w-full rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}

        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="apr-extra" class="text-sm font-semibold text-[#14181F]">
              Pago extra mensual acelerado ($)
            </label>
            <span class="font-mono text-xs font-semibold text-[#1F6E4A] tabular-nums">
              +{formatCurrency(extraMonthly || 0)}/mes
            </span>
          </div>
          <input
            id="apr-extra"
            type="number"
            min={0}
            max={10000}
            step={25}
            value={extraMonthly}
            onInput={(e) => setExtraMonthly(Number((e.target as HTMLInputElement).value))}
            class="mt-2 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
          />
          <input
            type="range"
            min={0}
            max={1500}
            step={25}
            value={Math.min(1500, Math.max(0, extraMonthly || 0))}
            onInput={(e) => setExtraMonthly(Number((e.target as HTMLInputElement).value))}
            class="fintech-slider mt-2 w-full"
            aria-label="Deslizador de pago extra mensual"
          />
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div
          data-result-panel="true"
          class="editorial-card rounded-2xl border-t-4 border-t-[#1F6E4A] p-5 sm:p-6"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-[#163A5F] uppercase">
              Plan Avalancha vs. Bola de Nieve
            </span>
            <span class="font-mono rounded-full border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1 text-xs font-semibold text-[#14181F] tabular-nums">
              Deuda total: {formatCurrency(result.totalBalance)}
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-[#4B5563]">Intereses ahorrados vs. pagar solo el mínimo</p>
              <p
                data-primary-value="true"
                class="font-mono mt-1 text-3xl font-semibold tracking-tight text-[#1F6E4A] tabular-nums sm:text-4xl"
              >
                {formatCurrency(result.interestSavedVsMin)}
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-[#4B5563]">Libre de deudas en (Avalancha)</p>
              <p class="font-mono text-xl font-semibold text-[#163A5F] tabular-nums">
                {result.avalanche.months} meses ({result.monthsSavedVsMin} m menos)
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Composición del total pagado (Método Avalancha)"
            formatValue={formatCurrency}
            segments={[
              { label: 'Capital adeudado', value: result.totalBalance, color: 'bg-[#163A5F]' },
              { label: 'Intereses APR totales', value: result.avalanche.totalInterest, color: 'bg-[#B45309]' },
            ]}
          />

          <ComparisonBars
            title="Intereses totales: Avalancha vs. Bola de Nieve vs. Solo Mínimos"
            formatValue={formatCurrency}
            items={[
              { label: `Avalancha (${result.avalanche.months} m)`, value: result.avalanche.totalInterest, color: 'bg-[#1F6E4A]' },
              { label: `Bola de Nieve (${result.snowball.months} m)`, value: result.snowball.totalInterest, color: 'bg-[#163A5F]' },
              { label: `Solo mínimos (${result.baselineMinOnly.months} m)`, value: result.baselineMinOnly.totalInterest, color: 'bg-[#9F1239]' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
