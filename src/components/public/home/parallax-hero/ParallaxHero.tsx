"use client";

import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HeroCmsData } from "@/lib/hero-cms";

export function ParallaxHero({ heroContent }: { heroContent?: HeroCmsData }) {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [manualReduced, setManualReduced] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const onManualPreference = (event: Event) => {
      const detail = (event as CustomEvent<{ still?: boolean }>).detail;
      if (typeof detail?.still === "boolean") {
        setManualReduced(detail.still);
      }
    };
    window.addEventListener("lhk:motion-preference", onManualPreference);
    return () => window.removeEventListener("lhk:motion-preference", onManualPreference);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const reduced = Boolean(prefersReducedMotion) || manualReduced;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Silky-smooth spring interpolation
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 26,
    mass: 0.5,
  });

  // Layer 1 (Sky Background): subtle push & zoom
  const skyY = useTransform(smoothProgress, [0, 1], reduced ? ["0%", "0%"] : ["0%", "8%"]);
  const skyScale = useTransform(smoothProgress, [0, 1], reduced ? [1, 1] : [1, 1.05]);

  // Layer 2 (Massive Title Text): sits prominently behind villa roofline, sinks deeper behind villa on scroll
  const textY = useTransform(
    smoothProgress,
    [0, 0.55, 1],
    reduced ? ["0%", "0%", "0%"] : ["0%", "48%", "75%"],
  );
  const textScale = useTransform(
    smoothProgress,
    [0, 0.6, 1],
    reduced ? [1, 1, 1] : [1, 0.96, 0.92],
  );
  const textOpacity = useTransform(
    smoothProgress,
    [0, 0.45, 0.8],
    reduced ? [1, 1, 1] : [1, 0.95, 0.15],
  );

  // Layer 3 (Main Villa): grounded, gently lifts into prominence as text drops behind it
  const villaY = useTransform(smoothProgress, [0, 1], reduced ? ["0%", "0%"] : ["0%", "-6%"]);
  const villaScale = useTransform(smoothProgress, [0, 1], reduced ? [1, 1] : [1, 1.04]);

  // Layer 4 (Rising Cloud Curtain + #E7F1EC Section 2 Base):
  // On mobile, rises faster early in the scroll so the cloud transition arrives sooner;
  // desktop keeps the exact [0, 0.35, 1] -> ["100%", "74%", "0%"] choreography.
  const cloudCurtainY = useTransform(
    smoothProgress,
    isMobile ? [0, 0.22, 0.72] : [0, 0.35, 1],
    reduced
      ? ["100%", "100%", "100%"]
      : isMobile
        ? ["100%", "50%", "0%"]
        : ["100%", "74%", "0%"],
  );

  // Top editorial intro & CTAs fade out smoothly as scroll begins
  const uiOpacity = useTransform(smoothProgress, [0, 0.25], reduced ? [1, 1] : [1, 0]);
  const uiY = useTransform(smoothProgress, [0, 0.25], reduced ? [0, 0] : [0, -16]);

  const lakeStage = heroContent?.stages.find((stage) => stage.id === "lake");
  const subtitle =
    lakeStage?.description?.trim() ||
    "A private lakeside sanctuary in Koggala, designed for unhurried living, calm architecture, and timeless coastal warmth.";
  const primaryCta = lakeStage?.primaryCta ?? { label: "Book Your Stay", href: "/booking" };
  const secondaryCta = lakeStage?.secondaryCta ?? {
    label: "Explore the Villa",
    href: "#welcome",
  };

  return (
    <section
      id="cinematic-hero"
      ref={containerRef}
      aria-labelledby="hero-heading"
      data-chrome="light"
      className={
        reduced
          ? "relative h-[100svh] min-h-[640px] w-full bg-[#E7F1EC] md:min-h-[680px]"
          : "relative h-[200vh] w-full bg-[#E7F1EC] md:h-[220vh]"
      }
    >
      <div
        className="sticky top-0 h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#E7F1EC] md:min-h-[680px]"
        data-hero-stage=""
      >
        {/* Layer 1 (z-0): Pure User-Generated Cloudy Sky Background */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full will-change-transform"
          style={{ y: skyY, scale: skyScale }}
        >
          <Image
            src="/images/parallax/layer-1-bg.webp"
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>

        {/* Top Editorial Row (z-[35]): compact on mobile so it never overlaps title, unchanged on desktop */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-[76px] z-[35] mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-5 sm:top-20 sm:gap-3 sm:px-8 md:top-24 md:flex-row md:items-end md:gap-4 lg:px-14"
          style={{ opacity: uiOpacity, y: uiY }}
        >
          <p className="font-[family-name:var(--font-public-body)] text-xs font-medium uppercase tracking-[0.14em] text-[#022E24] md:text-lg md:normal-case md:tracking-[0.02em]">
            Welcome to Koggala Lake
          </p>

          <div className="pointer-events-auto flex max-w-md flex-col items-start gap-2.5 md:gap-3.5">
            <p className="font-[family-name:var(--font-public-body)] text-[0.8125rem] leading-snug text-[#1F4D3A] sm:text-sm md:text-base md:leading-relaxed">
              {subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2 md:gap-2.5">
              <Link
                href={primaryCta.href}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#022E24] px-4 py-1.5 font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.11em] !text-[#E7F1EC] shadow-[0_6px_18px_rgba(2,46,36,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1F4D3A] md:min-h-[40px] md:gap-2 md:px-5 md:py-2 md:text-[0.7rem] md:tracking-[0.12em]"
              >
                <span>{primaryCta.label}</span>
                <ArrowUpRight size={13} aria-hidden="true" className="md:h-[14px] md:w-[14px]" />
              </Link>

              <Link
                href={secondaryCta.href}
                className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-[#022E24]/30 bg-[#E7F1EC]/35 px-4 py-1.5 font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.11em] !text-[#022E24] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#022E24]/10 md:min-h-[40px] md:bg-transparent md:px-5 md:py-2 md:text-[0.7rem] md:tracking-[0.12em]"
              >
                {secondaryCta.label}
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Layer 2 (z-20): Crisp HTML Display Text ("THE LAKE HOUSE") — positioned cleanly below mobile HUD and behind villa roofline */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-[35%] z-20 flex items-center justify-center px-3 will-change-transform sm:top-[32%] md:top-[25%] lg:top-[24%]"
          style={{ y: textY, scale: textScale, opacity: textOpacity }}
        >
          <h1
            id="hero-heading"
            className="select-none text-center font-[family-name:var(--font-public-display)] text-[clamp(2.55rem,11vw,12.5rem)] font-medium uppercase leading-[0.9] tracking-[-0.02em] bg-gradient-to-b from-[#022E24] via-[#022E24] to-[#1F4D3A]/75 bg-clip-text text-transparent md:leading-[0.88]"
          >
            The Lake House
          </h1>
        </motion.div>

        {/* Layer 3 (z-30): Full-Bleed Main Villa + Pool + Lawn — framed higher on mobile portrait so title sits right behind roofline */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-14%] z-30 h-full w-full will-change-transform sm:bottom-[-18%] md:bottom-[-30%] lg:bottom-[-34%]"
          style={{ y: villaY, scale: villaScale, transformOrigin: "center bottom" }}
        >
          <div className="relative h-full w-full">
            <Image
              src="/images/parallax/layer-3-villa.webp"
              alt="The Lake House Koggala villa"
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover object-bottom"
            />
          </div>
        </motion.div>

        {/* Layer 4 (z-40): Rising Cloud Curtain (layer-5-cloud.png) seamlessly matching #E7F1EC Section 2 */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[100%] w-full will-change-transform"
          style={{ y: cloudCurtainY }}
        >
          <div className="relative h-full w-full">
            <Image
              src="/images/parallax/layer-5-cloud.webp"
              alt=""
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover object-top"
            />
          </div>
          {/* Bottom-only color bridge so the cloud base matches #E7F1EC Section 2 with zero seam */}
          <div
            className="absolute inset-x-0 bottom-0 h-[32%]"
            style={{
              background:
                "linear-gradient(to bottom, rgba(231, 241, 236, 0) 0%, rgba(231, 241, 236, 0.88) 55%, #E7F1EC 100%)",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
