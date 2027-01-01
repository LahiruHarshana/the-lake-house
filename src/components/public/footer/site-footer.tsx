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
import {
  loadGsapScroll,
  prefersReducedMotion,
  scheduleScrollTriggerRefresh,
} from "@/components/public/home/sections/creative-02/gsap";
import styles from "./footer.module.css";

type NavItem = { href: string; label: string };
type RoomLinkItem = { slug: string; name: string };

export type SiteFooterProps = {
  navigationItems?: readonly NavItem[];
  roomItems?: readonly RoomLinkItem[];
  settings?: PublicSiteSettingsDto;
};

const defaultSettings = buildPublicSiteSettingsDto(null, null);

/**
 * Nakula-inspired 5-column light architectural footer using Pale Lichen & Sage Mist.
 */
export function SiteFooter({
  navigationItems = defaultNavigation,
  roomItems = officialRooms,
  settings = defaultSettings,
}: SiteFooterProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    let cleanup = () => {};
    let cancelled = false;

    void loadGsapScroll().then(({ gsap }) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        const cols = root.querySelectorAll<HTMLElement>("[data-footer-col]");
        if (cols.length) {
          gsap.fromTo(
            cols,
            { y: 20, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              stagger: 0.08,
              duration: 0.65,
              ease: "power3.out",
              scrollTrigger: {
                trigger: root,
                start: "top 86%",
                once: true,
              },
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
    <>
      <section className={styles.footerShell} aria-label="Closing invitation">
        <div className={styles.footerScene}>
          <div className={styles.backgroundMedia} aria-hidden="true">
            <Image
              src={settings.footerBackgroundUrl}
              alt=""
              fill
              sizes="(max-width: 1640px) 100vw, 1640px"
              className="object-cover"
            />
          </div>
          <div className={styles.backgroundOverlay} aria-hidden="true" />

          <div className={styles.invitation}>
            <span className={styles.invitationBadge}>
              <span className={styles.limeDot} aria-hidden="true" />
              Enquiry-first · Manual confirmation
            </span>
            <h2 className={styles.invitationHeading}>{settings.footerHeading}</h2>
            <p className={styles.invitationBody}>{settings.footerDescription}</p>
            <div className={styles.invitationActions}>
              <Link href={settings.footerCtaHref} className={styles.primaryCta}>
                <span>{settings.footerCtaLabel}</span>
                <span className={styles.primaryCtaArrow} aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
              <a href={`mailto:${settings.contactEmail}`} className={styles.secondaryCta}>
                {settings.contactEmail}
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer
        ref={rootRef}
        className="w-full border-t border-[#9FC3B2] bg-[#9FC3B2]/35 text-[#022E24]"
        aria-label="Site footer"
      >
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-10 sm:px-[clamp(16px,3vw,48px)] md:pb-10 md:pt-20">
        {/* 5-Column Architectural Grid on Desktop; Clean Brand + 2-Col Links + Contact Grid on Mobile */}
        <div className="grid gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.1fr_1fr_1fr_1.35fr_1.35fr]">
          {/* Column 1: Brand Mark & Tagline */}
          <div
            data-footer-col=""
            className="border-b border-[#9FC3B2]/60 pb-6 md:border-b-0 md:pb-0"
          >
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/brand/mark.svg"
                alt={settings.propertyName}
                width={44}
                height={22}
                className="brightness-0 saturate-100"
              />
              <span className="font-[family-name:var(--font-public-display)] text-xl font-medium tracking-[-0.02em] text-[#022E24]">
                The Lake House
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#1F4D3A] md:mt-4">
              {settings.tagline}
            </p>
          </div>

          {/* Columns 2 & 3: Side-by-side 2-column grid on mobile, separate grid columns on md+ */}
          <div className="grid grid-cols-2 gap-6 md:contents">
            {/* Column 2: Explore */}
            <nav aria-label="Footer explore" data-footer-col="">
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                The Villa
              </p>
              <ul className="mt-3 grid gap-1 text-sm text-[#022E24] md:mt-4 md:gap-2.5">
                {navigationItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#4F8F75] md:min-h-0"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/privacy-policy"
                    className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#4F8F75] md:min-h-0"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms-and-conditions"
                    className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#4F8F75] md:min-h-0"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cancellation-policy"
                    className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#4F8F75] md:min-h-0"
                  >
                    Cancellation Policy
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Column 3: Rooms & Suites */}
            <nav aria-label="Footer rooms" data-footer-col="">
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                Rooms &amp; Suites
              </p>
              <ul className="mt-3 grid gap-1 text-sm text-[#022E24] md:mt-4 md:gap-2.5">
                {roomItems.map((room) => (
                  <li key={room.slug}>
                    <Link
                      href={`/rooms/${room.slug}`}
                      className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#4F8F75] md:min-h-0"
                    >
                      {room.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 4: Reservations & Contact */}
          <div
            data-footer-col=""
            className="grid content-start gap-5 border-t border-[#9FC3B2]/60 pt-6 text-sm md:border-t-0 md:pt-0"
          >
            <div>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                Reservations
              </p>
              <ul className="mt-2 grid gap-1 text-[#022E24] md:gap-1.5">
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="inline-flex min-h-[34px] items-center break-all transition-colors hover:text-[#4F8F75] md:min-h-0"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
                {settings.phones.map((phone) => (
                  <li key={phone.href}>
                    <a
                      href={phone.href}
                      className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#4F8F75] md:min-h-0"
                    >
                      {phone.display}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                Guest Assistance
              </p>
              <p className="mt-1.5 text-[#1F4D3A] md:mt-2">Direct enquiry &amp; bespoke stays</p>
            </div>
          </div>

          {/* Column 5: Location & Connect */}
          <div data-footer-col="" className="grid content-start gap-5 text-sm">
            <div>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                Location
              </p>
              <p className="mt-2 leading-relaxed text-[#022E24]">
                {propertyProfile.address.locality}, {propertyProfile.address.region},{" "}
                {propertyProfile.address.country}
              </p>
            </div>

            <div>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                Connect With Us
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {settings.socialLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#4F8F75] bg-[#E7F1EC] px-4 text-xs font-medium text-[#022E24] transition-colors hover:bg-[#1F4D3A] hover:text-[#E7F1EC]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hairline & Centered Copyright */}
        <div className="mt-10 border-t border-[#9FC3B2] pt-6 text-center text-xs text-[#1F4D3A] md:mt-14">
          ©{" "}
          <Suspense fallback="2026">
            <CopyrightYear />
          </Suspense>{" "}
          {settings.propertyName}. All Rights Reserved.
        </div>
      </div>
    </footer>
    </>
  );
}
