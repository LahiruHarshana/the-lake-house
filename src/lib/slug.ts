export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isSafeInternalPath(href: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  return !/[<>"']/.test(href);
}

export function isSafeHref(href: string) {
  if (isSafeInternalPath(href)) return true;
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:" || url.protocol === "tel:";
  } catch {
    return false;
  }
}