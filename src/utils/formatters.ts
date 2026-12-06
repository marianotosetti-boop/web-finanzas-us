import { currency } from '../config/site.config';

const FORMAT_LOCALE = 'en-US';

const currencyFormatter = new Intl.NumberFormat(FORMAT_LOCALE, {
  style: 'currency',
  currency,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerCurrencyFormatter = new Intl.NumberFormat(FORMAT_LOCALE, {
  style: 'currency',
  currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat(FORMAT_LOCALE, {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat(FORMAT_LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return currencyFormatter.format(0);
  return currencyFormatter.format(value);
}

export function formatCurrencyCompact(value: number): string {
  if (!Number.isFinite(value)) return integerCurrencyFormatter.format(0);
  return integerCurrencyFormatter.format(value);
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return numberFormatter.format(value);
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0.00%';
  return `${percentFormatter.format(value)}%`;
}
