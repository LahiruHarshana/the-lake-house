import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./openbrief.module.css";

export function CircleArrow({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "lime" | "white";
  className?: string;
}) {
  return (
    <span
      className={cn(
        styles.circleArrow,
        tone === "lime" ? styles.circleLime : tone === "white" ? styles.circleWhite : styles.circleDark,
        className,
      )}
      aria-hidden="true"
    >
      <ArrowUpRight />
    </span>
  );
}

type BaseButtonProps = {
  children: ReactNode;
  variant?: "lime" | "dark" | "glass" | "outline";
  className?: string;
  href?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
};

export function PrimaryButton({
  children,
  variant = "lime",
  className,
  href,
  type = "button",
  disabled,
  onClick,
  ariaLabel,
}: BaseButtonProps) {
  const variantClass =
    variant === "dark"
      ? styles.btnDark
      : variant === "glass"
        ? styles.btnGlass
        : variant === "outline"
          ? styles.btnOutline
          : styles.btnLime;

  const arrowTone = variant === "dark" ? "lime" : variant === "lime" ? "dark" : undefined;

  const content = (
    <>
      <span>{children}</span>
      {arrowTone ? <CircleArrow tone={arrowTone} /> : null}
    </>
  );

  if (href) {
    const isExternal = href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:");
    if (isExternal) {
      return (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          className={cn(styles.btn, variantClass, className)}
          aria-label={ariaLabel}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={cn(styles.btn, variantClass, className)} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(styles.btn, variantClass, className)}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}

export function SecondaryButton({
  children,
  variant = "glass",
  className,
  href,
  onClick,
  ariaLabel,
}: Omit<BaseButtonProps, "type" | "disabled">) {
  return (
    <PrimaryButton variant={variant} className={className} href={href} onClick={onClick} ariaLabel={ariaLabel}>
      {children}
    </PrimaryButton>
  );
}
