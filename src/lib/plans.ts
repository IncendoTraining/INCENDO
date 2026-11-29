import type { Entitlement, Product } from './types';

export function isLivePlan(p: Product | null | undefined): p is Product {
  return !!p && p.is_active && !p.archived_at;
}

export function isFreePlan(p: Product): boolean {
  return p.access_type === 'free';
}

export function isExpired(e: Pick<Entitlement, 'expires_at'>): boolean {
  return !!e.expires_at && new Date(e.expires_at).getTime() <= Date.now();
}

export function canAccessPlan(p: Product, entitlements: Entitlement[]): boolean {
  return isLivePlan(p) && (isFreePlan(p) || entitlements.some((e) => e.product_id === p.id && !isExpired(e)));
}

export function priceLabel(p: Product): string {
  if (isFreePlan(p) || p.price_cents <= 0) return 'Free';
  return `R${(p.price_cents / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export const DEFAULT_PURCHASE_URL = 'https://incendotraining.com';

export function purchaseUrl(p: Product): string {
  const url = p.purchase_url?.trim();
  return url && /^https:\/\//i.test(url) ? url : DEFAULT_PURCHASE_URL;
}
