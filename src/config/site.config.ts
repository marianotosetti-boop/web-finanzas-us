export const countryCode = 'US' as const;
export const locale = 'es-US' as const;
export const currency = 'USD' as const;
export const currencySymbol = '$' as const;
export const brandName = 'FocoFinanciero' as const;
export const domain = 'focofinancierous.com' as const;
export const contactEmail = 'contacto@focofinancierous.com' as const;
export const legalEntity = 'FocoFinanciero US' as const;

export const adsEnabled = true;

/** ID de publicador de Google AdSense (ej. 'ca-pub-XXXXXXXXXXXXXXXX'). Vacío = sin anuncios. */
export const adsenseClientId: string = 'ca-pub-4888411291585261';

/** URL de Web App de Google Apps Script para capturar leads de alertas de tasas */
export const rateAlertWebhookUrl: string = 'https://script.google.com/macros/s/AKfycbzVPPsghxsoTQ1kbz2pmGL2tpfuPvTUgbCwnXcE3yJ-qRqTXrOYSWpjkWzaC9m-tqlaxQ/exec';

/** URL pública de Google Sheets publicado como CSV para sobrescribir affiliates en vivo */
export const affiliatesSheetCsvUrl: string = '';

export const regulatoryDisclaimer =
  'Los resultados mostrados por esta herramienta son exclusivamente informativos y educativos. No constituyen asesoramiento financiero, fiscal, legal ni de inversión personalizado, y FocoFinanciero US es una publicación digital editorial independiente que no está registrada como asesor de inversiones ante la SEC/FINRA, ni es un CPA ni un banco asegurado por la FDIC. Antes de contratar cualquier producto financiero en Estados Unidos, verifica los términos, APY/APR vigentes y divulgaciones oficiales directamente con la institución financiera autorizada.';

export const affiliateDisclosure =
  'Aviso de transparencia (FTC Disclosure): Algunos enlaces en las tablas comparativas son enlaces de afiliados o patrocinados. Si abres una cuenta o contratas un producto a través de ellos, podemos recibir una compensación sin costo adicional para ti, lo que nos permite mantener estas calculadoras gratuitas.';

export const siteConfig = {
  countryCode,
  locale,
  currency,
  currencySymbol,
  brandName,
  domain,
  siteUrl: `https://${domain}`,
  contactEmail,
  legalEntity,
  adsenseClientId,
  rateAlertWebhookUrl,
  regulatoryDisclaimer,
  affiliateDisclosure,
} as const;
