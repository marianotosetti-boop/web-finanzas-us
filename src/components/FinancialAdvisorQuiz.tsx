import { useEffect, useMemo, useState } from 'preact/hooks';
import { formatCurrency } from '../utils/formatters';

type GoalId = 'ahorros' | 'tarjetas' | 'deudas' | 'retiro';
type HorizonId = 'corto' | 'medio' | 'largo';
type PriorityId = 'seguridad' | 'rendimiento' | 'cuota';
type AffiliateCat = 'hysa' | 'credit-cards' | 'mortgage' | 'investing';

interface AmountRange {
  id: string;
  label: string;
  sublabel: string;
  value: number;
}

const GOAL_OPTIONS: { id: GoalId; title: string; desc: string }[] = [
  {
    id: 'ahorros',
    title: 'Hacer crecer mis ahorros en USD',
    desc: 'Comparar cuentas HYSA online (4%+ APY FDIC) y CDs frente al banco tradicional.',
  },
  {
    id: 'tarjetas',
    title: 'Construir crédito o conseguir mejor tarjeta',
    desc: 'Subir puntaje FICO, elegir tarjetas sin Annual Fee o ganar Cash Back.',
  },
  {
    id: 'deudas',
    title: 'Comprar casa, auto o salir de deudas APR',
    desc: 'Simular hipoteca PITI/PMI, Auto Loan o liquidar tarjetas con Avalancha.',
  },
  {
    id: 'retiro',
    title: 'Planificar mi retiro (Roth IRA / 401k / S&P 500)',
    desc: 'Aprovechar el employer match, Roth IRA libre de impuestos e interés compuesto.',
  },
];

const AMOUNT_OPTIONS: AmountRange[] = [
  { id: 'r1', label: 'Menos de $5,000 USD', sublabel: 'Fondo inicial o deuda pequeña', value: 3000 },
  { id: 'r2', label: '$5,000 – $25,000 USD', sublabel: 'Fondo de emergencia o down payment auto', value: 15000 },
  { id: 'r3', label: '$25,000 – $75,000 USD', sublabel: 'Ahorro sólido o salario anual medio', value: 45000 },
  { id: 'r4', label: 'Más de $75,000 USD', sublabel: 'Patrimonio amplio o compra de vivienda', value: 90000 },
];

const HORIZON_OPTIONS: { id: HorizonId; title: string; desc: string }[] = [
  { id: 'corto', title: 'Menos de 1 año', desc: 'Liquidez inmediata ACH y protección FDIC hasta $250,000.' },
  { id: 'medio', title: '1 a 5 años', desc: 'Down payment de casa/carro o liquidación de tarjetas APR.' },
  { id: 'largo', title: 'Más de 5 años', desc: 'Hipoteca a 30 años, Roth IRA, 401(k) o ETFs del S&P 500.' },
];

const PRIORITY_OPTIONS: { id: PriorityId; title: string; desc: string }[] = [
  { id: 'seguridad', title: 'Máxima seguridad y liquidez', desc: 'Seguro federal FDIC/NCUA y acceso diario.' },
  { id: 'rendimiento', title: 'Máximo rendimiento o ahorro', desc: 'Optimizar APY, employer match o reducir intereses APR.' },
  { id: 'cuota', title: 'Cuota mensual baja', desc: 'Mantener tus pagos debajo del 28% DTI.' },
];

interface Recommendation {
  headline: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  calculatorHref: string;
  calculatorLabel: string;
  guideHref: string;
  guideLabel: string;
  affiliateCategory: AffiliateCat;
}

