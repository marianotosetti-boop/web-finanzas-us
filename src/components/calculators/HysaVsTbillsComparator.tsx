import { useEffect, useMemo, useState } from 'preact/hooks';
import BreakdownBar, { ComparisonBars } from '../charts/BreakdownBar';
import ReportExportButtons from './ReportExportButtons';
import { formatCurrency, formatCurrencyCompact, formatPercent } from '../../utils/formatters';
import {
  getSearchParams,
  readNumberParam,
  readStringParam,
  syncUrlParams,
} from '../../utils/urlSync';
import {
  computeFederalIncomeTax2026,
  computeStateIncomeTax2026,
  US_STATES_2026,
  type FilingStatus2026,
} from '../../utils/usTax2026';
import type { ClientReportPayload } from '../../utils/clientReportExport';

type TermMonthsOption = 3 | 6 | 12;

const STATE_CODES = US_STATES_2026.map((s) => s.code);
const FILING_STATUSES: readonly FilingStatus2026[] = ['single', 'married_joint'];
const TERM_OPTIONS: readonly TermMonthsOption[] = [3, 6, 12];

export default function HysaVsTbillsComparator() {
  const [investmentAmount, setInvestmentAmount] = useState<number>(50000);
  const [termMonths, setTermMonths] = useState<TermMonthsOption>(12);
  const [hysaApy, setHysaApy] = useState<number>(4.35);
  const [tbillYield, setTbillYield] = useState<number>(4.45);
  const [stateCode, setStateCode] = useState<string>('CA');
  const [filingStatus, setFilingStatus] = useState<FilingStatus2026>('single');
  const [annualIncome, setAnnualIncome] = useState<number>(105000);
  const [localTaxPct, setLocalTaxPct] = useState<number>(0);

  useEffect(() => {
    const params = getSearchParams();
    if (!params || Array.from(params.keys()).length === 0) return;
    setInvestmentAmount(readNumberParam(params, 'monto', 500, 10000000, 50000));
    const rawTerm = readNumberParam(params, 'plazo', 3, 12, 12);
    if (rawTerm === 3 || rawTerm === 6 || rawTerm === 12) setTermMonths(rawTerm);
    setHysaApy(readNumberParam(params, 'hysa', 0, 15, 4.35));
    setTbillYield(readNumberParam(params, 'tbill', 0, 15, 4.45));
    const st = params.get('state')?.toUpperCase();
    if (st && STATE_CODES.includes(st)) setStateCode(st);
    setFilingStatus(readStringParam(params, 'status', FILING_STATUSES, 'single'));
    setAnnualIncome(readNumberParam(params, 'income', 10000, 5000000, 105000));
    setLocalTaxPct(readNumberParam(params, 'local', 0, 6, 0));
  }, []);

  useEffect(() => {
    syncUrlParams({
      monto: investmentAmount,
      plazo: termMonths,
      hysa: hysaApy,
      tbill: tbillYield,
      state: stateCode,
      status: filingStatus,
      income: annualIncome,
      local: localTaxPct,
    });
  }, [
    investmentAmount,
    termMonths,
    hysaApy,
    tbillYield,
    stateCode,
    filingStatus,
    annualIncome,
    localTaxPct,
  ]);

  const calc = useMemo(() => {
    const P = Math.max(500, Number.isFinite(investmentAmount) ? investmentAmount : 50000);
    const months = termMonths;
    const yearFraction = months / 12;
    const rHysa = Math.max(0, Number.isFinite(hysaApy) ? hysaApy : 0) / 100;
    const rTbill = Math.max(0, Number.isFinite(tbillYield) ? tbillYield : 0) / 100;
    const inc = Math.max(0, Number.isFinite(annualIncome) ? annualIncome : 95000);
    const localRate = Math.max(0, Math.min(0.1, (Number.isFinite(localTaxPct) ? localTaxPct : 0) / 100));

    const fedInfo = computeFederalIncomeTax2026(inc, filingStatus);
    const stInfo = computeStateIncomeTax2026(inc, stateCode, filingStatus);

    const fedMarginal = fedInfo.marginalRate;
    const stateMarginal = stInfo.marginalStateRate;
    const combinedStateLocalRate = stateMarginal + localRate;
    const combinedHysaTaxRate = Math.min(0.95, fedMarginal + combinedStateLocalRate);

    // Rendimiento bruto en el plazo elegido (capitalización efectiva anualizada)
    const hysaGross = P * (Math.pow(1 + rHysa, yearFraction) - 1);
    const tbillGross = P * (Math.pow(1 + rTbill, yearFraction) - 1);

    // Impuestos HYSA (Federal + State + Local)
    const hysaFedTax = hysaGross * fedMarginal;
    const hysaStateLocalTax = hysaGross * combinedStateLocalRate;
    const hysaTotalTax = hysaFedTax + hysaStateLocalTax;
    const hysaNet = Math.max(0, hysaGross - hysaTotalTax);

    // Impuestos T-Bill (Federal únicamente; 100% exento de State & Local bajo 31 U.S.C. § 3124)
    const tbillFedTax = tbillGross * fedMarginal;
    const tbillStateLocalTax = 0;
    const tbillStateTaxSaved = tbillGross * combinedStateLocalRate;
    const tbillNet = Math.max(0, tbillGross - tbillFedTax);

    // Yields después de impuestos y Tax-Equivalent Yield (TEY)
    const hysaAfterTaxApyPct = rHysa * 100 * (1 - combinedHysaTaxRate);
    const tbillAfterTaxYieldPct = rTbill * 100 * (1 - fedMarginal);

    const denom = 1 - combinedHysaTaxRate;
    const taxEquivalentYieldPct =
      denom > 0.01 ? (rTbill * 100 * (1 - fedMarginal)) / denom : rTbill * 100;

    const netDiffDollars = tbillNet - hysaNet;
    const winner: 'tbill' | 'hysa' | 'tie' =
      Math.abs(netDiffDollars) < 0.5 ? 'tie' : netDiffDollars > 0 ? 'tbill' : 'hysa';

    return {
      P,
      months,
      stateInfo: stInfo.stateInfo,
      fedMarginal,
      stateMarginal,
      localRate,
      combinedStateLocalRate,
      hysaGross,
      hysaFedTax,
      hysaStateLocalTax,
      hysaTotalTax,
      hysaNet,
      hysaAfterTaxApyPct,
      tbillGross,
      tbillFedTax,
      tbillStateLocalTax,
      tbillStateTaxSaved,
      tbillNet,
      tbillAfterTaxYieldPct,
      taxEquivalentYieldPct,
      netDiffDollars,
      winner,
    };
  }, [
    investmentAmount,
    termMonths,
    hysaApy,
    tbillYield,
    stateCode,
    filingStatus,
    annualIncome,
    localTaxPct,
  ]);

  const buildReportPayload = (): ClientReportPayload => {
    const winnerText =
      calc.winner === 'tbill'
        ? `US Treasury Bills superan a la HYSA por +${formatCurrency(Math.abs(calc.netDiffDollars))} netos en ${calc.months} meses.`
        : calc.winner === 'hysa'
          ? `La cuenta HYSA supera a los T-Bills por +${formatCurrency(Math.abs(calc.netDiffDollars))} netos en ${calc.months} meses.`
          : 'Empate técnico en rendimiento neto después de impuestos entre ambos instrumentos.';

    return {
      filenameBase: `hysa-vs-tbills-after-tax-2026-${stateCode.toLowerCase()}`,
      reportTitle: 'After-Tax HYSA vs. US Treasury Bills Comparison (2026)',
      reportSubtitle: `${calc.stateInfo.name} (${stateCode}) | Capital: ${formatCurrency(calc.P)} | Plazo: ${calc.months} meses`,
      parameters: [
        { label: 'Capital a Invertir (USD)', value: formatCurrency(calc.P) },
        { label: 'Plazo de Inversión', value: `${calc.months} meses` },
        { label: 'HYSA / CD APY Bruto', value: formatPercent(hysaApy) },
        { label: 'US Treasury Bill Yield Bruto', value: formatPercent(tbillYield) },
        { label: 'Estado de Residencia', value: `${calc.stateInfo.name} (${stateCode})` },
        {
          label: 'Filing Status / Ingreso Anual',
          value: `${filingStatus === 'married_joint' ? 'Married Joint' : 'Single'} (${formatCurrencyCompact(annualIncome)})`,
        },
        {
          label: 'Tramo Marginal Federal IRS 2026',
          value: formatPercent(calc.fedMarginal * 100),
        },
        {
          label: 'Tasa Marginal Estatal + Local',
          value: formatPercent(calc.combinedStateLocalRate * 100),
        },
      ],
      highlights: [
        { label: 'Ganancia Neta T-Bill (After-Tax)', value: formatCurrency(calc.tbillNet) },
        { label: 'Ganancia Neta HYSA (After-Tax)', value: formatCurrency(calc.hysaNet) },
        {
          label: 'Diferencia Neta en Dólares',
          value: `${calc.netDiffDollars >= 0 ? '+' : ''}${formatCurrency(calc.netDiffDollars)}`,
        },
        {
          label: 'Tax-Equivalent Yield (TEY)',
          value: `${formatPercent(calc.taxEquivalentYieldPct)} APY`,
        },
        {
          label: 'Impuesto Estatal Ahorrado (T-Bill)',
          value: formatCurrency(calc.tbillStateTaxSaved),
        },
      ],
      tables: [
        {
          heading: `Comparación Lado a Lado Después de Impuestos (${calc.months} Meses)`,
          headers: ['Métrica (USD / %)', 'HYSA / CD Bancario', 'US Treasury Bill', 'Ventaja T-Bill'],
          rows: [
            [
              'Tasa Anualizada Bruta',
              formatPercent(hysaApy),
              formatPercent(tbillYield),
              `${tbillYield - hysaApy >= 0 ? '+' : ''}${formatPercent(tbillYield - hysaApy)}`,
            ],
            [
              'Interés Bruto Generado',
              formatCurrency(calc.hysaGross),
              formatCurrency(calc.tbillGross),
              `${calc.tbillGross - calc.hysaGross >= 0 ? '+' : ''}${formatCurrency(calc.tbillGross - calc.hysaGross)}`,
            ],
            [
              `Federal Income Tax (${Math.round(calc.fedMarginal * 100)}%)`,
              `-${formatCurrency(calc.hysaFedTax)}`,
              `-${formatCurrency(calc.tbillFedTax)}`,
              formatCurrency(calc.hysaFedTax - calc.tbillFedTax),
            ],
            [
              `State & Local Tax (${formatPercent(calc.combinedStateLocalRate * 100)})`,
              `-${formatCurrency(calc.hysaStateLocalTax)}`,
              '$0.00 (Exento)',
              `+${formatCurrency(calc.tbillStateTaxSaved)} ahorrados`,
            ],
            [
              'Rendimiento Neto en Bolsillo',
              formatCurrency(calc.hysaNet),
              formatCurrency(calc.tbillNet),
              `${calc.netDiffDollars >= 0 ? '+' : ''}${formatCurrency(calc.netDiffDollars)}`,
            ],
            [
              'Yield Efectivo After-Tax',
              formatPercent(calc.hysaAfterTaxApyPct),
              formatPercent(calc.tbillAfterTaxYieldPct),
              `TEY: ${formatPercent(calc.taxEquivalentYieldPct)}`,
            ],
          ],
        },
      ],
      verdictNote: `${winnerText} Un banco en ${stateCode} necesitaría pagar ${formatPercent(calc.taxEquivalentYieldPct)} APY para igualar este T-Bill.`,
    };
  };

  return (
    <div class="space-y-6">
      <div class="grid gap-6 lg:grid-cols-12">
        {/* PANEL DE INPUTS */}
        <div class="editorial-card space-y-5 rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div class="border-b border-[#E5E2DA] pb-3">
            <span class="text-[11px] font-bold tracking-wider text-[#163A5F] uppercase">
              1. Capital, Plazo y Tasas (HYSA vs. T-Bill)
            </span>
          </div>

          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="tb-amount" class="text-sm font-semibold text-[#14181F]">
                Monto a invertir (USD)
              </label>
              <span class="font-mono text-xs font-semibold text-[#163A5F] tabular-nums">
                {formatCurrencyCompact(calc.P)}
              </span>
            </div>
            <input
              id="tb-amount"
              type="number"
              min={500}
              max={10000000}
              step={1000}
              value={investmentAmount}
              onInput={(e) => setInvestmentAmount(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3.5 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
            />
            <div class="mt-2 flex flex-wrap gap-1.5">
              {[10000, 25000, 50000, 100000, 250000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setInvestmentAmount(preset)}
                  class={`font-mono cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition ${
                    investmentAmount === preset
                      ? 'border-[#163A5F] bg-[#EEF3F8] text-[#163A5F]'
                      : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#4B5563] hover:border-[#163A5F]'
                  }`}
                >
                  {formatCurrencyCompact(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span class="block text-xs font-semibold text-[#14181F]">
              Plazo de comparación (T-Bill Maturity / CD Term)
            </span>
            <div class="mt-1.5 grid grid-cols-3 gap-2">
              {TERM_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTermMonths(m)}
                  class={`cursor-pointer rounded-xl border py-2 text-xs font-semibold transition-colors ${
                    termMonths === m
                      ? 'border-[#163A5F] bg-[#163A5F] text-white'
                      : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
                  }`}
                >
                  {m} meses {m === 3 ? '(13-Wk)' : m === 6 ? '(26-Wk)' : '(52-Wk)'}
                </button>
              ))}
            </div>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label for="tb-hysa-apy" class="block text-xs font-semibold text-[#14181F]">
                APY de HYSA / CD (%)
              </label>
              <input
                id="tb-hysa-apy"
                type="number"
                min={0}
                max={15}
                step={0.05}
                value={hysaApy}
                onInput={(e) => setHysaApy(Number((e.target as HTMLInputElement).value))}
                class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label for="tb-yield" class="block text-xs font-semibold text-[#14181F]">
                Yield de US T-Bill (%)
              </label>
              <input
                id="tb-yield"
                type="number"
                min={0}
                max={15}
                step={0.05}
                value={tbillYield}
                onInput={(e) => setTbillYield(Number((e.target as HTMLInputElement).value))}
                class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-sm font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div class="border-t border-[#E5E2DA] pt-4">
            <span class="text-[11px] font-bold tracking-wider text-[#163A5F] uppercase">
              2. Estado y Tramo Fiscal 2026
            </span>
          </div>

          <div>
            <label for="tb-state" class="block text-xs font-semibold text-[#14181F]">
              Estado de residencia (50 estados + DC)
            </label>
            <select
              id="tb-state"
              value={stateCode}
              onChange={(e) => setStateCode((e.target as HTMLSelectElement).value)}
              class="mt-1.5 w-full rounded-xl border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2.5 text-xs font-semibold text-[#14181F] focus:border-[#163A5F] focus:bg-white focus:outline-none"
            >
              {US_STATES_2026.map((st) => (
                <option key={st.code} value={st.code}>
                  {st.name} ({st.code}) —{' '}
                  {st.type === 'none'
                    ? '0% State Tax'
                    : `Tope ${(st.topMarginalRate * 100).toFixed(2)}%`}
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
              <label for="tb-income" class="block text-xs font-semibold text-[#14181F]">
                Ingreso anual (Tramo IRS)
              </label>
              <input
                id="tb-income"
                type="number"
                min={10000}
                max={5000000}
                step={5000}
                value={annualIncome}
                onInput={(e) => setAnnualIncome(Number((e.target as HTMLInputElement).value))}
                class="mt-1.5 w-full rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-2 text-xs font-semibold text-[#14181F] tabular-nums focus:border-[#163A5F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between gap-2">
              <label for="tb-local" class="text-xs font-semibold text-[#14181F]">
                Impuesto local / municipal opcional (ej. NYC ~3.8%)
              </label>
              <span class="font-mono text-xs font-semibold text-[#14181F] tabular-nums">
                {formatPercent(localTaxPct)}
              </span>
            </div>
            <input
              id="tb-local"
              type="range"
              min={0}
              max={4.5}
              step={0.1}
              value={localTaxPct}
              onInput={(e) => setLocalTaxPct(Number((e.target as HTMLInputElement).value))}
              class="fintech-slider mt-1.5 w-full"
              aria-label="Porcentaje de impuesto local adicional"
            />
            <p class="mt-1 text-[11px] text-[#4B5563]">
              Tramo detectado: <strong class="font-mono text-[#14181F]">{Math.round(calc.fedMarginal * 100)}% Federal</strong> +{' '}
              <strong class="font-mono text-[#14181F]">{formatPercent(calc.combinedStateLocalRate * 100)} Estatal/Local</strong>
            </p>
          </div>
        </div>

        {/* PANEL DE RESULTADOS */}
        <div class="space-y-6 lg:col-span-7">
          <div
            data-result-panel="true"
            class="editorial-card rounded-2xl border-t-4 border-t-[#1F6E4A] p-5 sm:p-6"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-semibold tracking-wider text-[#163A5F] uppercase">
                After-Tax Yield · {calc.stateInfo.name} ({stateCode}) · {calc.months} Meses
              </span>
              <span class="font-mono rounded-full border border-[#D4E7DC] bg-[#ECF5F0] px-2.5 py-1 text-xs font-semibold text-[#1F6E4A] tabular-nums">
                Tax-Equivalent Yield: {formatPercent(calc.taxEquivalentYieldPct)} APY
              </span>
            </div>

            {/* Veredicto dinámico + cifra principal */}
            <div class="mt-4 flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p class="text-xs text-[#4B5563]">
                  {calc.winner === 'hysa'
                    ? 'Rendimiento neto ganador (HYSA / CD)'
                    : 'Rendimiento neto en US Treasury Bills'}
                </p>
                <p
                  data-primary-value="true"
                  class="font-mono mt-1 text-3xl font-semibold tracking-tight text-[#163A5F] tabular-nums sm:text-4xl"
                >
                  {formatCurrency(calc.winner === 'hysa' ? calc.hysaNet : calc.tbillNet)}
                </p>
              </div>
              <div class="text-left sm:text-right">
                <p class="text-xs text-[#4B5563]">Impuesto estatal/local ahorrado en T-Bill</p>
                <p class="font-mono text-xl font-semibold text-[#1F6E4A] tabular-nums">
                  +{formatCurrency(calc.tbillStateTaxSaved)}
                </p>
              </div>
            </div>

            {/* Veredicto en dólares */}
            <div
              class={`mt-4 rounded-xl border px-4 py-3 ${
                calc.winner === 'tbill'
                  ? 'border-[#D4E7DC] bg-[#ECF5F0]'
                  : calc.winner === 'hysa'
                    ? 'border-[#D5DFEA] bg-[#EEF3F8]'
                    : 'border-[#E5E2DA] bg-[#F1EFEA]'
              }`}
            >
              <p class="text-xs font-bold text-[#14181F]">
                {calc.winner === 'tbill' && (
                  <>
                    Veredicto: Los US Treasury Bills te dejan{' '}
                    <span class="font-mono text-[#1F6E4A] tabular-nums">
                      +{formatCurrency(Math.abs(calc.netDiffDollars))} USD netos más
                    </span>{' '}
                    que la HYSA en {calc.months} meses.
                  </>
                )}
                {calc.winner === 'hysa' && (
                  <>
                    Veredicto: La cuenta HYSA / CD supera al T-Bill por{' '}
                    <span class="font-mono text-[#163A5F] tabular-nums">
                      +{formatCurrency(Math.abs(calc.netDiffDollars))} USD netos
                    </span>{' '}
                    en {calc.months} meses.
                  </>
                )}
                {calc.winner === 'tie' && (
                  <>Veredicto: Empate práctico después de impuestos entre ambos instrumentos.</>
                )}
              </p>
              <p class="mt-1 text-xs leading-relaxed text-[#4B5563]">
                En {calc.stateInfo.name} ({stateCode}), una cuenta bancaria HYSA o CD necesitaría pagar{' '}
                <strong class="font-mono text-[#163A5F] tabular-nums">
                  {formatPercent(calc.taxEquivalentYieldPct)} APY
                </strong>{' '}
                para igualar el retorno neto de un T-Bill al <span class="font-mono">{formatPercent(tbillYield)}</span>.
              </p>
            </div>

            <ComparisonBars
              title={`Ganancia neta en tu bolsillo después de impuestos (${calc.months} meses)`}
              formatValue={formatCurrency}
              items={[
                {
                  label: `US Treasury Bill (${formatPercent(tbillYield)} bruto -> ${formatPercent(calc.tbillAfterTaxYieldPct)} neto)`,
                  value: calc.tbillNet,
                  color: 'bg-[#1F6E4A]',
                  caption: 'Exento 100% de impuestos estatales y locales (31 U.S.C. § 3124)',
                },
                {
                  label: `HYSA / CD Bancario (${formatPercent(hysaApy)} bruto -> ${formatPercent(calc.hysaAfterTaxApyPct)} neto)`,
                  value: calc.hysaNet,
                  color: 'bg-[#163A5F]',
                  caption: `Paga ${Math.round(calc.fedMarginal * 100)}% IRS Federal + ${formatPercent(calc.combinedStateLocalRate * 100)} Estatal/Local`,
                },
              ]}
            />

            <BreakdownBar
              title="Adónde va el interés bruto de una HYSA en tu estado"
              formatValue={formatCurrency}
              segments={[
                { label: 'Ganancia Neta HYSA', value: calc.hysaNet, color: 'bg-[#1F6E4A]' },
                { label: 'IRS Federal Tax', value: calc.hysaFedTax, color: 'bg-[#163A5F]' },
                {
                  label: `State/Local Tax (${stateCode})`,
                  value: calc.hysaStateLocalTax,
                  color: 'bg-[#9F1239]',
                },
              ]}
            />
          </div>

          {/* COMPARACIÓN LADO A LADO */}
          <div class="grid gap-4 sm:grid-cols-2">
            <article
              class={`editorial-card rounded-2xl p-5 ${
                calc.winner === 'tbill'
                  ? 'border-[#1F6E4A] ring-2 ring-[#1F6E4A]/15'
                  : ''
              }`}
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold tracking-wider text-[#1F6E4A] uppercase">
                  U.S. Treasury Bills
                </span>
                {calc.winner === 'tbill' && (
                  <span class="rounded-full bg-[#ECF5F0] px-2.5 py-0.5 text-[10px] font-bold text-[#1F6E4A] ring-1 ring-[#D4E7DC]">
                    Ganador Fiscal
                  </span>
                )}
              </div>
              <p class="font-mono mt-2 text-2xl font-semibold text-[#14181F] tabular-nums">
                +{formatCurrency(calc.tbillNet)}
              </p>
              <p class="text-xs text-[#4B5563]">
                Neto después de impuestos (<span class="font-mono">{formatPercent(calc.tbillAfterTaxYieldPct)}</span> efectivo)
              </p>

              <dl class="mt-4 space-y-2 border-t border-[#E5E2DA] pt-3 text-xs tabular-nums">
                <div class="flex justify-between">
                  <dt class="text-[#4B5563]">Interés bruto ({calc.months}m):</dt>
                  <dd class="font-mono font-semibold text-[#14181F]">{formatCurrency(calc.tbillGross)}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#4B5563]">Federal Tax ({Math.round(calc.fedMarginal * 100)}%):</dt>
                  <dd class="font-mono font-semibold text-[#9F1239]">-{formatCurrency(calc.tbillFedTax)}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#4B5563]">State & Local Tax ({stateCode}):</dt>
                  <dd class="font-mono font-bold text-[#1F6E4A]">$0.00 (Exento)</dd>
                </div>
                <div class="flex justify-between border-t border-[#E5E2DA] pt-2">
                  <dt class="font-semibold text-[#14181F]">Tax-Equivalent APY:</dt>
                  <dd class="font-mono font-bold text-[#163A5F]">
                    {formatPercent(calc.taxEquivalentYieldPct)}
                  </dd>
                </div>
              </dl>
            </article>

            <article
              class={`editorial-card rounded-2xl p-5 ${
                calc.winner === 'hysa'
                  ? 'border-[#163A5F] ring-2 ring-[#163A5F]/15'
                  : ''
              }`}
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold tracking-wider text-[#163A5F] uppercase">
                  HYSA / CD (Member FDIC)
                </span>
                {calc.winner === 'hysa' && (
                  <span class="rounded-full bg-[#EEF3F8] px-2.5 py-0.5 text-[10px] font-bold text-[#163A5F] ring-1 ring-[#D5DFEA]">
                    Ganador Neto
                  </span>
                )}
              </div>
              <p class="font-mono mt-2 text-2xl font-semibold text-[#14181F] tabular-nums">
                +{formatCurrency(calc.hysaNet)}
              </p>
              <p class="text-xs text-[#4B5563]">
                Neto después de impuestos (<span class="font-mono">{formatPercent(calc.hysaAfterTaxApyPct)}</span> efectivo)
              </p>

              <dl class="mt-4 space-y-2 border-t border-[#E5E2DA] pt-3 text-xs tabular-nums">
                <div class="flex justify-between">
                  <dt class="text-[#4B5563]">Interés bruto ({calc.months}m):</dt>
                  <dd class="font-mono font-semibold text-[#14181F]">{formatCurrency(calc.hysaGross)}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#4B5563]">Federal Tax ({Math.round(calc.fedMarginal * 100)}%):</dt>
                  <dd class="font-mono font-semibold text-[#9F1239]">-{formatCurrency(calc.hysaFedTax)}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#4B5563]">
                    State/Local ({formatPercent(calc.combinedStateLocalRate * 100)}):
                  </dt>
                  <dd class="font-mono font-semibold text-[#9F1239]">
                    -{formatCurrency(calc.hysaStateLocalTax)}
                  </dd>
                </div>
                <div class="flex justify-between border-t border-[#E5E2DA] pt-2">
                  <dt class="font-semibold text-[#14181F]">Liquidez / Garantía:</dt>
                  <dd class="font-semibold text-[#4B5563]">ACH Diario · FDIC $250k</dd>
                </div>
              </dl>
            </article>
          </div>
        </div>
      </div>

      {/* BARRA DE EXPORTACIÓN DIRECTA CLIENT-SIDE (T-04) */}
      <ReportExportButtons getPayload={buildReportPayload} />
    </div>
  );
}
