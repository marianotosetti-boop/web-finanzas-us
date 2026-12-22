import { useMemo, useState } from 'preact/hooks';
import BreakdownBar from '../charts/BreakdownBar';
import { formatCurrency, formatPercent } from '../../utils/formatters';

type FilingStatus = 'single' | 'married';
type PayPeriod = 'biweekly' | 'monthly';

const STATE_PRESETS = [
  { name: 'Texas / Florida / Nevada / Washington (0%)', tax: 0 },
  { name: 'Arizona / Colorado / Illinois (~4.5%)', tax: 4.5 },
  { name: 'Georgia / North Carolina (~5.0%)', tax: 5.0 },
  { name: 'California / New York (~6.5% efectivo est.)', tax: 6.5 },
];

function computeFederalTax2026(annualGross: number, status: FilingStatus): number {
  const stdDeduction = status === 'married' ? 30000 : 15000;
  const taxable = Math.max(0, annualGross - stdDeduction);
  const brackets =
    status === 'married'
      ? [
          { cap: 23850, rate: 0.1 },
          { cap: 96950, rate: 0.12 },
          { cap: 206700, rate: 0.22 },
          { cap: 394600, rate: 0.24 },
          { cap: 501050, rate: 0.32 },
          { cap: 751600, rate: 0.35 },
          { cap: Infinity, rate: 0.37 },
        ]
      : [
          { cap: 11925, rate: 0.1 },
          { cap: 48475, rate: 0.12 },
          { cap: 103350, rate: 0.22 },
          { cap: 197300, rate: 0.24 },
          { cap: 250525, rate: 0.32 },
          { cap: 626350, rate: 0.35 },
          { cap: Infinity, rate: 0.37 },
        ];

  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, b.cap) - prev) * b.rate;
    prev = b.cap;
  }
  return tax;
}

export default function PaycheckUsCalculator() {
  const [annualSalary, setAnnualSalary] = useState<number>(65000);
  const [filingStatus, setFilingStatus] = useState<FilingStatus>('single');
  const [payPeriod, setPayPeriod] = useState<PayPeriod>('biweekly');
  const [stateTaxPct, setStateTaxPct] = useState<number>(0);

  const result = useMemo(() => {
    const gross = Math.max(5000, Number.isFinite(annualSalary) ? annualSalary : 65000);
    const federalTax = computeFederalTax2026(gross, filingStatus);
    // FICA: Social Security 6.2% (hasta ~$176,100) + Medicare 1.45%
    const ssTax = Math.min(gross, 176100) * 0.062;
    const medicareTax = gross * 0.0145;
    const ficaTax = ssTax + medicareTax;
    const stateTax = gross * (Math.max(0, Number.isFinite(stateTaxPct) ? stateTaxPct : 0) / 100);

    const totalTax = federalTax + ficaTax + stateTax;
    const netAnnual = Math.max(0, gross - totalTax);
    const divisor = payPeriod === 'biweekly' ? 26 : 12;
    const netPerCheck = netAnnual / divisor;
    const effectiveRatePct = (totalTax / gross) * 100;

    return {
      gross,
      federalTax,
      ficaTax,
      stateTax,
      totalTax,
      netAnnual,
      netPerCheck,
      effectiveRatePct,
      periodLabel: payPeriod === 'biweekly' ? 'quincenal (26 pagas)' : 'mensual (12 pagas)',
    };
  }, [annualSalary, filingStatus, payPeriod, stateTaxPct]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="editorial-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="paycheck-gross" class="text-sm font-semibold text-[#14181F]">
              Salario anual bruto (USD)
            </label>
            <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">
              {formatCurrency(result.gross)}
            </span>
          </div>
          <input
            id="paycheck-gross"
            type="number"
            min={5000}
            max={1000000}
            step={1000}
            value={annualSalary}
            onInput={(e) => setAnnualSalary(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
          />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <span class="block text-xs font-semibold text-[#14181F]">Estado civil (IRS)</span>
            <div class="mt-1.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setFilingStatus('single')}
                class={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                  filingStatus === 'single' ? 'border-[#163A5F] bg-[#163A5F] text-white' : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                }`}
              >
                Single
              </button>
              <button
                type="button"
                onClick={() => setFilingStatus('married')}
                class={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                  filingStatus === 'married' ? 'border-[#163A5F] bg-[#163A5F] text-white' : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                }`}
              >
                Married
              </button>
            </div>
          </div>

          <div>
            <span class="block text-xs font-semibold text-[#14181F]">Frecuencia de pago</span>
            <div class="mt-1.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPayPeriod('biweekly')}
                class={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                  payPeriod === 'biweekly' ? 'border-[#163A5F] bg-[#163A5F] text-white' : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                }`}
              >
                Biweekly
              </button>
              <button
                type="button"
                onClick={() => setPayPeriod('monthly')}
                class={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                  payPeriod === 'monthly' ? 'border-[#163A5F] bg-[#163A5F] text-white' : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
        </div>

        <div>
          <label for="paycheck-state-preset" class="block text-xs font-semibold text-[#14181F]">
            Referencia de impuesto estatal (%)
          </label>
          <select
            id="paycheck-state-preset"
            onChange={(e) => setStateTaxPct(Number((e.target as HTMLSelectElement).value))}
            class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-xs font-semibold text-[#14181F] focus:border-[#163A5F] focus:bg-white focus:outline-none"
          >
            {STATE_PRESETS.map((s) => (
              <option key={s.name} value={s.tax} selected={stateTaxPct === s.tax}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={14}
            step={0.1}
            value={stateTaxPct}
            onInput={(e) => setStateTaxPct(Number((e.target as HTMLInputElement).value))}
            aria-label="Porcentaje estatal personalizado"
            class="mt-2 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div
          data-result-panel="true"
          class="editorial-card rounded-2xl border-t-4 border-t-[#163A5F] p-5 sm:p-6"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-[#163A5F] uppercase">
              Take-Home Pay · {result.periodLabel}
            </span>
            <span class="font-mono rounded-full border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1 text-xs font-semibold text-[#14181F] tabular-nums">
              Carga fiscal efectiva: {formatPercent(result.effectiveRatePct)}
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-[#4B5563]">Sueldo neto por paycheck</p>
              <p
                data-primary-value="true"
                class="font-mono mt-1 text-3xl font-semibold tracking-tight text-[#163A5F] tabular-nums sm:text-4xl"
              >
                {formatCurrency(result.netPerCheck)}
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-[#4B5563]">Neto anual en mano</p>
              <p class="font-mono text-xl font-semibold text-[#1F6E4A] tabular-nums">
                {formatCurrency(result.netAnnual)}/año
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Destino de tu salario bruto anual"
            formatValue={formatCurrency}
            segments={[
              { label: 'Neto en mano', value: result.netAnnual, color: 'bg-[#1F6E4A]' },
              { label: 'Federal Tax (IRS)', value: result.federalTax, color: 'bg-[#163A5F]' },
              { label: 'FICA (7.65%) + State', value: result.ficaTax + result.stateTax, color: 'bg-[#B45309]' },
            ]}
          />

          <div class="mt-5 grid grid-cols-3 gap-3">
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">Federal Tax</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#163A5F] tabular-nums">
                -{formatCurrency(result.federalTax)}
              </p>
            </div>
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">FICA (SS + Med)</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#9F1239] tabular-nums">
                -{formatCurrency(result.ficaTax)}
              </p>
            </div>
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">State Tax</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#14181F] tabular-nums">
                -{formatCurrency(result.stateTax)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