function buildRecommendation(
  goal: GoalId,
  amount: number,
  horizon: HorizonId,
  priority: PriorityId
): Recommendation {
  const months = horizon === 'corto' ? 6 : horizon === 'medio' ? 24 : 36;
  const years = horizon === 'corto' ? 5 : horizon === 'medio' ? 10 : 25;

  if (goal === 'ahorros') {
    const apy = priority === 'seguridad' ? 4.25 : 4.5;
    const gain = amount * (apy / 100) * (months / 12);
    return {
      headline: 'Mueve tu reserva a una cuenta HYSA asegurada por la FDIC (4.25%–4.50% APY)',
      summary: `Con ${formatCurrency(amount)} a ${months} meses, salir de una cuenta bancaria al 0.45% APY te permite ganar hasta 10 veces más intereses con disponibilidad diaria.`,
      metricLabel: `Intereses estimados (${months} meses)`,
      metricValue: `+${formatCurrency(gain)}`,
      secondaryLabel: 'APY referencial',
      secondaryValue: `${apy.toFixed(2)}%`,
      calculatorHref: `/calculadora-hysa-cds?monto=${amount}&plazo=${months}&tasa=${apy}`,
      calculatorLabel: 'Abrir Calculadora HYSA y CDs',
      guideHref: '/guias/mejores-cuentas-hysa-usa',
      guideLabel: 'Leer guía: Cuentas HYSA en EE. UU.',
      affiliateCategory: 'hysa',
    };
  }

  if (goal === 'tarjetas') {
    if (horizon === 'corto' || amount < 10000) {
      return {
        headline: 'Construye puntaje FICO con utilización menor al 10% y $0 Annual Fee',
        summary: 'Reportar pagos puntuales a Equifax, Experian y TransUnion manteniendo tu saldo por debajo del 10% del límite acelera tu acceso a mejores tasas en EE. UU.',
        metricLabel: 'Utilización ideal recomendada',
        metricValue: '< 10%',
        secondaryLabel: 'Cuota anual objetivo',
        secondaryValue: '$0 Annual Fee',
        calculatorHref: `/calculadora-deuda-tarjetas-apr?monto=${amount}`,
        calculatorLabel: 'Simular Plan de Tarjetas APR',
        guideHref: '/guias/como-construir-credito-desde-cero-usa',
        guideLabel: 'Leer guía: Construir crédito en EE. UU.',
        affiliateCategory: 'credit-cards',
      };
    }
    return {
      headline: 'Elimina intereses del 22%–29% APR atacando primero la tarjeta más cara',
      summary: `Para saldos alrededor de ${formatCurrency(amount)}, aplicar el Método Avalancha recorta años de intereses compuestos y mejora tu FICO Score.`,
      metricLabel: 'Meta de pago acelerado',
      metricValue: `${formatCurrency(Math.max(300, Math.round(amount * 0.05)))}/mes`,
      secondaryLabel: 'APR promedio de mercado',
      secondaryValue: '22.4% – 28.9%',
      calculatorHref: `/calculadora-deuda-tarjetas-apr?monto=${amount}`,
      calculatorLabel: 'Simular Avalancha vs. Bola de Nieve',
      guideHref: '/guias/como-salir-deudas-tarjetas-apr-usa',
      guideLabel: 'Leer guía: Salir de deudas APR',
      affiliateCategory: 'credit-cards',
    };
  }

  if (goal === 'deudas') {
    if (horizon === 'largo' || amount >= 40000) {
      const homePrice = Math.max(amount * 5, 350000);
      const rate = 6.5;
      const monthlyPI = (homePrice * 0.85 * (rate / 100 / 12)) / (1 - Math.pow(1 + rate / 100 / 12, -30 * 12));
      return {
        headline: 'Evalúa hipoteca Convencional vs. FHA manteniendo PITI bajo el 28% DTI',
        summary: `Con un down payment cercano a ${formatCurrency(amount)}, calcula Principal, Interés, Property Tax, Seguro, HOA y si aplica PMI antes de pedir un Loan Estimate.`,
        metricLabel: 'Pago P&I referencial (30 años)',
        metricValue: `${formatCurrency(monthlyPI)}/mes`,
        secondaryLabel: 'Precio vivienda ref.',
        secondaryValue: formatCurrency(homePrice),
        calculatorHref: `/simulador-hipoteca-usa?monto=${homePrice}&plazo=30&tasa=${rate}`,
        calculatorLabel: 'Abrir Simulador de Hipoteca USA',
        guideHref: '/guias/hipoteca-fha-vs-convencional-usa',
        guideLabel: 'Leer guía: FHA vs. Convencional',
        affiliateCategory: 'mortgage',
      };
    }

    return {
      headline: 'Ataca primero tu deuda de mayor APR o compara financiación de auto a 48 meses',
      summary: `Para un importe de ${formatCurrency(amount)}, evitar plazos excesivos de 72 meses en Auto Loans o aplicar el Método Avalancha protege tu flujo mensual.`,
      metricLabel: 'Importe simulado',
      metricValue: formatCurrency(amount),
      secondaryLabel: 'Horizonte recomendado',
      secondaryValue: '36 – 48 meses',
      calculatorHref: `/calculadora-prestamo-auto?monto=${Math.min(amount, 45000)}&plazo=48&tasa=6.2`,
      calculatorLabel: 'Abrir Calculadora de Auto Loan',
      guideHref: '/guias/como-salir-deudas-tarjetas-apr-usa',
      guideLabel: 'Leer guía de deudas y crédito',
      affiliateCategory: 'mortgage',
    };
  }

  // 'retiro'
  const monthlySave = Math.max(400, Math.round(amount * 0.015));
  const projected = (amount + monthlySave * 12 * years) * 1.9;
  return {
    headline: 'Captura 100% de tu 401(k) Match y maximiza tu Roth IRA libre de impuestos',
    summary: `Invertir ${formatCurrency(monthlySave)}/mes en ETFs indexados del S&P 500 durante ${years} años multiplica tu retiro aprovechando ventajas fiscales del IRS.`,
    metricLabel: `Patrimonio estimado (${years} años)`,
    metricValue: formatCurrency(projected),
    secondaryLabel: 'Aporte mensual sugerido',
    secondaryValue: `${formatCurrency(monthlySave)}/mes`,
    calculatorHref: `/simulador-retiro-roth-ira-401k?monto=${amount}&tasa=8.0`,
    calculatorLabel: 'Abrir Simulador Roth IRA y 401(k)',
    guideHref: '/guias/roth-ira-vs-401k-employer-match',
    guideLabel: 'Leer guía: Roth IRA vs. 401(k)',
    affiliateCategory: 'investing',
  };
}

