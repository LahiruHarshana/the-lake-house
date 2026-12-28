import { cn } from "@/lib/cn";
import styles from "./openbrief.module.css";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "p";
type HeadingSize = "h1" | "h2" | "h3" | "card";

export type EditorialHeadingProps = {
  as?: HeadingTag;
  size?: HeadingSize;
  text: string;
  /** Optional word or short phrase inside `text` to render in Instrument Serif Italic. */
  accent?: string;
  /** When true and `accent` is omitted, automatically italicizes the final word of `text`. */
  autoAccent?: boolean;
  className?: string;
  id?: string;
};

function splitWithAccent(text: string, accent?: string, autoAccent?: boolean) {
  const trimmed = text.trim();
  if (!trimmed) return { before: "", match: "", after: "" };

  if (accent && accent.trim().length > 0) {
    const idx = trimmed.toLowerCase().indexOf(accent.trim().toLowerCase());
    if (idx !== -1) {
      const end = idx + accent.trim().length;
      return {
        before: trimmed.slice(0, idx),
        match: trimmed.slice(idx, end),
        after: trimmed.slice(end),
      };
    }
  }

  if (autoAccent) {
    const lastSpace = trimmed.lastIndexOf(" ");
    if (lastSpace > 0) {
      return {
        before: trimmed.slice(0, lastSpace + 1),
        match: trimmed.slice(lastSpace + 1),
        after: "",
      };
    }
  }

  return { before: trimmed, match: "", after: "" };
}

export function EditorialHeading({
  as: Tag = "h2",
  size = "h2",
  text,
  accent,
  autoAccent = true,
  className,
  id,
}: EditorialHeadingProps) {
  const sizeClass =
    size === "h1" ? styles.h1 : size === "h3" ? styles.h3 : size === "card" ? styles.cardH : styles.h2;
  const { before, match, after } = splitWithAccent(text, accent, autoAccent);

  return (
    <Tag id={id} className={cn(styles.heading, sizeClass, className)}>
      {before}
      {match ? <em className={styles.accent}>{match}</em> : null}
      {after}
    </Tag>
  );
}
