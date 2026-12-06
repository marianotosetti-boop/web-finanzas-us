import { useMemo } from 'preact/hooks';
import type { AffiliateCategory, AffiliateOffer } from '../types/affiliates';
import affiliatesData from '../data/affiliates.json';

export interface AffiliateTableProps {
  calculatorId: string;
  category: AffiliateCategory;
  defaultAmount?: number;
  defaultMonthly?: number;
  defaultTermDays?: number;
}

export default function AffiliateTable({ category }: AffiliateTableProps) {
  const offers = useMemo(
    () =>
      (affiliatesData as AffiliateOffer[])
        .filter((o) => o.category === category && o.active)
        .sort((a, b) => a.priority - b.priority),
    [category]
  );

  if (offers.length === 0) return null;

  return null;
}
