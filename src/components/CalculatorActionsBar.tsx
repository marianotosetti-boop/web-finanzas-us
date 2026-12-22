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
      class="editorial-card no-print flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3"
    >
      <span class="text-xs font-medium text-[#4B5563]">Guardar o compartir este escenario:</span>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopySummary}
          class={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            copiedSummary
              ? 'border-[#1F6E4A] bg-[#ECF5F0] text-[#1F6E4A]'
              : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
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
              ? 'border-[#1F6E4A] bg-[#ECF5F0] text-[#1F6E4A]'
              : 'border-[#E5E2DA] bg-[#F1EFEA] text-[#14181F] hover:border-[#163A5F]'
          }`}
        >
          <span aria-hidden="true">{copiedLink ? '✓' : '🔗'}</span>
          <span>{copiedLink ? 'Copiado' : 'Copiar enlace'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4E7DC] bg-[#ECF5F0] px-3 py-1.5 text-xs font-semibold text-[#1F6E4A] transition hover:bg-[#1F6E4A] hover:text-white"
        >
          <span aria-hidden="true">💬</span>
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E2DA] bg-[#F1EFEA] px-3 py-1.5 text-xs font-semibold text-[#14181F] transition hover:border-[#163A5F]"
        >
          <span aria-hidden="true">🖨️</span>
          <span>Imprimir / PDF</span>
        </button>
      </div>
    </div>
  );
}
