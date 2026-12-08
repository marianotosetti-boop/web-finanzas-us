export type AffiliateCategory =
  | 'hysa'
  | 'credit-cards'
  | 'mortgage'
  | 'investing'
  | 'treasury-brokers'
  | 'tax-advantaged-retirement';

export type AffiliatePlacement =
  | 'hysa-tbills-comparator'
  | 'paycheck-retirement-2026'
  | 'general-hysa'
  | 'general-investing';

export interface AffiliateOffer {
  id: string;
  name: string;
  category: AffiliateCategory;
  placements?: AffiliatePlacement[];
  headline: string;
  numericRate: number;
  badge: string;
  bullets: string[];
  ctaLabel?: string;
  baseUrl: string;
  isPlaceholderUrl?: boolean;
  featured?: boolean;
  active: boolean;
  priority: number;
}
