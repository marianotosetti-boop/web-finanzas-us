// Fuente única de verdad fiscal 2026: src/data/us-tax-2026.json
// Revisión programada: enero 2027 con tablas oficiales IRS y SSA.
import taxData from '../data/us-tax-2026.json';

export type FilingStatus2026 = 'single' | 'married_joint';
export type PayFrequency = 'biweekly' | 'semimonthly' | 'monthly' | 'weekly' | 'annual';
export type HsaCoverage = 'self' | 'family';

export interface StateTaxInfo {
  code: string;
  name: string;
  type: 'none' | 'flat' | 'graduated';
  stdDeductionSingle: number;
  stdDeductionMarried: number;
  topMarginalRate: number;
  bracketsSingle: { max: number | null; rate: number }[];
}

export const US_TAX_2026 = taxData;
export const US_STATES_2026: StateTaxInfo[] = taxData.states as StateTaxInfo[];

export const PAY_PERIODS_MAP: Record<PayFrequency, { periods: number; label: string; shortLabel: string }> = {
  biweekly: { periods: 26, label: 'Biweekly (26 pagas/año)', shortLabel: 'Biweekly' },
  semimonthly: { periods: 24, label: 'Semi-Monthly (24 pagas/año)', shortLabel: 'Semi-Monthly' },
  monthly: { periods: 12, label: 'Monthly (12 pagas/año)', shortLabel: 'Monthly' },
  weekly: { periods: 52, label: 'Weekly (52 pagas/año)', shortLabel: 'Weekly' },
  annual: { periods: 1, label: 'Annual (1 pago/año)', shortLabel: 'Anual' },
};

export function getStateByCode(code: string): StateTaxInfo {
  return US_STATES_2026.find((s) => s.code === code) ?? US_STATES_2026.find((s) => s.code === 'CA')!;
}

export function computeFederalIncomeTax2026(
  adjustedGrossIncome: number,
  status: FilingStatus2026
): {
  standardDeduction: number;
  taxableIncome: number;
  federalTax: number;
  marginalRate: number;
} {
  const stdDeduction = taxData.federal.standardDeduction[status];
  const taxableIncome = Math.max(0, adjustedGrossIncome - stdDeduction);
  const brackets = taxData.federal.brackets[status];

  let federalTax = 0;
  let marginalRate = brackets[0].rate;

  for (const b of brackets) {
    const min = b.min;
    const max = b.max ?? Infinity;
    if (taxableIncome > min) {
      const slice = Math.min(taxableIncome, max) - min;
      federalTax += slice * b.rate;
      marginalRate = b.rate;
    }
  }

  return {
    standardDeduction: stdDeduction,
    taxableIncome,
    federalTax,
    marginalRate,
  };
}

export function computeFicaTax2026(
  grossSalary: number,
  section125PreTaxDeductions: number,
  status: FilingStatus2026
): {
  ficaTaxableWages: number;
  socialSecurityTax: number;
  medicareBaseTax: number;
  additionalMedicareTax: number;
  totalFicaTax: number;
} {
  // 401(k) e IRA tradicional no reducen salarios sujetos a FICA, pero HSA por nómina y beneficios Sec. 125 sí.
  const ficaWages = Math.max(0, grossSalary - Math.max(0, section125PreTaxDeductions));
  const ssCap = taxData.fica.socialSecurityWageBaseCap;
  const socialSecurityTax = Math.min(ficaWages, ssCap) * taxData.fica.socialSecurityRate;
  const medicareBaseTax = ficaWages * taxData.fica.medicareRate;

  const addThreshold = taxData.fica.additionalMedicareThreshold[status];
  const additionalMedicareTax =
    Math.max(0, ficaWages - addThreshold) * taxData.fica.additionalMedicareRate;

  return {
    ficaTaxableWages: ficaWages,
    socialSecurityTax,
    medicareBaseTax,
    additionalMedicareTax,
    totalFicaTax: socialSecurityTax + medicareBaseTax + additionalMedicareTax,
  };
}

export function computeStateIncomeTax2026(
  adjustedGrossIncome: number,
  stateCode: string,
  status: FilingStatus2026
): {
  stateInfo: StateTaxInfo;
  stateTaxableIncome: number;
  stateTax: number;
  marginalStateRate: number;
} {
  const stateInfo = getStateByCode(stateCode);
  if (stateInfo.type === 'none' || stateInfo.topMarginalRate === 0) {
    return {
      stateInfo,
      stateTaxableIncome: 0,
      stateTax: 0,
      marginalStateRate: 0,
    };
  }

  const stdDed =
    status === 'married_joint' ? stateInfo.stdDeductionMarried : stateInfo.stdDeductionSingle;
  const stateTaxableIncome = Math.max(0, adjustedGrossIncome - stdDed);

  if (stateInfo.type === 'flat') {
    const rate = stateInfo.topMarginalRate;
    return {
      stateInfo,
      stateTaxableIncome,
      stateTax: stateTaxableIncome * rate,
      marginalStateRate: stateTaxableIncome > 0 ? rate : rate,
    };
  }

  // Escala progresiva: para Married Filing Jointly duplicamos umbrales de tramos inferiores (salvo tramos millonarios > $500k)
  const multiplier = status === 'married_joint' ? 2 : 1;
  let stateTax = 0;
  let prev = 0;
  let marginalStateRate = stateInfo.bracketsSingle[0]?.rate ?? 0;

  for (const b of stateInfo.bracketsSingle) {
    const rawMax = b.max;
    const scaledMax =
      rawMax === null
        ? Infinity
        : rawMax >= 500000
          ? rawMax
          : rawMax * multiplier;

    if (stateTaxableIncome > prev) {
      const slice = Math.min(stateTaxableIncome, scaledMax) - prev;
      if (slice > 0) {
        stateTax += slice * b.rate;
        marginalStateRate = b.rate;
      }
    }
    prev = Math.max(prev, scaledMax);
    if (prev === Infinity) break;
  }

  return {
    stateInfo,
    stateTaxableIncome,
    stateTax,
    marginalStateRate,
  };
}

