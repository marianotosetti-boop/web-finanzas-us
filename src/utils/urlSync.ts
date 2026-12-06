/**
 * Utilidades client-side sin dependencias externas para:
 * 1. Leer y sincronizar parámetros de simulación en la URL (replaceState).
 * 2. Generar y descargar archivos CSV con BOM UTF-8 mediante Blob.
 * 3. Hacer scroll suave hacia la tabla comparativa de afiliados.
 */

export function getSearchParams(): URLSearchParams | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search);
}

export function readNumberParam(
  params: URLSearchParams | null,
  key: string,
  min: number,
  max: number,
  fallback: number
): number {
  if (!params) return fallback;
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

export function readStringParam<T extends string>(
  params: URLSearchParams | null,
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  if (!params) return fallback;
  const raw = params.get(key);
  if (!raw) return fallback;
  return (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
}

export function syncUrlParams(values: Record<string, string | number>): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(values)) {
    if (typeof val === 'number') {
      const rounded = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(4)));
      params.set(key, rounded);
    } else if (val !== '') {
      params.set(key, val);
    }
  }
  const query = params.toString();
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
    window.history.replaceState(null, '', nextUrl);
  }
}

function escapeCsvCell(cell: string | number): string {
  const str = typeof cell === 'number' ? (Number.isFinite(cell) ? cell.toFixed(2) : '0.00') : String(cell);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  if (typeof window === 'undefined') return;
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  const csvContent = '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function scrollToAffiliates(): void {
  if (typeof document === 'undefined') return;
  const target =
    document.getElementById('affiliate-comparison-section') ??
    document.querySelector('[aria-labelledby="affiliate-comparison-heading"]');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
