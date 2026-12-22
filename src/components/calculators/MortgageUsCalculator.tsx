import { useMemo, useState } from 'preact/hooks';
import BreakdownBar from '../charts/BreakdownBar';
import EvolutionChart from './EvolutionChart';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export default function MortgageUsCalculator() {
  const [homePrice, setHomePrice] = useState<number>(380000);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(10);
  const [termYears, setTermYears] = useState<number>(30);
  const [interestRate, setInterestRate] = useState<number>(6.5);
  const [propertyTaxAnnual, setPropertyTaxAnnual] = useState<number>(4500);
  const [homeInsuranceAnnual, setHomeInsuranceAnnual] = useState<number>(1800);
  const [hoaMonthly, setHoaMonthly] = useState<number>(120);

  const result = useMemo(() => {
    const price = Math.min(5000000, Math.max(50000, Number.isFinite(homePrice) ? homePrice : 380000));
    const downPct = Math.min(80, Math.max(0, Number.isFinite(downPaymentPct) ? downPaymentPct : 10));
    const years = Math.min(40, Math.max(5, Number.isFinite(termYears) ? termYears : 30));
    const rate = Math.max(0, Number.isFinite(interestRate) ? interestRate : 6.5);

    const downPaymentAmount = price * (downPct / 100);
    const loanAmount = Math.max(0, price - downPaymentAmount);
    const months = years * 12;
    const r = rate / 100 / 12;

    const monthlyPI = r === 0 ? loanAmount / months : (loanAmount * r) / (1 - Math.pow(1 + r, -months));
    const monthlyTax = Math.max(0, propertyTaxAnnual || 0) / 12;
    const monthlyIns = Math.max(0, homeInsuranceAnnual || 0) / 12;
    const monthlyHoa = Math.max(0, hoaMonthly || 0);
    // PMI estándar ~0.65% anual sobre préstamo si down payment < 20%
    const hasPmi = downPct < 20 && loanAmount > 0;
    const monthlyPmi = hasPmi ? (loanAmount * 0.0065) / 12 : 0;

    const totalMonthly = monthlyPI + monthlyTax + monthlyIns + monthlyHoa + monthlyPmi;
    const totalInterest = Math.max(0, monthlyPI * months - loanAmount);
    const recommendedGrossIncomeMonthly = totalMonthly / 0.28; // Regla 28% front-end DTI

    return {
      price,
      downPct,
      downPaymentAmount,
      loanAmount,
      years,
      monthlyPI,
      monthlyTax,
      monthlyIns,
      monthlyHoa,
      monthlyPmi,
      hasPmi,
      totalMonthly,
      totalInterest,
      recommendedGrossIncomeMonthly,
    };
  }, [homePrice, downPaymentPct, termYears, interestRate, propertyTaxAnnual, homeInsuranceAnnual, hoaMonthly]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="editorial-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <label for="us-home-price" class="text-sm font-semibold text-[#14181F]">
              Precio de la vivienda (USD)
            </label>
            <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">
              {formatCurrency(result.price)}
            </span>
          </div>
          <input
            id="us-home-price"
            type="number"
            min={50000}
            max={5000000}
            step={5000}
            value={homePrice}
            onInput={(e) => setHomePrice(Number((e.target as HTMLInputElement).value))}
            class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
          />
          <input
            type="range"
            min={50000}
            max={1200000}
            step={5000}
            value={Math.min(1200000, Math.max(50000, homePrice || 50000))}
            onInput={(e) => setHomePrice(Number((e.target as HTMLInputElement).value))}
            class="fintech-slider mt-2 w-full"
            aria-label="Deslizador de precio de vivienda"
          />
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label for="us-down-pct" class="block text-xs font-semibold text-[#14181F]">
              Down payment (%)
            </label>
            <input
              id="us-down-pct"
              type="number"
              min={0}
              max={80}
              step={1}
              value={downPaymentPct}
              onInput={(e) => setDownPaymentPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label for="us-term-years" class="block text-xs font-semibold text-[#14181F]">
              Plazo (años)
            </label>
            <input
              id="us-term-years"
              type="number"
              min={5}
              max={40}
              step={5}
              value={termYears}
              onInput={(e) => setTermYears(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label for="us-mortgage-rate" class="block text-xs font-semibold text-[#14181F]">
              Tasa APR (%)
            </label>
            <input
              id="us-mortgage-rate"
              type="number"
              min={1}
              max={15}
              step={0.1}
              value={interestRate}
              onInput={(e) => setInterestRate(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3">
          <div>
            <label for="us-prop-tax" class="block text-xs font-semibold text-[#14181F]">
              Property Tax/año ($)
            </label>
            <input
              id="us-prop-tax"
              type="number"
              min={0}
              max={50000}
              step={100}
              value={propertyTaxAnnual}
              onInput={(e) => setPropertyTaxAnnual(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label for="us-home-ins" class="block text-xs font-semibold text-[#14181F]">
              Seguro/año ($)
            </label>
            <input
              id="us-home-ins"
              type="number"
              min={0}
              max={20000}
              step={50}
              value={homeInsuranceAnnual}
              onInput={(e) => setHomeInsuranceAnnual(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label for="us-hoa" class="block text-xs font-semibold text-[#14181F]">
              HOA/mes ($)
            </label>
            <input
              id="us-hoa"
              type="number"
              min={0}
              max={5000}
              step={10}
              value={hoaMonthly}
              onInput={(e) => setHoaMonthly(Number((e.target as HTMLInputElement).value))}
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
              Pago mensual total estimado (PITI + HOA{result.hasPmi ? ' + PMI' : ''})
            </span>
            <span class="font-mono rounded-full border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1 text-xs font-semibold text-[#14181F] tabular-nums">
              Préstamo: {formatCurrency(result.loanAmount)}
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-[#4B5563]">Mensualidad total estimada</p>
              <p
                data-primary-value="true"
                class="font-mono mt-1 text-3xl font-semibold tracking-tight text-[#163A5F] tabular-nums sm:text-4xl"
              >
                {formatCurrency(result.totalMonthly)}/mes
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-[#4B5563]">Ingreso bruto sugerido (28% DTI)</p>
              <p class="font-mono text-xl font-semibold text-[#1F6E4A] tabular-nums">
                {formatCurrency(result.recommendedGrossIncomeMonthly)}/mes
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Desglose mensual del pago hipotecario"
            formatValue={formatCurrency}
            segments={[
              { label: 'Principal & Interest', value: result.monthlyPI, color: 'bg-[#163A5F]' },
              { label: 'Property Tax + Insurance', value: result.monthlyTax + result.monthlyIns, color: 'bg-[#1F6E4A]' },
              { label: 'HOA + PMI', value: result.monthlyHoa + result.monthlyPmi, color: 'bg-[#B45309]' },
            ]}
          />

          <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">Principal + Interest</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#14181F] tabular-nums">
                {formatCurrency(result.monthlyPI)}
              </p>
            </div>
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">Taxes + Insurance</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#1F6E4A] tabular-nums">
                {formatCurrency(result.monthlyTax + result.monthlyIns)}
              </p>
            </div>
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">PMI {result.hasPmi ? '(<20%)' : '(Exento)'}</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#9F1239] tabular-nums">
                {formatCurrency(result.monthlyPmi)}
              </p>
            </div>
            <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
              <p class="text-[11px] text-[#4B5563]">Intereses {result.years} años</p>
              <p class="font-mono mt-1 text-sm font-semibold text-[#163A5F] tabular-nums">
                {formatCurrency(result.totalInterest)}
              </p>
            </div>
          </div>
        </div>

        <EvolutionChart
          title="Amortización acumulada por hitos (Capital vs. Interés)"
          principalLabel="Capital amortizado"
          interestLabel="Intereses pagados"
          principalColor="#163A5F"
          interestColor="#B45309"
          formatValue={formatCurrency}
          data={[1, 5, 10, 15, 20, 25, 30]
            .filter((y) => y <= result.years)
            .map((yr) => {
              const r = Math.max(0, interestRate) / 100 / 12;
              const n = result.years * 12;
              const m = yr * 12;
              const pi =
                r > 0
                  ? (result.loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
                  : result.loanAmount / n;
              let bal = result.loanAmount;
              let intPaid = 0;
              for (let i = 0; i < m; i++) {
                const intM = bal * r;
                intPaid += intM;
                bal = Math.max(0, bal - (pi - intM));
              }
              return {
                label: `Año ${yr}`,
                principal: Math.max(0, result.loanAmount - bal),
                interest: intPaid,
              };
            })}
        />
      </div>
    </div>
  );
}