export interface PaycheckSimulationInput {
  grossAnnual: number;
  stateCode: string;
  filingStatus: FilingStatus2026;
  payFrequency: PayFrequency;
  k401Percent: number;
  traditionalIraAnnual: number;
  hsaAnnual: number;
  otherPreTaxAnnual: number;
}

export interface PaycheckSimulationOutput {
  grossAnnual: number;
  stateInfo: StateTaxInfo;
  periodsPerYear: number;
  k401Annual: number;
  k401CappedWarning: boolean;
  iraAnnual: number;
  hsaAnnual: number;
  otherPreTaxAnnual: number;
  totalPreTaxRetirementAndBenefits: number;
  adjustedGrossIncome: number;
  federalTaxableIncome: number;
  federalTax: number;
  federalMarginalRate: number;
  stateTax: number;
  stateMarginalRate: number;
  socialSecurityTax: number;
  medicareTax: number;
  totalFicaTax: number;
  totalTaxes: number;
  netAnnual: number;
  netPerPaycheck: number;
  grossPerPaycheck: number;
  effectiveTotalTaxRatePct: number;
  // Comparación contra escenario con $0 aportes pre-tax
  baselineTotalTaxes: number;
  annualTaxSavingsFromPreTax: number;
  netPayDropVsZeroPreTax: number;
}

export function simulatePaycheck2026(input: PaycheckSimulationInput): PaycheckSimulationOutput {
  const gross = Math.max(0, input.grossAnnual);
  const k401Max = taxData.contributionLimits.k401.electiveDeferralLimit;
  const iraMax = taxData.contributionLimits.ira.annualLimit;
  const hsaMax = taxData.contributionLimits.hsa.familyLimit;

  const raw401k = gross * (Math.max(0, input.k401Percent) / 100);
  const k401CappedWarning = raw401k > k401Max;
  const k401Annual = Math.min(gross, Math.min(raw401k, k401Max));

  const remainingAfter401k = Math.max(0, gross - k401Annual);
  const iraAnnual = Math.min(remainingAfter401k, Math.min(Math.max(0, input.traditionalIraAnnual), iraMax));

  const remainingAfterIra = Math.max(0, remainingAfter401k - iraAnnual);
  const hsaAnnual = Math.min(remainingAfterIra, Math.min(Math.max(0, input.hsaAnnual), hsaMax));

  const remainingAfterHsa = Math.max(0, remainingAfterIra - hsaAnnual);
  const otherPreTaxAnnual = Math.min(remainingAfterHsa, Math.max(0, input.otherPreTaxAnnual));

  const totalPreTax = k401Annual + iraAnnual + hsaAnnual + otherPreTaxAnnual;
  const agi = Math.max(0, gross - totalPreTax);

  const fed = computeFederalIncomeTax2026(agi, input.filingStatus);
  const st = computeStateIncomeTax2026(agi, input.stateCode, input.filingStatus);
  const fica = computeFicaTax2026(gross, hsaAnnual + otherPreTaxAnnual, input.filingStatus);

  const totalTaxes = fed.federalTax + st.stateTax + fica.totalFicaTax;
  const netAnnual = Math.max(0, gross - totalPreTax - totalTaxes);
  const periodsPerYear = PAY_PERIODS_MAP[input.payFrequency].periods;

  // Baseline sin deducciones pre-tax para medir el ahorro fiscal exacto
  const baseFed = computeFederalIncomeTax2026(gross, input.filingStatus);
  const baseSt = computeStateIncomeTax2026(gross, input.stateCode, input.filingStatus);
  const baseFica = computeFicaTax2026(gross, 0, input.filingStatus);
  const baselineTotalTaxes = baseFed.federalTax + baseSt.stateTax + baseFica.totalFicaTax;
  const baselineNetAnnual = Math.max(0, gross - baselineTotalTaxes);

  return {
    grossAnnual: gross,
    stateInfo: st.stateInfo,
    periodsPerYear,
    k401Annual,
    k401CappedWarning,
    iraAnnual,
    hsaAnnual,
    otherPreTaxAnnual,
    totalPreTaxRetirementAndBenefits: totalPreTax,
    adjustedGrossIncome: agi,
    federalTaxableIncome: fed.taxableIncome,
    federalTax: fed.federalTax,
    federalMarginalRate: fed.marginalRate,
    stateTax: st.stateTax,
    stateMarginalRate: st.marginalStateRate,
    socialSecurityTax: fica.socialSecurityTax,
    medicareTax: fica.medicareBaseTax + fica.additionalMedicareTax,
    totalFicaTax: fica.totalFicaTax,
    totalTaxes,
    netAnnual,
    netPerPaycheck: netAnnual / periodsPerYear,
    grossPerPaycheck: gross / periodsPerYear,
    effectiveTotalTaxRatePct: gross > 0 ? (totalTaxes / gross) * 100 : 0,
    baselineTotalTaxes,
    annualTaxSavingsFromPreTax: Math.max(0, baselineTotalTaxes - totalTaxes),
    netPayDropVsZeroPreTax: Math.max(0, baselineNetAnnual - netAnnual),
  };
}
