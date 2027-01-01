export const JOURNAL_NAV_HREF = "/blog";
export const JOURNAL_NAV_LABEL = "Journal";
export const OFFERS_NAV_HREF = "/offers";
export const OFFERS_NAV_LABEL = "Offers";

export type PublicNavLink = { href: string; label: string };

export function normalizeNavHref(href: string) {
  return href.trim().replace(/\/+$/, "") || "/";
}

export function isJournalHref(href: string) {
  return normalizeNavHref(href) === JOURNAL_NAV_HREF;
}

export function isOffersHref(href: string) {
  return normalizeNavHref(href) === OFFERS_NAV_HREF;
}

export function ensureNavItem<T extends PublicNavLink>(
  items: readonly T[],
  matches: (href: string) => boolean,
  createItem: () => T,
  insertBefore: (href: string) => boolean,
): T[] {
  if (items.some((item) => matches(item.href))) {
    return [...items];
  }

  const next = [...items];
  const insertIndex = next.findIndex((item) => insertBefore(item.href));
  if (insertIndex >= 0) {
    next.splice(insertIndex, 0, createItem());
  } else {
    next.push(createItem());
  }
  return next;
}

export function ensureJournalNavItem<T extends PublicNavLink>(
  items: readonly T[],
  createItem: () => T,
): T[] {
  return ensureNavItem(items, isJournalHref, createItem, (href) => normalizeNavHref(href) === "/contact");
}

export function ensureOffersNavItem<T extends PublicNavLink>(
  items: readonly T[],
  createItem: () => T,
): T[] {
  return ensureNavItem(
    items,
    isOffersHref,
    createItem,
    (href) => isJournalHref(href) || normalizeNavHref(href) === "/contact",
  );
}

export function ensureRequiredPublicNavItems<T extends PublicNavLink>(
  items: readonly T[],
  createJournal: () => T,
  createOffers: () => T,
): T[] {
  return ensureJournalNavItem(ensureOffersNavItem(items, createOffers), createJournal);
}
