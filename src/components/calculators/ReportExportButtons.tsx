import { useState } from 'preact/hooks';
import {
  exportReportCsv,
  exportReportXlsx,
  exportSummaryPdf,
  type ClientReportPayload,
} from '../../utils/clientReportExport';

interface ReportExportButtonsProps {
  getPayload: () => ClientReportPayload;
}

export default function ReportExportButtons({ getPayload }: ReportExportButtonsProps) {
  const [sheetFormat, setSheetFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [feedback, setFeedback] = useState<string | null>(null);

  const flash = (msg: string) => {
    setFeedback(msg);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => setFeedback(null), 2400);
    }
  };

  const handleSpreadsheetDownload = () => {
    const payload = getPayload();
    if (sheetFormat === 'xlsx') {
      exportReportXlsx(payload);
      flash('Reporte .xlsx descargado');
    } else {
      exportReportCsv(payload);
      flash('Reporte .csv descargado');
    }
  };

  const handlePdfDownload = () => {
    const payload = getPayload();
    exportSummaryPdf(payload);
    flash('Resumen PDF descargado');
  };

  return (
    <div
      aria-label="Exportar reporte financiero"
      class="no-print rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:px-5"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-xs font-bold text-[#0B1528]">
            Descarga directa de reporte · 100% en tu navegador
          </p>
          <p class="text-[11px] text-slate-500">
            Incluye parámetros seleccionados, desglose fiscal 2026 y sello de focofinancierous.com
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setSheetFormat('xlsx')}
              class={`cursor-pointer rounded-lg px-2 py-1 transition ${
                sheetFormat === 'xlsx'
                  ? 'bg-[#0B1528] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0B1528]'
              }`}
              aria-pressed={sheetFormat === 'xlsx'}
            >
              .xlsx
            </button>
            <button
              type="button"
              onClick={() => setSheetFormat('csv')}
              class={`cursor-pointer rounded-lg px-2 py-1 transition ${
                sheetFormat === 'csv'
                  ? 'bg-[#0B1528] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0B1528]'
              }`}
              aria-pressed={sheetFormat === 'csv'}
            >
              .csv
            </button>
          </div>

          <button
            type="button"
            onClick={handleSpreadsheetDownload}
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 transition hover:border-indigo-400 hover:bg-indigo-100"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Download Report .csv/.xlsx</span>
          </button>

          <button
            type="button"
            onClick={handlePdfDownload}
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1528] px-3.5 py-2 text-xs font-bold text-amber-300 shadow-xs transition hover:bg-indigo-700 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <span>Export Summary PDF</span>
          </button>
        </div>
      </div>

      {feedback && (
        <p class="mt-2 text-right text-[11px] font-semibold text-emerald-700" role="status">
          ✓ {feedback}
        </p>
      )}
    </div>
  );
}
