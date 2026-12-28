"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef } from "react";
import { CopyrightYear } from "@/components/public/copyright-year";
import {
  navigation as defaultNavigation,
  officialRooms,
  propertyProfile,
} from "@/content/property";
import { buildPublicSiteSettingsDto, type PublicSiteSettingsDto } from "@/lib/public-site-settings";
import { loadGsapScroll, prefersReducedMotion, scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";
import styles from "./footer.module.css";

type NavItem = { href: string; label: string };
type RoomLinkItem = { slug: string; name: string };

export type SiteFooterProps = {
  navigationItems?: readonly NavItem[];
  roomItems?: readonly RoomLinkItem[];
  settings?: PublicSiteSettingsDto;
};

const defaultSettings = buildPublicSiteSettingsDto(null, null);

function splitHeadingAccent(text: string) {
  const trimmed = text.trim();
  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace <= 0) return { before: trimmed, accent: "" };
  return { before: trimmed.slice(0, lastSpace + 1), accent: trimmed.slice(lastSpace + 1) };
}

export function SiteFooter({
  navigationItems = defaultNavigation,
  roomItems = officialRooms,
  settings = defaultSettings,
}: SiteFooterProps) {
  const rootRef = useRef<HTMLElement>(null);
  const headingParts = splitHeadingAccent(settings.footerHeading);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    let cleanup = () => {};
    let cancelled = false;

    void loadGsapScroll().then(({ gsap }) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        const bg = root.querySelector<HTMLElement>("[data-footer-bg]");
        const badge = root.querySelector<HTMLElement>("[data-footer-badge]");
        const heading = root.querySelector<HTMLElement>("[data-footer-heading]");
        const copy = root.querySelector<HTMLElement>("[data-footer-copy]");
        const actions = root.querySelector<HTMLElement>("[data-footer-actions]");
        const glass = root.querySelector<HTMLElement>("[data-footer-glass]");
        const divider = root.querySelector<HTMLElement>("[data-footer-divider]");
        const cols = root.querySelectorAll<HTMLElement>("[data-footer-col]");
        const wordmark = root.querySelector<HTMLElement>("[data-footer-wordmark]");

        if (bg) {
          gsap.fromTo(
            bg,
            { scale: 1.055, y: -16 },
            {
              scale: 1,
              y: 16,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom bottom",
                scrub: true,
              },
            },
          );
        }

        const inviteTargets = [badge, heading, copy, actions].filter(Boolean) as HTMLElement[];
        if (inviteTargets.length) {
          gsap.fromTo(
            inviteTargets,
            { y: 20, autoAlpha: 0.45 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: "power3.out",
              scrollTrigger: { trigger: root, start: "top 82%", once: true },
            },
          );
        }

        if (glass) {
          gsap.fromTo(
            glass,
            { y: 28 },
            {
              y: 0,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: { trigger: glass, start: "top 92%", once: true },
            },
          );
        }

        if (divider) {
          gsap.fromTo(
            divider,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: { trigger: glass ?? root, start: "top 88%", once: true },
            },
          );
        }

        if (cols.length) {
          gsap.fromTo(
            cols,
            { y: 14, autoAlpha: 0.4 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              stagger: 0.07,
              ease: "power3.out",
              scrollTrigger: { trigger: glass ?? root, start: "top 85%", once: true },
            },
          );
        }

        if (wordmark) {
          gsap.fromTo(
            wordmark,
            { yPercent: 24, autoAlpha: 0.4 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 1.05,
              ease: "power3.out",
              scrollTrigger: { trigger: glass ?? root, start: "top 85%", once: true },
            },
          );
        }
      }, root);

      scheduleScrollTriggerRefresh();
      cleanup = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <footer ref={rootRef} className={styles.footerShell}>
      <div className={styles.footerScene}>
        {/* Single continuous photograph covering Invitation + Glass Panel */}
        <div className={styles.backgroundMedia} data-footer-bg="" aria-hidden="true">
          <Image
            src={settings.footerBackgroundUrl}
            alt=""
            fill
            sizes="(min-width: 1280px) 1640px, 100vw"
            loading="lazy"
          />
        </div>
        <div className={styles.backgroundOverlay} aria-hidden="true" />

        {/* Part A: Centered Closing Invitation */}
        <div className={styles.invitation}>
          <div className={styles.invitationBadge} data-footer-badge="">
            <span className={styles.limeDot} aria-hidden="true" />
            <span>Koggala Lake · Sri Lanka</span>
          </div>

          <h2 className={styles.invitationHeading} data-footer-heading="">
            {headingParts.before}
            {headingParts.accent ? (
              <em className={styles.invitationItalic}>{headingParts.accent}</em>
            ) : null}
          </h2>

          <p className={styles.invitationBody} data-footer-copy="">
            {settings.footerDescription}
          </p>

          <div className={styles.invitationActions} data-footer-actions="">
            <Link href={settings.footerCtaHref} className={styles.primaryCta}>
              <span>{settings.footerCtaLabel}</span>
              <span className={styles.primaryCtaArrow} aria-hidden="true">
                <ArrowUpRight size={16} />
              </span>
            </Link>
            <a href={`mailto:${settings.contactEmail}`} className={styles.secondaryCta}>
              {settings.contactEmail}
            </a>
          </div>
        </div>

        {/* Part B: Single Floating Frosted-Glass Footer Panel */}
        <div className={styles.glassPanel} data-footer-glass="">
          {/* Copyright + Horizontal Divider + Legal */}
          <div className={styles.legalRow}>
            <p className={styles.copyright}>
              ©{" "}
              <Suspense fallback="2026">
                <CopyrightYear />
              </Suspense>{" "}
              {settings.propertyName}
            </p>
            <span className={styles.legalDivider} data-footer-divider="" aria-hidden="true" />
            <div className={styles.legalRight}>
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms-and-conditions">Terms</Link>
              <Link href="/cancellation-policy">Cancellation</Link>
              <span className={styles.rights}>All rights reserved</span>
            </div>
          </div>

          {/* 4-Column Navigation Grid */}
          <div className={styles.navigationGrid}>
            <div className={styles.introCol} data-footer-col="">
              <p className={styles.introStatement}>
                {settings.tagline}
              </p>
              <p className={styles.introLocation}>
                {propertyProfile.address.locality} · {propertyProfile.address.region} · {propertyProfile.address.country}
              </p>
            </div>

            <nav aria-label="Footer explore" data-footer-col="">
              <p className={styles.colHeading}>Explore</p>
              <ul className={styles.linkList}>
                {navigationItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Footer stay" data-footer-col="">
              <p className={styles.colHeading}>Stay</p>
              <ul className={styles.linkList}>
                {roomItems.map((room) => (
                  <li key={room.slug}>
                    <Link href={`/rooms/${room.slug}`}>{room.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div data-footer-col="">
              <p className={styles.colHeading}>Connect</p>
              <ul className={styles.linkList}>
                {settings.socialLinks.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${settings.contactEmail}`}>Email us</a>
                </li>
                {settings.phones[0] ? (
                  <li>
                    <a href={settings.phones[0].href}>{settings.phones[0].display}</a>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>

          {/* Full-Width Fitted Oversized Wordmark */}
          <div className={styles.wordmarkWrap}>
            <span className={styles.srOnly}>{propertyProfile.shortName}</span>
            <div data-footer-wordmark="" aria-hidden="true">
              <svg
                className={styles.wordmarkSvg}
                viewBox="0 0 1200 132"
                preserveAspectRatio="xMidYMax meet"
                role="presentation"
              >
                <text
                  x="600"
                  y="118"
                  textAnchor="middle"
                  textLength="1180"
                  lengthAdjust="spacing"
                  fontSize="148"
                  className={styles.wordmarkText}
                >
                  The Lake House
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
