"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { nearbyNotes as defaultNearbyNotes } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading, PublicContainer } from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicReveal,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./location.module.css";

export function LocationSection({
  home = defaultHomeSections,
  nearbyNotes = defaultNearbyNotes,
}: {
  home?: HomeSectionsContent;
  nearbyNotes?: readonly string[];
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCinematicReducedMotion();
  const router = useRouter();
  const [email, setEmail] = useState("");

  const photo = home.location.media
    ? {
        ...cinematicPhotos.location,
        src: home.location.media.url,
        alt: home.location.media.alt || cinematicPhotos.location.alt,
      }
    : cinematicPhotos.location;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const image = root.querySelector<HTMLElement>("[data-location-image]");
      if (!image) return;

      gsap.fromTo(
        image,
        { xPercent: -3, scale: 1.08 },
        {
          xPercent: 3,
          scale: 1.02,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.65 },
        },
      );
    },
    [],
  );

  const handleEnquire = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    router.push(trimmed ? `/contact?email=${encodeURIComponent(trimmed)}` : "/contact");
  };

  return (
    <section
      ref={rootRef}
      className={styles.location}
      data-journey-section="location"
      aria-labelledby="location-heading"
    >
      <div className="relative overflow-hidden bg-[#022E24] py-20 md:py-28">
        {/* Background Image with Scroll Parallax + Subtle Auto-Breathing Pan */}
        <motion.div
          className={styles.mediaWrap}
          data-location-image=""
          animate={
            reduced
              ? undefined
              : { scale: [1.02, 1.06, 1.02], x: ["-0.8%", "0.8%", "-0.8%"] }
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        >
          <PropertyImage photo={photo} sizes="100vw" className="object-cover" />
        </motion.div>

        <div
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(120deg, rgba(2, 46, 36, 0.78) 0%, rgba(2, 46, 36, 0.56) 55%, rgba(2, 46, 36, 0.75) 100%)",
          }}
          aria-hidden="true"
        />

        <PublicContainer className="relative z-[2]">
          <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Column: Glides in from Left */}
            <CinematicReveal
              direction="left"
              reduced={reduced}
              amount={0.25}
              className="lg:col-span-6"
            >
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E7F1EC]/25 bg-[#022E24]/45 px-3.5 py-1.5 font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#9FC3B2] backdrop-blur-md">
                <MapPin size={12} aria-hidden="true" />
                Koggala &middot; Southern Coast
              </span>

              <EditorialHeading
                as="h2"
                id="location-heading"
                size="h2"
                text={home.location.heading}
                className="max-w-[15ch] uppercase tracking-[0.02em] text-[#E7F1EC]"
              />

              <ul className="mt-7 flex flex-wrap gap-2.5">
                {nearbyNotes.map((note, idx) => (
                  <motion.li
                    key={note}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.55,
                      delay: reduced ? 0 : 0.15 + idx * 0.07,
                      ease: EASE_CINEMATIC,
                    }}
                    className="rounded-full border border-[#E7F1EC]/20 bg-[#E7F1EC]/10 px-3.5 py-1.5 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.12em] text-[#E7F1EC]/90 backdrop-blur-sm"
                  >
                    {note}
                  </motion.li>
                ))}
              </ul>
            </CinematicReveal>

            {/* Right Column: Modern Rounded Direct Enquiry Card — Glides in from Right */}
            <CinematicReveal
              direction="right"
              delay={0.12}
              reduced={reduced}
              amount={0.25}
              className="lg:col-span-6"
            >
              <form
                onSubmit={handleEnquire}
                className="rounded-2xl border border-[#E7F1EC]/40 bg-[#E7F1EC]/95 p-7 text-[#022E24] shadow-[0_32px_80px_-20px_rgba(2,46,36,0.48)] backdrop-blur-md md:rounded-[26px] md:p-10"
              >
                <span className="font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#4F8F75]">
                  Direct Villa Concierge
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-public-display)] text-2xl font-medium text-[#022E24] sm:text-[1.75rem]">
                  Plan Your Stay at Koggala Lake
                </h3>
                <p className="mt-2.5 font-[family-name:var(--font-public-body)] text-sm leading-relaxed text-[#1F4D3A]">
                  Share your email to receive seasonal availability, rates, and private villa arrangements directly from the house.
                </p>

                <div className="mt-7 flex flex-col items-stretch gap-4 sm:flex-row sm:items-end">
                  <label className="flex flex-1 flex-col gap-1.5 border-b border-[#4F8F75] pb-2 transition-colors focus-within:border-[#022E24]">
                    <span className="text-[0.65rem] font-medium uppercase tracking-[0.14em] text-[#4F8F75]">
                      Email
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm text-[#022E24] placeholder:text-[#4F8F75]/60 focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className="group inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#022E24] px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-[#E7F1EC] shadow-[0_8px_24px_rgba(2,46,36,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F4D3A]"
                  >
                    <span>Enquire Now</span>
                    <ArrowUpRight
                      size={15}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </div>
              </form>
            </CinematicReveal>
          </div>
        </PublicContainer>
      </div>
    </section>
  );
}
