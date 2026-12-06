import { useMemo, useState } from 'preact/hooks';
import BreakdownBar from '../charts/BreakdownBar';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export default function RothIra401kCalculator() {
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(65);
  const [currentBalance, setCurrentBalance] = useState<number>(20000);
  const [annualSalary, setAnnualSalary] = useState<number>(70000);
  const [employeeContribPct, setEmployeeContribPct] = useState<number>(6);
  const [employerMatchPct, setEmployerMatchPct] = useState<number>(4);
  const [rothMonthly, setRothMonthly] = useState<number>(500);
  const [annualReturnPct, setAnnualReturnPct] = useState<number>(8.0);

  const result = useMemo(() => {
    const ageNow = Math.min(75, Math.max(18, Number.isFinite(currentAge) ? currentAge : 30));
    const ageRet = Math.min(80, Math.max(ageNow + 1, Number.isFinite(retirementAge) ? retirementAge : 65));
    const years = ageRet - ageNow;
    const months = years * 12;

    const startBal = Math.max(0, Number.isFinite(currentBalance) ? currentBalance : 0);
    const salary = Math.max(0, Number.isFinite(annualSalary) ? annualSalary : 0);
    const empMonthly = (salary * (Math.max(0, employeeContribPct) / 100)) / 12;
    const matchMonthly = (salary * (Math.min(Math.max(0, employeeContribPct), Math.max(0, employerMatchPct)) / 100)) / 12;
    const rothM = Math.max(0, Number.isFinite(rothMonthly) ? rothMonthly : 0);
    const monthlyRate = Math.max(0, annualReturnPct) / 100 / 12;

    let bal = startBal;
    let totalEmployee = startBal;
    let totalEmployerMatch = 0;

    for (let m = 0; m < months; m++) {
      bal = bal * (1 + monthlyRate) + empMonthly + matchMonthly + rothM;
      totalEmployee += empMonthly + rothM;
      totalEmployerMatch += matchMonthly;
    }

    const totalGrowth = Math.max(0, bal - totalEmployee - totalEmployerMatch);
    const safeWithdrawalMonthly4Pct = (bal * 0.04) / 12;

    return {
      ageRet,
      years,
      startBal,
      totalEmployeeOnly: totalEmployee - startBal,
      totalEmployerMatch,
      totalGrowth,
      finalBalance: bal,
      safeWithdrawalMonthly4Pct,
    };
  }, [currentAge, retirementAge, currentBalance, annualSalary, employeeContribPct, employerMatchPct, rothMonthly, annualReturnPct]);

  return (
    <div class="grid gap-6 lg:grid-cols-12">
      <div class="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="ret-age-now" class="block text-xs font-semibold text-[#0B1528]">Edad actual</label>
            <input
              id="ret-age-now"
              type="number"
              min={18}
              max={75}
              value={currentAge}
              onInput={(e) => setCurrentAge(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="ret-age-target" class="block text-xs font-semibold text-[#0B1528]">Edad de retiro</label>
            <input
              id="ret-age-target"
              type="number"
              min={40}
              max={80}
              value={retirementAge}
              onInput={(e) => setRetirementAge(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="ret-balance" class="block text-xs font-semibold text-[#0B1528]">Saldo inicial ($)</label>
            <input
              id="ret-balance"
              type="number"
              min={0}
              max={5000000}
              step={1000}
              value={currentBalance}
              onInput={(e) => setCurrentBalance(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="ret-salary" class="block text-xs font-semibold text-[#0B1528]">Salario anual ($)</label>
            <input
              id="ret-salary"
              type="number"
              min={0}
              max={1000000}
              step={1000}
              value={annualSalary}
              onInput={(e) => setAnnualSalary(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="ret-401k-pct" class="block text-xs font-semibold text-[#0B1528]">Tu aporte 401(k) (%)</label>
            <input
              id="ret-401k-pct"
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={employeeContribPct}
              onInput={(e) => setEmployeeContribPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="ret-match-pct" class="block text-xs font-semibold text-[#0B1528]">Employer Match (%)</label>
            <input
              id="ret-match-pct"
              type="number"
              min={0}
              max={20}
              step={0.5}
              value={employerMatchPct}
              onInput={(e) => setEmployerMatchPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="ret-roth-m" class="block text-xs font-semibold text-[#0B1528]">Aporte Roth IRA ($/mes)</label>
            <input
              id="ret-roth-m"
              type="number"
              min={0}
              max={2000}
              step={25}
              value={rothMonthly}
              onInput={(e) => setRothMonthly(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
          <div>
            <label for="ret-return" class="block text-xs font-semibold text-[#0B1528]">Retorno anual est. (%)</label>
            <input
              id="ret-return"
              type="number"
              min={0}
              max={15}
              step={0.5}
              value={annualReturnPct}
              onInput={(e) => setAnnualReturnPct(Number((e.target as HTMLInputElement).value))}
              class="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1528] tabular-nums"
            />
          </div>
        </div>
      </div>

      <div class="space-y-6 lg:col-span-7">
        <div class="rounded-2xl border border-slate-800 bg-[#0B1528] p-5 text-white shadow-sm sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              Proyección a los {result.ageRet} años ({result.years} años)
            </span>
            <span class="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-300 tabular-nums">
              Retorno: {formatPercent(annualReturnPct)} anual
            </span>
          </div>

          <div class="mt-4 flex flex-col gap-1 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs text-slate-400">Patrimonio proyectado al retiro</p>
              <p class="mt-1 text-3xl font-extrabold tracking-tight text-amber-400 tabular-nums sm:text-4xl">
                {formatCurrency(result.finalBalance)}
              </p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-slate-400">Ingreso mensual est. (Regla 4%)</p>
              <p class="text-xl font-bold text-white tabular-nums">
                {formatCurrency(result.safeWithdrawalMonthly4Pct)}/mes
              </p>
            </div>
          </div>

          <BreakdownBar
            title="Composición de tu fondo de retiro"
            formatValue={formatCurrency}
            segments={[
              { label: 'Saldo inicial', value: result.startBal, color: 'bg-slate-300' },
              { label: 'Tus aportaciones', value: result.totalEmployeeOnly, color: 'bg-indigo-500' },
              { label: 'Employer Match (gratis)', value: result.totalEmployerMatch, color: 'bg-emerald-400' },
              { label: 'Interés compuesto', value: result.totalGrowth, color: 'bg-amber-400' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
