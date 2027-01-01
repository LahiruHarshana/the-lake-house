"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EditorialHeading, PublicContainer } from "@/components/public/openbrief";
import {
  CinematicReveal,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";

export type PublicReviewItem = {
  id: string;
  guestName: string;
  body: string;
  rating?: number | null;
  source?: string | null;
  publishedOn?: string | null;
};

const REVIEW_SPOTLIGHT_MS = 4200;

export function ReviewsSection({ reviews }: { reviews: readonly PublicReviewItem[] }) {
  const reduced = useCinematicReducedMotion();
  const visibleReviews = reviews.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const spotlight = hoveredIndex !== null ? hoveredIndex : activeIndex;

  useEffect(() => {
    if (reduced || hoveredIndex !== null || visibleReviews.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleReviews.length);
    }, REVIEW_SPOTLIGHT_MS);
    return () => window.clearInterval(timer);
  }, [reduced, hoveredIndex, visibleReviews.length]);

  if (visibleReviews.length === 0) return null;

  return (
    <section
      className="public-section relative overflow-hidden bg-[#E7F1EC] py-16 text-[#022E24] md:py-24"
      aria-labelledby="reviews-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1320px]">
          {/* Centered Top-Down Editorial Header */}
          <CinematicReveal
            direction="down"
            reduced={reduced}
            amount={0.35}
            className="flex flex-col items-center text-center"
          >
            <span className="mb-3 inline-flex items-center gap-2 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#4F8F75]">
              <Sparkles size={12} aria-hidden="true" />
              Guest Reflections
            </span>
            <EditorialHeading
              as="h2"
              id="reviews-heading"
              size="h2"
              text="What Our Guests Say"
              className="uppercase tracking-[0.04em] text-[#022E24]"
            />
            <motion.span
              initial={reduced ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE_CINEMATIC }}
              className="mt-4 block h-px w-14 origin-center bg-[#4F8F75]"
              aria-hidden="true"
            />
          </CinematicReveal>

          {/* 3-Column Modern Review Cards with Side-to-Side & Upward Entrance + Auto-Spotlight */}
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {visibleReviews.map((review, idx) => {
              const isActive = idx === spotlight;
              const initialOffset =
                idx === 0
                  ? { opacity: 0, x: -32, y: 12 }
                  : idx === 2
                    ? { opacity: 0, x: 32, y: 12 }
                    : { opacity: 0, x: 0, y: 34 };

              return (
                <motion.article
                  key={review.id}
                  onMouseEnter={() => {
                    setHoveredIndex(idx);
                    setActiveIndex(idx);
                  }}
                  onMouseLeave={() => setHoveredIndex(null)}
                  initial={reduced ? false : initialOffset}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.85,
                    delay: reduced ? 0 : idx * 0.1,
                    ease: EASE_CINEMATIC,
                  }}
                  className="group relative"
                >
                  <motion.div
                    animate={
                      reduced
                        ? undefined
                        : isActive
                          ? { y: -8, scale: 1.015 }
                          : { y: 0, scale: 1 }
                    }
                    transition={{ type: "spring", stiffness: 190, damping: 24 }}
                    className={`flex h-full flex-col justify-between rounded-2xl border p-7 transition-all duration-500 md:rounded-[24px] md:p-8 ${
                      isActive
                        ? "border-[#4F8F75] bg-[#022E24] text-[#E7F1EC] shadow-[0_28px_64px_-18px_rgba(2,46,36,0.32)]"
                        : "border-[#9FC3B2]/70 bg-[#E7F1EC] text-[#022E24] shadow-[0_12px_34px_-16px_rgba(2,46,36,0.1)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.14em] transition-colors ${
                            isActive
                              ? "bg-[#E7F1EC]/15 text-[#9FC3B2]"
                              : "bg-[#9FC3B2]/30 text-[#1F4D3A]"
                          }`}
                        >
                          ★ {review.rating ?? 5}.0
                        </span>
                        <span
                          className={`font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.14em] ${
                            isActive ? "text-[#9FC3B2]" : "text-[#4F8F75]"
                          }`}
                        >
                          {review.source || "The Lake House"}
                        </span>
                      </div>

                      <p
                        className={`mt-6 font-[family-name:var(--font-public-body)] text-[0.98rem] leading-[1.7] ${
                          isActive ? "text-[#E7F1EC]/90" : "text-[#1F4D3A]"
                        }`}
                      >
                        &ldquo;{review.body}&rdquo;
                      </p>
                    </div>

                    <div className="mt-7">
                      <div
                        className={`flex items-center justify-between border-t pt-4 text-xs ${
                          isActive ? "border-[#E7F1EC]/15" : "border-[#9FC3B2]/70"
                        }`}
                      >
                        <span
                          className={`font-medium ${
                            isActive ? "text-[#E7F1EC]" : "text-[#022E24]"
                          }`}
                        >
                          {review.guestName}
                          {review.publishedOn ? ` · ${review.publishedOn}` : ""}
                        </span>
                        <Link
                          href="/rooms"
                          className={`inline-flex items-center gap-1 font-medium uppercase tracking-[0.12em] transition-colors ${
                            isActive
                              ? "text-[#9FC3B2] hover:text-[#E7F1EC]"
                              : "text-[#022E24] hover:text-[#4F8F75]"
                          }`}
                        >
                          <span>View Villa</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      </div>

                      {/* Auto-Spotlight Progress Line */}
                      <div
                        className={`mt-4 h-[2px] w-full overflow-hidden rounded-full ${
                          isActive ? "bg-[#E7F1EC]/15" : "bg-transparent"
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            key={`rev-bar-${idx}-${hoveredIndex === null ? activeIndex : "hover"}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration:
                                hoveredIndex !== null || reduced
                                  ? 0.25
                                  : REVIEW_SPOTLIGHT_MS / 1000,
                              ease: "linear",
                            }}
                            style={{ transformOrigin: "left" }}
                            className="h-full w-full rounded-full bg-[#9FC3B2]"
                          />
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
