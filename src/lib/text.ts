/**
 * Splits a multi-paragraph string on blank lines, returning trimmed non-empty paragraphs.
 */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
