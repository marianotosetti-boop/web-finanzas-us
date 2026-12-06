import { useMemo, useState } from 'preact/hooks';
import BreakdownBar from '../charts/BreakdownBar';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export default function AutoLoanCalculator() {
  const [vehiclePrice, setVehiclePrice] = useState<number>(32000);
  const [downPayment, setDownPayment] = useState<number>(4000);
  const [tradeInValue, setTradeInValue] = useState<number>(2000);
  const [salesTaxPct, setSalesTaxPct] = useState<number>(6.5);
  const [termMonths, setTermMonths] = useState<number>(60);
  const [aprPercent, setAprPercent] = useState<number>(6.2);

  const result = useMemo(() => {
    const price = Math.max(2000, Number.isFinite(vehiclePrice) ? vehiclePrice : 32000);
    const down = Math.max(0, Number.isFinite(downPayment) ? downPayment : 0);
    const trade = Math.max(0, Number.isFinite(tradeInValue) ? tradeInValue : 0);
    const taxPct = Math.max(0, Number.isFinite(salesTaxPct) ? salesTaxPct : 0);
    const n = Math.min(84, Math.max(12, Number.isFinite(termMonths) ? termMonths : 60));
    const apr = Math.max(0, Number.isFinite(aprPercent) ? aprPercent : 0);

    const salesTaxAmount = Math.max(0, (price - trade) * (taxPct / 100));
    const financedAmount = Math.max(0, price + salesTaxAmount - down - trade);
    const r = apr / 100 / 12;
    const monthlyPayment = r === 0 ? financedAmount / n : (financedAmount * r) / (1 - Math.pow(1 + r, -n));
    const totalInterest = Math.max(0, monthlyPayment * n - financedAmount);
    const totalOutOfPocket = financedAmount + totalInterest + down + trade;

    return {
      price,
      down,
      trade,
      salesTaxAmount,
      financedAmount,
      n,
      monthlyPayment,
      totalInterest,
      totalOutOfPocket,
    };
  }, [vehiclePrice, downPayment, tradeInValue, salesTaxPct, termMonths, aprPercent]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="auto-price" class="text-sm font-semibold text-[#0B1528]">
              Precio del vehículo (USD)
            </label>
            <span class="text-xs font-bold text-indigo-700 tabular-nums">
              {formatCurrency(result.price)}
            </span>
          </div>
          <input
            id="auto-price"
            type="number"
            min={2000}
            max={250000}
            step={500}
            value={vehiclePrice}
            onInput={(e) => setVehiclePrice(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
          />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="auto-down" class="block text-xs font-semibold text-[#0B1528]">Down payment ($)</label>
            <input
              id="auto-down"
              type="number"
              min={0}
              max={150000}
              step={250}
              value={downPayment}
              onInput={(e) => setDownPayment(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="auto-trade" class="block text-xs font-semibold text-[#0B1528]">Trade-in ($)</label>
            <input
              id="auto-trade"
              type="number"
              min={0}
              max={100000}
              step={250}
              value={tradeInValue}
              onInput={(e) => setTradeInValue(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label for="auto-term" class="block text-xs font-semibold text-[#0B1528]">Plazo (meses)</label>
            <input
              id="auto-term"
              type="number"
              min={12}
              max={84}
              step={12}
              value={termMonths}
              onInput={(e) => setTermMonths(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="auto-apr" class="block text-xs font-semibold text-[#0B1528]">APR (%)</label>
            <input
              id="auto-apr"
              type="number"
              min={0}
              max={35}
              step={0.1}
              value={aprPercent}
              onInput={(e) => setAprPercent(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="auto-tax" class="block text-xs font-semibold text-[#0B1528]">Sales Tax (%)</label>
            <input
              id="auto-tax"
              type="number"
              min={0}
              max={15}
              step={0.25}
              value={salesTaxPct}
              onInput={(e) => setSalesTaxPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div class="rounded-2xl border border-slate-800 bg-[#0B1528] p-5 text-white shadow-sm sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Auto Loan · {result.n} meses ({formatPercent(aprPercent)} APR)
            </span>
            <span class="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-300 tabular-nums">
              Financiado: {formatCurrency(result.financedAmount)}
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-1 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-slate-400">Cuota mensual estimada</p>
              <p class="mt-1 text-3xl font-extrabold tracking-tight text-amber-400 tabular-nums sm:text-4xl">
                {formatCurrency(result.monthlyPayment)}/mes
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-slate-400">Intereses totales del préstamo</p>
              <p class="text-xl font-bold text-white tabular-nums">
                {formatCurrency(result.totalInterest)}
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Costo total del vehículo financiado"
            formatValue={formatCurrency}
            segments={[
              { label: 'Enganche + Trade-in', value: result.down + result.trade, color: 'bg-indigo-500' },
              { label: 'Principal financiado', value: result.financedAmount, color: 'bg-slate-300' },
              { label: 'Intereses totales', value: result.totalInterest, color: 'bg-amber-400' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
