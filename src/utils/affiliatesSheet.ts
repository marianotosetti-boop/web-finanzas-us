import type { AffiliateCategory, AffiliateOffer } from '../types/affiliates';

const VALID_CATEGORIES: readonly AffiliateCategory[] = [
  'hysa',
  'credit-cards',
  'mortgage',
  'investing',
];

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const cleanText = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  return rows;
}

export function parseAffiliatesCsv(csvText: string): AffiliateOffer[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => headers.indexOf(name.toLowerCase());

  const idxId = col('id');
  const idxName = col('name');
  const idxCategory = col('category');
  const idxHeadline = col('headline');
  const idxNumericRate = col('numericrate');
  const idxBadge = col('badge');
  const idxBullet1 = col('bullet1');
  const idxBullet2 = col('bullet2');
  const idxBullet3 = col('bullet3');
  const idxBaseUrl = col('baseurl');
  const idxActive = col('active');
  const idxPriority = col('priority');

  if (idxId === -1 || idxName === -1 || idxCategory === -1 || idxBaseUrl === -1) {
    return [];
  }

  const offers: AffiliateOffer[] = [];

  for (let i = 1; i < rows.length; i += 1) {
    const cells = rows[i];
    const get = (idx: number) => (idx >= 0 && idx < cells.length ? cells[idx].trim() : '');

    const rawCategory = get(idxCategory).toLowerCase() as AffiliateCategory;
    if (!VALID_CATEGORIES.includes(rawCategory)) continue;

    const activeRaw = get(idxActive).toLowerCase();
    const active =
      idxActive === -1 ? false : activeRaw === 'true' || activeRaw === '1' || activeRaw === 'yes';

    const parsedRate = Number.parseFloat(get(idxNumericRate).replace(',', '.'));
    const parsedPriority = Number.parseInt(get(idxPriority), 10);

    const bullets = [get(idxBullet1), get(idxBullet2), get(idxBullet3)].filter(Boolean);

    offers.push({
      id: get(idxId) || `offer-${i}`,
      name: get(idxName),
      category: rawCategory,
      headline: get(idxHeadline),
      numericRate: Number.isFinite(parsedRate) ? parsedRate : 0,
      badge: get(idxBadge) || 'Referencia informativa',
      bullets,
      baseUrl: get(idxBaseUrl) || '#',
      active,
      priority: Number.isFinite(parsedPriority) ? parsedPriority : i,
    });
  }

  return offers;
}
