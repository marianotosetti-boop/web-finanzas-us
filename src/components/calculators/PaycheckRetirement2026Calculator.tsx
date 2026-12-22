import { useEffect, useMemo, useState } from 'preact/hooks';
import BreakdownBar from '../charts/BreakdownBar';
import ReportExportButtons from './ReportExportButtons';
import { formatCurrency, formatCurrencyCompact, formatPercent } from '../../utils/formatters';
import {
  getSearchParams,
  readNumberParam,
  readStringParam,
  syncUrlParams,
} from '../../utils/urlSync';
import {
  PAY_PERIODS_MAP,
  simulatePaycheck2026,
  US_STATES_2026,
  US_TAX_2026,
  type FilingStatus2026,
  type PayFrequency,
} from '../../utils/usTax2026';
import type { ClientReportPayload } from '../../utils/clientReportExport';

const STATE_CODES = US_STATES_2026.map((s) => s.code);
const FILING_STATUSES: readonly FilingStatus2026[] = ['single', 'married_joint'];
const PAY_FREQUENCIES: readonly PayFrequency[] = [
  'biweekly',
  'semimonthly',
  'monthly',
  'weekly',
  'annual',
];
const NO_TAX_COMPARE_CODES = ['TX', 'FL', 'WA'] as const;

export default function PaycheckRetirement2026Calculator() {
  const [grossAnnual, setGrossAnnual] = useState<number>(85000);
  const [stateCode, setStateCode] = useState<string>('CA');
  const [filingStatus, setFilingStatus] = useState<FilingStatus2026>('single');
  const [payFrequency, setPayFrequency] = useState<PayFrequency>('biweekly');
  const [k401Percent, setK401Percent] = useState<number>(8);
  const [traditionalIraAnnual, setTraditionalIraAnnual] = useState<number>(3000);
  const [hsaAnnual, setHsaAnnual] = useState<number>(2200);
  const [otherPreTaxAnnual, setOtherPreTaxAnnual] = useState<number>(1800);

  useEffect(() => {
    const params = getSearchParams();
    if (!params || Array.from(params.keys()).length === 0) return;
    setGrossAnnual(readNumberParam(params, 'gross', 10000, 2000000, 85000));
    const st = params.get('state')?.toUpperCase();
    if (st && STATE_CODES.includes(st)) setStateCode(st);
    setFilingStatus(readStringParam(params, 'status', FILING_STATUSES, 'single'));
    setPayFrequency(readStringParam(params, 'freq', PAY_FREQUENCIES, 'biweekly'));
    setK401Percent(readNumberParam(params, 'k401', 0, 50, 8));
    setTraditionalIraAnnual(readNumberParam(params, 'ira', 0, 7500, 3000));
    setHsaAnnual(readNumberParam(params, 'hsa', 0, 8750, 2200));
    setOtherPreTaxAnnual(readNumberParam(params, 'other', 0, 30000, 1800));
  }, []);

  useEffect(() => {
    syncUrlParams({
      gross: grossAnnual,
      state: stateCode,
      status: filingStatus,
      freq: payFrequency,
      k401: k401Percent,
      ira: traditionalIraAnnual,
      hsa: hsaAnnual,
      other: otherPreTaxAnnual,
    });
  }, [
    grossAnnual,
    stateCode,
    filingStatus,
    payFrequency,
    k401Percent,
    traditionalIraAnnual,
    hsaAnnual,
    otherPreTaxAnnual,
  ]);

  const sim = useMemo(
    () =>
      simulatePaycheck2026({
        grossAnnual: Number.isFinite(grossAnnual) ? Math.max(5000, grossAnnual) : 85000,
        stateCode,
        filingStatus,
        payFrequency,
        k401Percent,
        traditionalIraAnnual,
        hsaAnnual,
        otherPreTaxAnnual,
      }),
    [
      grossAnnual,
      stateCode,
      filingStatus,
      payFrequency,
      k401Percent,
      traditionalIraAnnual,
      hsaAnnual,
      otherPreTaxAnnual,
    ]
  );

  const noTaxComparison = useMemo(() => {
    return NO_TAX_COMPARE_CODES.map((code) => {
      const alt = simulatePaycheck2026({
        grossAnnual: sim.grossAnnual,
        stateCode: code,
        filingStatus,
        payFrequency,
        k401Percent,
        traditionalIraAnnual,
        hsaAnnual,
        otherPreTaxAnnual,
      });
      return {
        code,
        name: alt.stateInfo.name,
        stateTax: alt.stateTax,
        netPerPaycheck: alt.netPerPaycheck,
        netAnnual: alt.netAnnual,
        diffAnnual: alt.netAnnual - sim.netAnnual,
        diffPerCheck: alt.netPerPaycheck - sim.netPerPaycheck,
      };
    });
  }, [
    sim.grossAnnual,
    sim.netAnnual,
    sim.netPerPaycheck,
    filingStatus,
    payFrequency,
    k401Percent,
    traditionalIraAnnual,
    hsaAnnual,
    otherPreTaxAnnual,
  ]);

  const buildReportPayload = (): ClientReportPayload => {
    const periodInfo = PAY_PERIODS_MAP[payFrequency];
    return {
      filenameBase: `us-paycheck-tax-retirement-2026-${stateCode.toLowerCase()}`,
      reportTitle: 'US Paycheck, Tax & Retirement Impact Report (2026)',
      reportSubtitle: `${sim.stateInfo.name} (${stateCode}) | ${
        filingStatus === 'married_joint' ? 'Married Filing Jointly' : 'Single'
      } | ${periodInfo.label}`,
      parameters: [
        { label: 'Salario Bruto Anual (Gross)', value: formatCurrency(sim.grossAnnual) },
        { label: 'Estado de Residencia', value: `${sim.stateInfo.name} (${stateCode})` },
        {
          label: 'Filing Status (IRS 2026)',
          value: filingStatus === 'married_joint' ? 'Married Filing Jointly' : 'Single',
        },
        { label: 'Frecuencia de Pago', value: periodInfo.label },
        {
          label: 'Aporte 401(k) Pre-Tax',
          value: `${formatPercent(k401Percent)} (${formatCurrency(sim.k401Annual)}/año)`,
        },
        { label: 'Traditional IRA Pre-Tax', value: `${formatCurrency(sim.iraAnnual)}/año` },
        { label: 'Health Savings Account (HSA)', value: `${formatCurrency(sim.hsaAnnual)}/año` },
        { label: 'Otras Deducciones Pre-Tax', value: `${formatCurrency(sim.otherPreTaxAnnual)}/año` },
      ],
      highlights: [
        {
          label: `Net Pay (${periodInfo.shortLabel})`,
          value: formatCurrency(sim.netPerPaycheck),
        },
        { label: 'Net Pay Anual (Take-Home)', value: formatCurrency(sim.netAnnual) },
        { label: 'Ahorro Retiro + Pre-Tax Total', value: formatCurrency(sim.totalPreTaxRetirementAndBenefits) },
        { label: 'Impuestos Totales (Fed+State+FICA)', value: formatCurrency(sim.totalTaxes) },
        {
          label: 'Tasa Efectiva Total de Impuestos',
          value: formatPercent(sim.effectiveTotalTaxRatePct),
        },
        {
          label: 'Impuestos Ahorrados hoy (Pre-Tax)',
          value: formatCurrency(sim.annualTaxSavingsFromPreTax),
        },
      ],
      tables: [
        {
          heading: 'Desglose Completo de Salario, Impuestos y Aportes Pre-Tax (USD)',
          headers: ['Concepto', 'Por Paycheck', 'Anual (USD)', '% del Bruto'],
          rows: [
            [
              'Salario Bruto (Gross Pay)',
              formatCurrency(sim.grossPerPaycheck),
              formatCurrency(sim.grossAnnual),
              '100.00%',
            ],
            [
              'Aporte 401(k) Pre-Tax',
              formatCurrency(sim.k401Annual / sim.periodsPerYear),
              formatCurrency(sim.k401Annual),
              formatPercent((sim.k401Annual / sim.grossAnnual) * 100),
            ],
            [
              'Traditional IRA + HSA + Otros Pre-Tax',
              formatCurrency((sim.iraAnnual + sim.hsaAnnual + sim.otherPreTaxAnnual) / sim.periodsPerYear),
              formatCurrency(sim.iraAnnual + sim.hsaAnnual + sim.otherPreTaxAnnual),
              formatPercent(
                ((sim.iraAnnual + sim.hsaAnnual + sim.otherPreTaxAnnual) / sim.grossAnnual) * 100
              ),
            ],
            [
              'Federal Income Tax (IRS 2026)',
              formatCurrency(sim.federalTax / sim.periodsPerYear),
              formatCurrency(sim.federalTax),
              formatPercent((sim.federalTax / sim.grossAnnual) * 100),
            ],
            [
              `State Income Tax (${stateCode})`,
              formatCurrency(sim.stateTax / sim.periodsPerYear),
              formatCurrency(sim.stateTax),
              formatPercent((sim.stateTax / sim.grossAnnual) * 100),
            ],
            [
              'FICA (Social Security + Medicare)',
              formatCurrency(sim.totalFicaTax / sim.periodsPerYear),
              formatCurrency(sim.totalFicaTax),
              formatPercent((sim.totalFicaTax / sim.grossAnnual) * 100),
            ],
            [
              'Net Pay / Take-Home Pay',
              formatCurrency(sim.netPerPaycheck),
              formatCurrency(sim.netAnnual),
              formatPercent((sim.netAnnual / sim.grossAnnual) * 100),
            ],
          ],
        },
        {
          heading: 'Comparativa Automática en 3 Estados Sin State Income Tax (TX, FL, WA)',
          headers: ['Estado (0% State Tax)', 'Neto / Paycheck', 'Neto Anual', 'Ventaja vs. Estado Actual'],
          rows: noTaxComparison.map((row) => [
            `${row.name} (${row.code})`,
            formatCurrency(row.netPerPaycheck),
            formatCurrency(row.netAnnual),
            row.diffAnnual >= 0
              ? `+${formatCurrency(row.diffAnnual)}/año`
              : `${formatCurrency(row.diffAnnual)}/año`,
          ]),
        },
      ],
      verdictNote:
        sim.totalPreTaxRetirementAndBenefits > 0
          ? `Al aportar ${formatCurrency(sim.totalPreTaxRetirementAndBenefits)} pre-tax al año, reduces tu factura fiscal en ${formatCurrency(sim.annualTaxSavingsFromPreTax)}/año.`
          : 'Aumenta tus aportes pre-tax (401k, IRA o HSA) para reducir tu ingreso gravable federal y estatal 2026.',
    };
  };

  const periodMeta = PAY_PERIODS_MAP[payFrequency];
  const k401Limit = US_TAX_2026.contributionLimits.k401.electiveDeferralLimit;
  const iraLimit = US_TAX_2026.contributionLimits.ira.annualLimit;
  const hsaFamilyLimit = US_TAX_2026.contributionLimits.hsa.familyLimit;
  const hsaSelfLimit = US_TAX_2026.contributionLimits.hsa.selfOnlyLimit;

  return (
    <div class="space-y-6">
      <div class="grid gap-6 lg:grid-cols-12">
        {/* PANEL DE INPUTS */}
        <div class="editorial-card space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div class="border-b border-[#E5E2DA] pb-3">
            <span class="text-[11px] font-bold tracking-wider text-[#163A5F] uppercase">
              1. Ingresos y Perfil Fiscal IRS 2026
            </span>
          </div>

          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="pay26-gross" class="text-sm font-semibold text-[#14181F]">
                Salario bruto anual (Gross Salary)
              </label>
              <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">
                {formatCurrencyCompact(sim.grossAnnual)}/año
              </span>
            </div>
            <input
              id="pay26-gross"
              type="number"
              min={5000}
              max={2000000}
              step={1000}
              value={grossAnnual}
              onInput={(e) => setGrossAnnual(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
            <input
              type="range"
              min={20000}
              max={350000}
              step={2500}
              value={Math.min(350000, Math.max(20000, sim.grossAnnual))}
              onInput={(e) => setGrossAnnual(Number((e.target as HTMLInputElement).value))}
              class="fintech-slider mt-2 w-full"
              aria-label="Deslizador de salario bruto anual"
            />
          </div>

          <div>
            <label for="pay26-state" class="block text-xs font-semibold text-[#14181F]">
              Estado de residencia (50 estados + DC)
            </label>
            <select
              id="pay26-state"
              value={stateCode}
              onChange={(e) => setStateCode((e.target as HTMLSelectElement).value)}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2.5 text-xs font-semibold text-[#14181F] focus:border-[#163A5F] focus:bg-white focus:outline-none"
            >
              {US_STATES_2026.map((st) => (
                <option key={st.code} value={st.code}>
                  {st.name} ({st.code}) —{' '}
                  {st.type === 'none'
                    ? '0% State Income Tax'
                    : st.type === 'flat'
                      ? `Flat ${(st.topMarginalRate * 100).toFixed(2)}%`
                      : `Progresivo hasta ${(st.topMarginalRate * 100).toFixed(2)}%`}
                </option>
              ))}
            </select>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <span class="block text-xs font-semibold text-[#14181F]">Filing Status (IRS)</span>
              <div class="mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilingStatus('single')}
                  class={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    filingStatus === 'single'
                      ? 'border-[#163A5F] bg-[#163A5F] text-white'
                      : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                  }`}
                >
                  Single
                </button>
                <button
                  type="button"
                  onClick={() => setFilingStatus('married_joint')}
                  class={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    filingStatus === 'married_joint'
                      ? 'border-[#163A5F] bg-[#163A5F] text-white'
                      : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                  }`}
                >
                  Married Joint
                </button>
              </div>
            </div>

            <div>
              <label for="pay26-freq" class="block text-xs font-semibold text-[#14181F]">
                Frecuencia de pago
              </label>
              <select
                id="pay26-freq"
                value={payFrequency}
                onChange={(e) => setPayFrequency((e.target as HTMLSelectElement).value as PayFrequency)}
                class="mt-1.5 w-full rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-2 text-xs font-semibold text-[#14181F] focus:border-[#163A5F] focus:bg-white focus:outline-none"
              >
                {PAY_FREQUENCIES.map((freq) => (
                  <option key={freq} value={freq}>
                    {PAY_PERIODS_MAP[freq].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div class="border-t border-[#E5E2DA] pt-4">
            <span class="text-[11px] font-bold tracking-wider text-[#163A5F] uppercase">
              2. Aportes Pre-Tax (Reducen tu Impuesto Hoy)
            </span>
          </div>

          {/* 401(k) Slider */}
          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="pay26-401k" class="text-xs font-semibold text-[#14181F]">
                401(k) / 403(b) Pre-Tax (% del sueldo)
              </label>
              <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">
                {k401Percent}% · {formatCurrencyCompact(sim.k401Annual)}/año
              </span>
            </div>
            <div class="mt-1.5 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={35}
                step={0.5}
                value={Math.min(35, Math.max(0, k401Percent))}
                onInput={(e) => setK401Percent(Number((e.target as HTMLInputElement).value))}
                class="fintech-slider flex-1"
                aria-label="Porcentaje de aporte a 401(k)"
              />
              <input
                id="pay26-401k"
                type="number"
                min={0}
                max={50}
                step={0.5}
                value={k401Percent}
                onInput={(e) => setK401Percent(Number((e.target as HTMLInputElement).value))}
                class="w-20 rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1.5 text-right text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>
            <p class="mt-1 text-[11px] text-[#4B5563]">
              Tope IRS 2026 empleado: <strong class="font-mono text-[#14181F]">{formatCurrencyCompact(k401Limit)}</strong>
              {sim.k401CappedWarning && (
                <span class="ml-1 font-semibold text-[#B45309]">(Limitado al tope anual IRS)</span>
              )}
            </p>
          </div>

          {/* HSA Slider */}
          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="pay26-hsa" class="text-xs font-semibold text-[#14181F]">
                Aporte anual HSA (Exento de IRS + FICA)
              </label>
              <span class="font-mono text-xs font-semibold text-[#1F6E4A] tabular-nums">
                {formatCurrencyCompact(sim.hsaAnnual)}/año
              </span>
            </div>
            <div class="mt-1.5 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={hsaFamilyLimit}
                step={100}
                value={Math.min(hsaFamilyLimit, Math.max(0, hsaAnnual))}
                onInput={(e) => setHsaAnnual(Number((e.target as HTMLInputElement).value))}
                class="fintech-slider flex-1"
                aria-label="Aporte anual a HSA"
              />
              <input
                id="pay26-hsa"
                type="number"
                min={0}
                max={hsaFamilyLimit}
                step={100}
                value={hsaAnnual}
                onInput={(e) => setHsaAnnual(Number((e.target as HTMLInputElement).value))}
                class="w-24 rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1.5 text-right text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>
            <div class="mt-1 flex items-center justify-between text-[11px] text-[#4B5563]">
              <span>
                Topes 2026: Self <span class="font-mono">{formatCurrencyCompact(hsaSelfLimit)}</span> · Family{' '}
                <span class="font-mono">{formatCurrencyCompact(hsaFamilyLimit)}</span>
              </span>
              <button
                type="button"
                onClick={() => setHsaAnnual(hsaSelfLimit)}
                class="cursor-pointer font-semibold text-[#163A5F] hover:underline"
              >
                Max Self
              </button>
            </div>
          </div>

          {/* Traditional IRA Slider */}
          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="pay26-ira" class="text-xs font-semibold text-[#14181F]">
                Traditional IRA deducible ($/año)
              </label>
              <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">
                {formatCurrencyCompact(sim.iraAnnual)}/año
              </span>
            </div>
            <div class="mt-1.5 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={iraLimit}
                step={250}
                value={Math.min(iraLimit, Math.max(0, traditionalIraAnnual))}
                onInput={(e) => setTraditionalIraAnnual(Number((e.target as HTMLInputElement).value))}
                class="fintech-slider flex-1"
                aria-label="Aporte anual a Traditional IRA"
              />
              <input
                id="pay26-ira"
                type="number"
                min={0}
                max={iraLimit}
                step={250}
                value={traditionalIraAnnual}
                onInput={(e) => setTraditionalIraAnnual(Number((e.target as HTMLInputElement).value))}
                class="w-24 rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1.5 text-right text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>
            <div class="mt-1 flex items-center justify-between text-[11px] text-[#4B5563]">
              <span>Tope IRS 2026 IRA: <span class="font-mono">{formatCurrencyCompact(iraLimit)}</span></span>
              <button
                type="button"
                onClick={() => setTraditionalIraAnnual(iraLimit)}
                class="cursor-pointer font-semibold text-[#163A5F] hover:underline"
              >
                Max IRA
              </button>
            </div>
          </div>

          {/* Other pre-tax deductions */}
          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="pay26-other" class="text-xs font-semibold text-[#14181F]">
                Otras deducciones pre-tax (Salud / FSA / Dental)
              </label>
              <span class="font-mono text-xs font-semibold text-[#14181F] tabular-nums">
                {formatCurrencyCompact(sim.otherPreTaxAnnual)}/año
              </span>
            </div>
            <div class="mt-1.5 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={15000}
                step={200}
                value={Math.min(15000, Math.max(0, otherPreTaxAnnual))}
                onInput={(e) => setOtherPreTaxAnnual(Number((e.target as HTMLInputElement).value))}
                class="fintech-slider flex-1"
                aria-label="Otras deducciones pre-tax anuales"
              />
              <input
                id="pay26-other"
                type="number"
                min={0}
                max={30000}
                step={100}
                value={otherPreTaxAnnual}
                onInput={(e) => setOtherPreTaxAnnual(Number((e.target as HTMLInputElement).value))}
                class="w-24 rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1.5 text-right text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* PANEL DE RESULTADOS */}
        <div class="space-y-6 lg:col-span-7">
          <div
            data-result-panel="true"
            class="editorial-card rounded-2xl border-t-4 border-t-[#163A5F] p-5 sm:p-6"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-semibold tracking-wider text-[#163A5F] uppercase">
                Take-Home Pay · {sim.stateInfo.name} ({stateCode}) · {periodMeta.shortLabel}
              </span>
              <span class="font-mono rounded-full border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1 text-xs font-semibold text-[#14181F] tabular-nums">
                Impuesto efectivo total: {formatPercent(sim.effectiveTotalTaxRatePct)}
              </span>
            </div>

            <div class="mt-4 flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p class="text-xs text-[#4B5563]">Sueldo neto en mano ({periodMeta.label})</p>
                <p
                  data-primary-value="true"
                  class="font-mono mt-1 text-3xl font-semibold tracking-tight text-[#163A5F] tabular-nums sm:text-4xl"
                >
                  {formatCurrency(sim.netPerPaycheck)}
                </p>
              </div>
              <div class="text-left sm:text-right">
                <p class="text-xs text-[#4B5563]">Ingreso neto anual en cuenta</p>
                <p class="font-mono text-xl font-semibold text-[#1F6E4A] tabular-nums">
                  {formatCurrency(sim.netAnnual)}/año
                </p>
              </div>
            </div>

            {/* Banner dinámico del efecto escudo fiscal Pre-Tax */}
            <div class="mt-4 rounded-xl border border-[#D4E7DC] bg-[#ECF5F0] px-4 py-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-xs font-bold text-[#1F6E4A]">
                  Escudo Fiscal Pre-Tax Activo (401k + IRA + HSA)
                </p>
                <span class="font-mono rounded-full border border-[#D4E7DC] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1F6E4A] tabular-nums">
                  Ahorras {formatCurrency(sim.annualTaxSavingsFromPreTax)}/año en impuestos
                </span>
              </div>
              <p class="mt-1 text-xs leading-relaxed text-[#4B5563]">
                Guardas{' '}
                <strong class="font-mono text-[#14181F] tabular-nums">
                  {formatCurrency(sim.totalPreTaxRetirementAndBenefits)}/año
                </strong>{' '}
                para tu patrimonio/salud, pero tu sueldo neto anual solo disminuye{' '}
                <strong class="font-mono text-[#163A5F] tabular-nums">
                  {formatCurrency(sim.netPayDropVsZeroPreTax)}
                </strong>{' '}
                (<span class="font-mono">{formatCurrency(sim.netPayDropVsZeroPreTax / sim.periodsPerYear)}</span> por paycheck).
              </p>
            </div>

            <BreakdownBar
              title="Desglose de tu salario bruto anual (2026)"
              formatValue={formatCurrencyCompact}
              segments={[
                { label: 'Net Pay', value: sim.netAnnual, color: 'bg-[#163A5F]' },
                { label: 'Federal Tax', value: sim.federalTax, color: 'bg-[#B45309]' },
                { label: 'State Tax', value: sim.stateTax, color: 'bg-[#9F1239]' },
                { label: 'FICA', value: sim.totalFicaTax, color: 'bg-[#64748B]' },
                {
                  label: 'Retirement & Pre-Tax',
                  value: sim.totalPreTaxRetirementAndBenefits,
                  color: 'bg-[#1F6E4A]',
                },
              ]}
            />

            <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
                <p class="text-[11px] text-[#4B5563]">
                  Federal Tax ({Math.round(sim.federalMarginalRate * 100)}% marg.)
                </p>
                <p class="font-mono mt-1 text-sm font-semibold text-[#163A5F] tabular-nums">
                  -{formatCurrencyCompact(sim.federalTax)}
                </p>
                <p class="font-mono text-[10px] text-[#4B5563] tabular-nums">
                  -{formatCurrency(sim.federalTax / sim.periodsPerYear)}/paga
                </p>
              </div>

              <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
                <p class="text-[11px] text-[#4B5563]">State Tax ({stateCode})</p>
                <p class="font-mono mt-1 text-sm font-semibold text-[#9F1239] tabular-nums">
                  -{formatCurrencyCompact(sim.stateTax)}
                </p>
                <p class="font-mono text-[10px] text-[#4B5563] tabular-nums">
                  -{formatCurrency(sim.stateTax / sim.periodsPerYear)}/paga
                </p>
              </div>

              <div class="rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] p-3">
                <p class="text-[11px] text-[#4B5563]">FICA (SS + Medicare)</p>
                <p class="font-mono mt-1 text-sm font-semibold text-[#14181F] tabular-nums">
                  -{formatCurrencyCompact(sim.totalFicaTax)}
                </p>
                <p class="font-mono text-[10px] text-[#4B5563] tabular-nums">
                  -{formatCurrency(sim.totalFicaTax / sim.periodsPerYear)}/paga
                </p>
              </div>

              <div class="rounded-xl border border-[#D4E7DC] bg-[#ECF5F0] p-3">
                <p class="text-[11px] text-[#1F6E4A]">Ahorro Pre-Tax</p>
                <p class="font-mono mt-1 text-sm font-semibold text-[#1F6E4A] tabular-nums">
                  +{formatCurrencyCompact(sim.totalPreTaxRetirementAndBenefits)}
                </p>
                <p class="font-mono text-[10px] text-[#4B5563] tabular-nums">
                  {formatCurrency(sim.totalPreTaxRetirementAndBenefits / sim.periodsPerYear)}/paga
                </p>
              </div>
            </div>
          </div>

          {/* TABLA COMPARATIVA AUTOMÁTICA: 3 ESTADOS SIN IMPUESTO ESTATAL */}
          <div class="editorial-card rounded-2xl p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="text-[11px] font-bold tracking-wider text-[#163A5F] uppercase">
                  Exploración Geográfica · 0% State Income Tax
                </span>
                <h3 class="mt-0.5 text-base font-bold text-[#14181F]">
                  Tu mismo sueldo de <span class="font-mono">{formatCurrencyCompact(sim.grossAnnual)}</span> en 3 estados sin impuesto estatal
                </h3>
              </div>
              {sim.stateTax > 0 ? (
                <span class="font-mono rounded-full border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1 text-xs font-semibold text-[#163A5F] tabular-nums">
                  Hasta +{formatCurrencyCompact(sim.stateTax)}/año extra
                </span>
              ) : (
                <span class="rounded-full border border-[#D4E7DC] bg-[#ECF5F0] px-2.5 py-1 text-xs font-semibold text-[#1F6E4A]">
                  Ya resides en un estado con 0% State Tax
                </span>
              )}
            </div>

            <div class="mt-4 overflow-x-auto rounded-xl border border-[#E5E2DA]">
              <table class="w-full text-left text-xs sm:text-sm">
                <thead class="border-b border-[#E5E2DA] bg-[#F1EFEA] text-[11px] font-semibold text-[#14181F] uppercase">
                  <tr>
                    <th class="px-3.5 py-3">Estado</th>
                    <th class="px-3.5 py-3">Neto ({periodMeta.shortLabel})</th>
                    <th class="px-3.5 py-3">Neto Anual</th>
                    <th class="px-3.5 py-3">Diferencia vs. {stateCode}</th>
                    <th class="no-print px-3.5 py-3 text-right">Simular</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E5E2DA]">
                  <tr class="bg-[#F7F6F2]">
                    <td class="px-3.5 py-3 font-bold text-[#14181F]">
                      {sim.stateInfo.name} ({stateCode}) · Actual
                    </td>
                    <td class="font-mono px-3.5 py-3 font-semibold text-[#14181F] tabular-nums">
                      {formatCurrency(sim.netPerPaycheck)}
                    </td>
                    <td class="font-mono px-3.5 py-3 font-semibold text-[#14181F] tabular-nums">
                      {formatCurrency(sim.netAnnual)}
                    </td>
                    <td class="px-3.5 py-3 text-xs text-[#4B5563]">Estado actual</td>
                    <td class="no-print px-3.5 py-3 text-right text-xs font-semibold text-[#4B5563]">
                      Activo
                    </td>
                  </tr>
                  {noTaxComparison.map((row) => (
                    <tr key={row.code} class="transition-colors hover:bg-[#F1EFEA]/70">
                      <td class="px-3.5 py-3 font-bold text-[#14181F]">
                        {row.name} ({row.code})
                        <span class="ml-1.5 rounded bg-[#ECF5F0] px-1.5 py-0.5 text-[10px] font-bold text-[#1F6E4A]">
                          0%
                        </span>
                      </td>
                      <td class="font-mono px-3.5 py-3 font-semibold text-[#163A5F] tabular-nums">
                        {formatCurrency(row.netPerPaycheck)}
                      </td>
                      <td class="font-mono px-3.5 py-3 font-semibold text-[#14181F] tabular-nums">
                        {formatCurrency(row.netAnnual)}
                      </td>
                      <td class="font-mono px-3.5 py-3 font-semibold text-[#1F6E4A] tabular-nums">
                        {row.diffAnnual > 0
                          ? `+${formatCurrency(row.diffAnnual)}/año`
                          : '$0.00/año'}
                      </td>
                      <td class="no-print px-3.5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setStateCode(row.code)}
                          class="cursor-pointer rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-2.5 py-1 text-xs font-semibold text-[#163A5F] transition-colors hover:border-[#163A5F] hover:bg-[#163A5F] hover:text-white"
                        >
                          Elegir {row.code}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* BARRA DE EXPORTACIÓN DIRECTA CLIENT-SIDE (T-04) */}
      <ReportExportButtons getPayload={buildReportPayload} />
    </div>
  );
}
