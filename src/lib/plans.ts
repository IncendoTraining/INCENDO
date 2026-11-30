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

// Free plans are only readable once someone has a free account — logged-out visitors still
// see the plan's marketing page (title, summary, "create a free account" prompt) but not the
// actual guide/PDF content, same as a paid plan they haven't bought. `hasUser` tells us whether
// the visitor is signed in at all; it's irrelevant for paid plans, which gate on entitlements.
export function canAccessPlan(p: Product, entitlements: Entitlement[], hasUser: boolean): boolean {
  if (!isLivePlan(p)) return false;
  if (isFreePlan(p)) return hasUser;
  return entitlements.some((e) => e.product_id === p.id && !isExpired(e));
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
