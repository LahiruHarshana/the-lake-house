export interface HeadingSegments {
  before: string;
  emphasis: string;
  after: string;
}

/**
 * Splits a plain heading string around an optional plain-text emphasis phrase.
 * Never parses HTML; if `emphasis` is missing or not found in `heading`,
 * returns the full heading as `before` with empty `emphasis` and `after`.
 */
export function splitHeadingEmphasis(
  heading: string,
  emphasis?: string | null,
): HeadingSegments {
  const cleanHeading = heading ?? "";
  const cleanEmphasis = emphasis?.trim() ?? "";
  if (!cleanHeading || !cleanEmphasis) {
    return { before: cleanHeading, emphasis: "", after: "" };
  }
  const index = cleanHeading.indexOf(cleanEmphasis);
  if (index === -1) {
    return { before: cleanHeading, emphasis: "", after: "" };
  }
  return {
    before: cleanHeading.slice(0, index),
    emphasis: cleanEmphasis,
    after: cleanHeading.slice(index + cleanEmphasis.length),
  };
}
