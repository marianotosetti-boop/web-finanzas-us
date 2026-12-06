export type AffiliateCategory = 'hysa' | 'credit-cards' | 'mortgage' | 'investing';

/** URL opcional de Google Sheets publicado como CSV para actualizar ofertas sin tocar código */
export const GOOGLE_SHEET_CSV_URL = '';

export interface AffiliateOffer {
  id: string;
  nombre: string;
  categoria: AffiliateCategory;
  tasaOfertada: string;
  comisionTexto: string;
  beneficioClave: string;
  destacado: boolean;
  estado: 'proximamente' | 'activo';
  urlDestino: string;
  activo: boolean;
}

export const affiliateOffers: AffiliateOffer[] = [
  {
    id: 'hysa-online-fdic-us',
    nombre: 'Cuentas HYSA Online (Referencia FDIC)',
    categoria: 'hysa',
    tasaOfertada: '4.00% – 4.75% APY ref.',
    comisionTexto: '$0 monthly maintenance fee',
    beneficioClave: 'Aseguradas por la FDIC hasta $250,000 USD por depositante y liquidez ACH.',
    destacado: true,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: 'cd-12m-us',
    nombre: 'Certificados de Depósito (CD 12 meses)',
    categoria: 'hysa',
    tasaOfertada: '4.10% – 4.50% APY ref.',
    comisionTexto: 'Tasa fija garantizada al plazo',
    beneficioClave: 'Bloquea rendimiento fijo durante el plazo elegido con cobertura FDIC/NCUA.',
    destacado: false,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: 'cashback-no-fee-us',
    nombre: 'Tarjetas Cashback Sin Annual Fee',
    categoria: 'credit-cards',
    tasaOfertada: '1.5% – 3.0% Cash Back',
    comisionTexto: '$0 Annual Fee',
    beneficioClave: 'Recompensas en súper, gasolina y restaurantes más reporte a los 3 burós (Equifax, Experian, TransUnion).',
    destacado: true,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: 'credit-builder-secured-us',
    nombre: 'Tarjetas Credit Builder / Secured',
    categoria: 'credit-cards',
    tasaOfertada: '0% – $0 Annual Fee ref.',
    comisionTexto: 'Sin historial previo (o ITIN)',
    beneficioClave: 'Diseñadas para construir puntaje FICO desde cero con depósito reembolsable.',
    destacado: false,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: 'mortgage-30y-fixed-us',
    nombre: 'Hipoteca Convencional 30 años Tasa Fija',
    categoria: 'mortgage',
    tasaOfertada: '6.25% – 6.85% APR ref.',
    comisionTexto: 'Down payment desde 3%–20%',
    beneficioClave: 'Sin PMI alcanzando 20% de enganche y cuota fija de Principal + Interest.',
    destacado: true,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: 'mortgage-fha-us',
    nombre: 'Préstamo Hipotecario FHA (Primeros Compradores)',
    categoria: 'mortgage',
    tasaOfertada: '3.5% Down Payment mín.',
    comisionTexto: 'Requisitos de FICO flexibles',
    beneficioClave: 'Facilita compra de primera vivienda en EE. UU. con menor enganche inicial.',
    destacado: false,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: 'roth-ira-sp500-us',
    nombre: 'Cuentas Roth IRA & Brókeres S&P 500 ($0 Comisión)',
    categoria: 'investing',
    tasaOfertada: '0.03% – 0.08% Expense Ratio',
    comisionTexto: '$0 trading commissions ETFs',
    beneficioClave: 'Crecimiento libre de impuestos al retiro en Roth IRA e inversión automática en ETFs.',
    destacado: true,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
  {
    id: '401k-employer-match-us',
    nombre: 'Plan 401(k) con Employer Match',
    categoria: 'investing',
    tasaOfertada: 'Deducción Pre-Tax IRS',
    comisionTexto: '100% match habitual hasta 3%–5%',
    beneficioClave: 'Reduce tu ingreso gravable federal hoy aprovechando el aporte de tu empleador.',
    destacado: false,
    estado: 'proximamente',
    urlDestino: '#',
    activo: false,
  },
];