export default function FinancialAdvisorQuiz() {
  const [step, setStep] = useState<number>(1);
  const [goal, setGoal] = useState<GoalId>('ahorros');
  const [amount, setAmount] = useState<number>(15000);
  const [horizon, setHorizon] = useState<HorizonId>('medio');
  const [priority, setPriority] = useState<PriorityId>('rendimiento');

  const isCompleted = step > 4;
  const progressPct = isCompleted ? 100 : (step / 4) * 100;

  const recommendation = useMemo(
    () => buildRecommendation(goal, amount, horizon, priority),
    [goal, amount, horizon, priority]
  );

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('focofinanciero:quiz-result', {
        detail: {
          completed: isCompleted,
          category: recommendation.affiliateCategory,
        },
      })
    );
  }, [isCompleted, recommendation.affiliateCategory]);

  return (
    <div class="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-8">
      <div class="mb-6">
        <div class="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>{isCompleted ? 'Diagnóstico completado' : `Paso ${step} de 4`}</span>
          <span class="tabular-nums text-indigo-700">{Math.round(progressPct)}%</span>
        </div>
        <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            class="h-full rounded-full bg-indigo-600 transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {step === 1 && (
        <div>
          <h2 class="font-display text-xl font-bold text-[#0B1528] sm:text-2xl">
            1. ¿Cuál es tu principal objetivo financiero en EE. UU. hoy?
          </h2>
          <p class="mt-1 text-sm text-slate-500">
            Personalizaremos la calculadora en dólares (USD), los parámetros sugeridos y la guía ideal.
          </p>
          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            {GOAL_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setGoal(item.id);
                  setStep(2);
                }}
                class={`cursor-pointer rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-sm ${
                  goal === item.id ? 'border-indigo-500 bg-indigo-50/50' : 'border-[#E2E8F0] bg-slate-50/50'
                }`}
              >
                <p class="text-sm font-bold text-[#0B1528]">{item.title}</p>
                <p class="mt-1 text-xs leading-relaxed text-slate-500">{item.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2 class="font-display text-xl font-bold text-[#0B1528] sm:text-2xl">
            2. ¿Qué monto en USD manejas para esta meta?
          </h2>
          <p class="mt-1 text-sm text-slate-500">
            Usaremos este rango como referencia inicial en dólares estadounidenses.
          </p>
          <div class="mt-5 grid gap-3 sm:grid-cols-2">
            {AMOUNT_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAmount(item.value);
                  setStep(3);
                }}
                class={`cursor-pointer rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-sm ${
                  amount === item.value ? 'border-indigo-500 bg-indigo-50/50' : 'border-[#E2E8F0] bg-slate-50/50'
                }`}
              >
                <p class="font-display text-base font-extrabold text-[#0B1528] tabular-nums">{item.label}</p>
                <p class="mt-1 text-xs text-slate-500">{item.sublabel}</p>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(1)} class="mt-5 cursor-pointer text-xs font-semibold text-slate-500 hover:text-[#0B1528]">
            ← Volver al paso anterior
          </button>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2 class="font-display text-xl font-bold text-[#0B1528] sm:text-2xl">
            3. ¿En qué horizonte de tiempo planeas lograrlo?
          </h2>
          <div class="mt-5 grid gap-3 sm:grid-cols-3">
            {HORIZON_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setHorizon(item.id);
                  setStep(4);
                }}
                class={`cursor-pointer rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-sm ${
                  horizon === item.id ? 'border-indigo-500 bg-indigo-50/50' : 'border-[#E2E8F0] bg-slate-50/50'
                }`}
              >
                <p class="text-sm font-bold text-[#0B1528]">{item.title}</p>
                <p class="mt-1 text-xs leading-relaxed text-slate-500">{item.desc}</p>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(2)} class="mt-5 cursor-pointer text-xs font-semibold text-slate-500 hover:text-[#0B1528]">
            ← Volver al paso anterior
          </button>
        </div>
      )}

      {step === 4 && (
        <div>
          <h2 class="font-display text-xl font-bold text-[#0B1528] sm:text-2xl">
            4. ¿Qué prioridad pesa más en tu decisión?
          </h2>
          <div class="mt-5 grid gap-3 sm:grid-cols-3">
            {PRIORITY_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPriority(item.id);
                  setStep(5);
                }}
                class={`cursor-pointer rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-sm ${
                  priority === item.id ? 'border-indigo-500 bg-indigo-50/50' : 'border-[#E2E8F0] bg-slate-50/50'
                }`}
              >
                <p class="text-sm font-bold text-[#0B1528]">{item.title}</p>
                <p class="mt-1 text-xs leading-relaxed text-slate-500">{item.desc}</p>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(3)} class="mt-5 cursor-pointer text-xs font-semibold text-slate-500 hover:text-[#0B1528]">
            ← Volver al paso anterior
          </button>
        </div>
      )}

      {isCompleted && (
        <div class="space-y-6">
          <div class="rounded-2xl border border-slate-800 bg-[#0B1528] p-6 text-white shadow-sm">
            <span class="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase ring-1 ring-amber-400/30">
              Plan de Acción Personalizado (US)
            </span>
            <h2 class="font-display mt-3 text-xl font-extrabold text-white sm:text-2xl">
              {recommendation.headline}
            </h2>
            <p class="mt-2 text-sm leading-relaxed text-slate-300">
              {recommendation.summary}
            </p>

            <div class="mt-5 grid gap-3 border-t border-slate-800 pt-5 sm:grid-cols-2">
              <div class="rounded-xl bg-slate-800/80 p-4">
                <p class="text-[11px] text-slate-400">{recommendation.metricLabel}</p>
                <p class="font-display mt-1 text-2xl font-extrabold text-amber-400 tabular-nums sm:text-3xl">
                  {recommendation.metricValue}
                </p>
              </div>
              <div class="rounded-xl bg-slate-800/80 p-4">
                <p class="text-[11px] text-slate-400">{recommendation.secondaryLabel}</p>
                <p class="font-display mt-1 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                  {recommendation.secondaryValue}
                </p>
              </div>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
              <a
                href={recommendation.calculatorHref}
                class="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-[#0B1528] shadow-xs transition hover:bg-amber-400"
              >
                {recommendation.calculatorLabel}
                <span aria-hidden="true">→</span>
              </a>
              <a
                href={recommendation.guideHref}
                class="inline-flex items-center rounded-xl border border-slate-700 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                {recommendation.guideLabel}
              </a>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <p class="text-xs text-slate-500">¿Quieres probar otro escenario u objetivo?</p>
            <button
              type="button"
              onClick={() => setStep(1)}
              class="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1528] transition hover:bg-slate-100"
            >
              Reiniciar diagnóstico
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
