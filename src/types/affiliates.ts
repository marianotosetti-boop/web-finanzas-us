export type AffiliateCategory = 'hysa' | 'credit-cards' | 'mortgage' | 'investing';

export interface AffiliateOffer {
  id: string;
  name: string;
  category: AffiliateCategory;
  headline: string;
  numericRate: number;
  badge: string;
  bullets: [string, string, string] | string[];
  baseUrl: string;
  active: boolean;
  priority: number;
}
