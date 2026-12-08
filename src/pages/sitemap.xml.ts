import type { APIRoute } from 'astro';
import { siteConfig } from '../config/site.config';

const INDEXED_PATHS: { path: string; priority: string; changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/simulador-paycheck-impuestos-401k-usa/', priority: '0.95', changefreq: 'weekly' },
  { path: '/comparador-hysa-vs-treasury-bills-usa/', priority: '0.95', changefreq: 'weekly' },
  { path: '/calculadora-hysa-cds/', priority: '0.9', changefreq: 'weekly' },
  { path: '/simulador-hipoteca-usa/', priority: '0.9', changefreq: 'weekly' },
  { path: '/calculadora-deuda-tarjetas-apr/', priority: '0.9', changefreq: 'weekly' },
  { path: '/simulador-retiro-roth-ira-401k/', priority: '0.9', changefreq: 'weekly' },
  { path: '/calculadora-prestamo-auto/', priority: '0.9', changefreq: 'weekly' },
  { path: '/calculadora-sueldo-neto-usa/', priority: '0.9', changefreq: 'weekly' },
  { path: '/calculadora-interes-compuesto-sp500/', priority: '0.9', changefreq: 'weekly' },
  { path: '/recomendador/', priority: '0.85', changefreq: 'monthly' },
  { path: '/cuanto-rinden-50k-en-hysa-usa/', priority: '0.8', changefreq: 'monthly' },
  { path: '/mejores-tarjetas-sin-anualidad-credit-builder-usa/', priority: '0.8', changefreq: 'monthly' },
  { path: '/como-salir-deudas-tarjetas-apr-usa/', priority: '0.8', changefreq: 'monthly' },
  { path: '/cuanto-ahorrar-roth-ira-401k-retiro-usa/', priority: '0.8', changefreq: 'monthly' },
  { path: '/guias/', priority: '0.8', changefreq: 'weekly' },
  { path: '/guias/como-construir-credito-desde-cero-usa/', priority: '0.75', changefreq: 'monthly' },
  { path: '/guias/como-salir-deudas-tarjetas-apr-usa/', priority: '0.75', changefreq: 'monthly' },
  { path: '/guias/hipoteca-fha-vs-convencional-usa/', priority: '0.75', changefreq: 'monthly' },
  { path: '/guias/mejores-cuentas-hysa-usa/', priority: '0.75', changefreq: 'monthly' },
  { path: '/guias/roth-ira-vs-401k-employer-match/', priority: '0.75', changefreq: 'monthly' },
  { path: '/sobre-nosotros/', priority: '0.5', changefreq: 'yearly' },
  { path: '/contacto/', priority: '0.5', changefreq: 'yearly' },
  { path: '/aviso-legal/', priority: '0.3', changefreq: 'yearly' },
  { path: '/politica-privacidad/', priority: '0.3', changefreq: 'yearly' },
  { path: '/divulgacion-afiliados/', priority: '0.3', changefreq: 'yearly' },
  { path: '/politica-cookies/', priority: '0.3', changefreq: 'yearly' },
];

export const GET: APIRoute = ({ site }) => {
  const baseUrl = (site ?? new URL(siteConfig.siteUrl)).toString().replace(/\/$/, '');
  const lastmod = new Date().toISOString().slice(0, 10);

  const urlsXml = INDEXED_PATHS.map(
    (entry) => `  <url>
    <loc>${baseUrl}${entry.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
