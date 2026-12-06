import { useState } from 'preact/hooks';

export interface CalculatorActionsBarProps {
  /** Resumen breve con el resultado clave para compartir por WhatsApp o copiar */
  shareSummary: string;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    return true;
  } catch {
    return false;
  }
}

export default function CalculatorActionsBar({ shareSummary }: CalculatorActionsBarProps) {
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const handleCopySummary = async () => {
    if (typeof window === 'undefined') return;
    const text = `${shareSummary}\n\nSimulación completa: ${window.location.href}`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const ok = await copyTextToClipboard(window.location.href);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleShareWhatsApp = () => {
    if (typeof window === 'undefined') return;
    const currentUrl = window.location.href;
    const message = `${shareSummary}\n\nSimula o ajusta este cálculo aquí:\n${currentUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    window.print();
  };

  return (
    <div
      aria-label="Acciones de simulación"
      class="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs"
    >
      <span class="text-xs font-medium text-slate-500">Guardar o compartir este escenario:</span>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopySummary}
          class={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            copiedSummary
              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
          }`}
        >
          <span aria-hidden="true">{copiedSummary ? '✓' : '📋'}</span>
          <span>{copiedSummary ? '¡Copiado!' : 'Copiar resumen del cálculo'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          class={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            copiedLink
              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
          }`}
        >
          <span aria-hidden="true">{copiedLink ? '✓' : '🔗'}</span>
          <span>{copiedLink ? 'Copiado' : 'Copiar enlace'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-100/80"
        >
          <span aria-hidden="true">💬</span>
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
        >
          <span aria-hidden="true">🖨️</span>
          <span>Imprimir / PDF</span>
        </button>
      </div>
    </div>
  );
}
