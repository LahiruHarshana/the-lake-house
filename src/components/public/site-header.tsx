"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { navigation as defaultNavigation, propertyProfile } from "@/content/property";
import { useSmoothScroll } from "@/components/public/motion/use-smooth-scroll";
import { cn } from "@/lib/cn";
import styles from "./site-header.module.css";

type HeaderNavItem = { href: string; label: string };

export function SiteHeader({ items = defaultNavigation }: { items?: readonly HeaderNavItem[] }) {
  const navigation = items;
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const scrollYRef = useRef(0);
  const { pause, resume } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const isHomeGlass = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    pause();
    scrollYRef.current = window.scrollY;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const focusable = () => panelRef.current?.querySelectorAll<HTMLElement>("a, button");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        buttonRef.current?.focus();
      }
      const nodes = focusable();
      if (event.key !== "Tab" || !nodes?.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      resume();
      window.scrollTo(0, scrollYRef.current);
      previous?.focus();
    };
  }, [open, pause, resume]);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.pill} data-glass={isHomeGlass ? "true" : undefined}>
          <Link href="/" className={styles.brand} aria-label="The Lake House Koggala, home">
            <Image src="/brand/mark.svg" alt="" width={40} height={20} className={styles.brandMark} />
            <span className={styles.brandName}>The Lake House</span>
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            {navigation.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(styles.navLink, active && styles.navLinkActive)}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.actions}>
            <Link href="/booking" className={styles.book}>
              <span className={styles.bookLabel}>Book Your Stay</span>
              <span className={styles.bookArrow} aria-hidden="true">
                <ArrowUpRight size={15} />
              </span>
            </Link>
            <button
              ref={buttonRef}
              type="button"
              className={styles.menuBtn}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpenPath((value) => (value === pathname ? null : pathname))}
            >
              {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="mobile-navigation"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent=""
          className={styles.menu}
        >
          <div className={styles.menuTop}>
            <p id={titleId} className={styles.menuTitle}>
              {propertyProfile.name}
            </p>
            <button
              ref={closeRef}
              type="button"
              className={styles.closeBtn}
              onClick={() => {
                setOpenPath(null);
                buttonRef.current?.focus();
              }}
            >
              <X size={20} aria-hidden />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <ul className={styles.menuList}>
            {navigation.map((item, index) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpenPath(null)}
                  >
                    <span className={styles.menuIndex}>{String(index + 1).padStart(2, "0")}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className={styles.menuMeta}>
            <Link href="/booking" className={styles.menuBook} onClick={() => setOpenPath(null)}>
              <span>Book Your Stay</span>
              <span className={styles.menuBookArrow} aria-hidden="true">
                <ArrowUpRight size={16} />
              </span>
            </Link>
            <Link href="/contact" className={styles.menuContact} onClick={() => setOpenPath(null)}>
              {propertyProfile.email}
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
