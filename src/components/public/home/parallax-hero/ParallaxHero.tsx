"use client";

import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { HeroCmsData } from "@/lib/hero-cms";

function subscribeMobile(onChange: () => void) {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

const LAYER_IMAGE_STYLE: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
  objectPosition: "center bottom",
  pointerEvents: "none",
  willChange: "transform",
};

const TREE_MASK_STYLE: React.CSSProperties = {
  maskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 95%)",
  WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 95%)",
};

export function ParallaxHero({ heroContent }: { heroContent?: HeroCmsData }) {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [manualReduced, setManualReduced] = useState(false);
  const isMobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, () => false);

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

  const reduced = Boolean(prefersReducedMotion) || manualReduced;
  const travelScale = reduced ? 0 : isMobile ? 0.65 : 1;

  // Scroll-driven 3D parallax
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.0005,
  });

  // Subtle desktop pointer-driven micro-parallax (-1 to 1)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 90, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 90, damping: 24 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || isMobile || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // Layer 1 (Background Jungle & Sky) — subtle distant drift
  const l1ScrollY = useTransform(smoothProgress, [0, 1], [0, 6 * travelScale]);
  const l1PtrX = useTransform(smoothPointerX, [-1, 1], reduced || isMobile ? [0, 0] : [4, -4]);
  const l1PtrY = useTransform(smoothPointerY, [-1, 1], reduced || isMobile ? [0, 0] : [3, -3]);
  const l1Scale = useTransform(smoothProgress, [0, 1], [1.04, reduced ? 1.04 : 1.08]);
  const l1Transform = useMotionTemplate`translate3d(${l1PtrX}px, calc(${l1ScrollY}% + ${l1PtrY}px), 0) scale(${l1Scale})`;

  // Layer 2 (Villa & Infinity Pool) — gentle depth, keeps pool clearly visible
  const l2ScrollY = useTransform(smoothProgress, [0, 1], [0, 3 * travelScale]);
  const l2PtrX = useTransform(smoothPointerX, [-1, 1], reduced || isMobile ? [0, 0] : [8, -8]);
  const l2PtrY = useTransform(smoothPointerY, [-1, 1], reduced || isMobile ? [0, 0] : [5, -5]);
  const l2Scale = useTransform(smoothProgress, [0, 1], [1.02, reduced ? 1.02 : 1.05]);
  const l2Transform = useMotionTemplate`translate3d(${l2PtrX}px, calc(${l2ScrollY}% + ${l2PtrY}px), 0) scale(${l2Scale})`;

  // Layer 3 (Lawn, Boulder & Side Bushes) — ultra-gentle shift, never covers the pool
  const l3ScrollY = useTransform(smoothProgress, [0, 1], [0, -3 * travelScale]);
  const l3PtrX = useTransform(smoothPointerX, [-1, 1], reduced || isMobile ? [0, 0] : [12, -12]);
  const l3PtrY = useTransform(smoothPointerY, [-1, 1], reduced || isMobile ? [0, 0] : [6, -6]);
  const l3Scale = useTransform(smoothProgress, [0, 1], [1.02, reduced ? 1.02 : 1.04]);
  const l3Transform = useMotionTemplate`translate3d(${l3PtrX}px, calc(${l3ScrollY}% + ${l3PtrY}px), 0) scale(${l3Scale})`;

  // Layer 4 (Foreground Tree & Canopy) — subtle horizontal + vertical parallax
  const l4ScrollX = useTransform(smoothProgress, [0, 1], [0, 1.5 * travelScale]);
  const l4ScrollY = useTransform(smoothProgress, [0, 1], [0, -6 * travelScale]);
  const l4PtrX = useTransform(smoothPointerX, [-1, 1], reduced || isMobile ? [0, 0] : [18, -18]);
  const l4PtrY = useTransform(smoothPointerY, [-1, 1], reduced || isMobile ? [0, 0] : [9, -9]);
  const l4Scale = useTransform(smoothProgress, [0, 1], [1.03, reduced ? 1.03 : 1.08]);
  const l4Transform = useMotionTemplate`translate3d(calc(${l4ScrollX}% + ${l4PtrX}px), calc(${l4ScrollY}% + ${l4PtrY}px), 0) scale(${l4Scale})`;

  // Hero Text & CTA — smoothly fades out and drifts slightly upward on scroll
  const overlayOpacity = useTransform(smoothProgress, [0, 0.55], [1, reduced ? 1 : 0]);
  const overlayY = useTransform(smoothProgress, [0, 0.55], [0, reduced ? 0 : -28]);
  const overlayTransform = useMotionTemplate`translate3d(0, ${overlayY}px, 0)`;

  // Minimal scroll indicator fade-out
  const scrollCueOpacity = useTransform(smoothProgress, [0, 0.22], [1, 0]);

  const lakeStage = heroContent?.stages.find((stage) => stage.id === "lake");
  const subtitle = lakeStage?.description?.trim() || "A private lakeside sanctuary near Galle.";
  const primaryCta = lakeStage?.primaryCta ?? { label: "Book Your Stay", href: "/booking" };
  const secondaryCta = lakeStage?.secondaryCta ?? {
    label: "Explore The Lake House",
    href: "#welcome",
  };

  return (
    <section
      id="cinematic-hero"
      ref={containerRef}
      aria-labelledby="hero-heading"
      data-chrome="dark"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={
        reduced ? "relative h-screen w-full bg-[#0B110E]" : "relative h-[135vh] w-full bg-[#0B110E]"
      }
    >
      <div
        className="sticky top-0 h-screen w-full overflow-hidden bg-[#0B110E]"
        data-hero-stage=""
      >
        {/* Layer 1: Background Jungle & Sky */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={{
            zIndex: 1,
            transform: l1Transform,
            transformOrigin: "center bottom",
          }}
        >
          <Image
            src="/images/parallax/layer-1-bg.jpg"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            quality={85}
            style={LAYER_IMAGE_STYLE}
          />
        </motion.div>

        {/* Layer 2: Villa & Infinity Pool */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={{
            zIndex: 2,
            transform: l2Transform,
            transformOrigin: "center bottom",
          }}
        >
          <Image
            src="/images/parallax/layer-2-villa.png"
            alt="The Lake House Koggala villa and infinity pool overlooking Koggala Lake"
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            quality={85}
            style={LAYER_IMAGE_STYLE}
          />
        </motion.div>

        {/* Layer 3: Lawn, Boulder & Side Bushes */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={{
            zIndex: 3,
            transform: l3Transform,
            transformOrigin: "center bottom",
          }}
        >
          <Image
            src="/images/parallax/layer-3-lawn.png"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            quality={85}
            style={LAYER_IMAGE_STYLE}
          />
        </motion.div>

        {/* Layer 4: Foreground Tree & Canopy (with soft bottom mask to blend trunk into lawn) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
          style={{
            zIndex: 4,
            transform: l4Transform,
            transformOrigin: "right bottom",
            ...TREE_MASK_STYLE,
          }}
        >
          <Image
            src="/images/parallax/layer-4-tree.png"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            quality={85}
            style={LAYER_IMAGE_STYLE}
          />
        </motion.div>

        {/* Warm golden-hour atmospheric glow + velvety lower-left scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            zIndex: 4,
            background:
              "radial-gradient(circle at 20% 14%, rgba(255, 240, 200, 0.14) 0%, transparent 52%), radial-gradient(ellipse 68% 60% at 14% 88%, rgba(6, 14, 10, 0.72) 0%, rgba(6, 14, 10, 0.34) 54%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            zIndex: 4,
            background:
              "linear-gradient(180deg, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0) 24%, rgba(0, 0, 0, 0) 64%, rgba(6, 12, 9, 0.58) 100%)",
          }}
        />

        {/* Overlay UI (z-index: 5) — Lower-left editorial alignment */}
        <motion.div
          className="pointer-events-none relative mx-auto flex h-full w-full max-w-[var(--lh-max-w,1640px)] flex-col justify-end px-[var(--lh-gutter,16px)] pb-16 sm:pb-10 md:pb-12 lg:px-12"
          style={{
            zIndex: 5,
            opacity: overlayOpacity,
            transform: overlayTransform,
            willChange: "transform, opacity",
          }}
        >
          <motion.div
            className="max-w-2xl"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/25 px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--lh-lime,#C8F169)]" aria-hidden="true" />
              <span className="font-[family-name:var(--font-public-body)] text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-white/90">
                Koggala Lake · Habaraduwa, Sri Lanka
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-[family-name:var(--font-public-display)] text-[clamp(2.85rem,1.9rem+4.5vw,5.5rem)] !font-light leading-[0.95] tracking-[-0.04em] text-white [text-shadow:0_6px_32px_rgba(0,0,0,0.45)]"
            >
              The Lake House{" "}
              <em className="font-[family-name:var(--font-public-serif)] font-normal italic tracking-[-0.02em] text-white/95">
                Koggala
              </em>
            </h1>

            <p className="mt-4 max-w-md font-[family-name:var(--font-public-body)] text-[clamp(1rem,0.95rem+0.25vw,1.15rem)] font-normal leading-[1.55] text-white/90 [text-shadow:0_2px_18px_rgba(0,0,0,0.5)]">
              {subtitle}
            </p>

            <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href={primaryCta.href}
                className="group inline-flex min-h-[48px] items-center gap-3 rounded-full bg-white px-6 py-3 font-[family-name:var(--font-public-body)] text-[0.9375rem] font-medium !text-neutral-900 shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95"
              >
                <span>{primaryCta.label}</span>
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href={secondaryCta.href}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/35 bg-white/15 px-6 py-3 font-[family-name:var(--font-public-body)] text-[0.9375rem] font-medium !text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/55 hover:bg-white/25"
              >
                <span>{secondaryCta.label}</span>
              </Link>
            </div>
          </motion.div>
        </motion.div>

        {/* Minimal centered scroll indicator */}
        {reduced ? null : (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5"
            style={{ zIndex: 5, opacity: scrollCueOpacity }}
          >
            <span className="font-[family-name:var(--font-public-body)] text-[0.625rem] font-medium uppercase tracking-[0.26em] text-white/80 [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]">
              Scroll
            </span>
            <motion.span
              className="block h-6 w-px origin-top bg-gradient-to-b from-white/85 to-transparent"
              animate={{ scaleY: [0.45, 1, 0.45], opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
        )}
      </div>
    </section>
  );
}
