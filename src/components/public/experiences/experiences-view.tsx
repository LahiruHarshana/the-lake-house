"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { localPhotographs, type PropertyPhotograph } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import {
  EditorialHeading,
  MediaBadge,
  PrimaryButton,
  PublicContainer,
  ScrollWordReveal,
  SectionLabel,
  SoftParallax,
  usePublicReducedMotion,
} from "@/components/public/openbrief";

export type ExperienceCardItem = {
  title: string;
  text: string;
  image: Pick<PropertyPhotograph, "src" | "alt"> & Partial<Pick<PropertyPhotograph, "caption" | "category">>;
};

function asPhoto(image: ExperienceCardItem["image"]): PropertyPhotograph {
  return {
    src: image.src,
    alt: image.alt,
    caption: image.caption ?? image.alt,
    category: image.category ?? "Garden",
  };
}

export function ExperiencesView({
  eyebrow,
  title,
  description,
  experiences,
  nearbyNotes,
}: {
  eyebrow: string;
  title: string;
  description: string;
  experiences: readonly ExperienceCardItem[];
  nearbyNotes: readonly string[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const reduced = usePublicReducedMotion();
  const heroPhoto = localPhotographs.jetty;

  useScopedGsap(
    trackRef,
    !reduced && experiences.length > 1,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
        const rail = railRef.current;
        if (!rail) return;
        const getTravel = () => Math.max(0, rail.scrollWidth - root.clientWidth + 48);

        gsap.to(rail, {
          x: () => -getTravel(),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${Math.max(0.08, self.progress)})`;
              }
            },
          },
        });
      });
    },
    [experiences.length],
  );

  return (
    <div className="bg-[var(--lh-background)] text-[var(--lh-ink)]">
      {/* Section A: Inset Rounded Photographic Hero */}
      <header className="pt-[calc(env(safe-area-inset-top,0px)+92px)] pb-10 lg:pt-[calc(env(safe-area-inset-top,0px)+104px)]">
        <PublicContainer>
          <div className="relative flex min-h-[clamp(26rem,64svh,44rem)] items-end overflow-hidden rounded-[var(--lh-radius-media)] bg-[var(--lh-forest-dark)]">
            <SoftParallax distance={18} className="absolute inset-[-4%]">
              <PropertyImage
                photo={heroPhoto}
                sizes="100vw"
                className="object-cover"
                priority
                loading="eager"
              />
            </SoftParallax>
            <div
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  "linear-gradient(to top, rgba(11,17,14,0.82) 0%, rgba(15,30,23,0.42) 55%, rgba(15,30,23,0.2) 100%)",
              }}
            />
            <div className="relative z-[2] grid w-full gap-6 p-6 md:p-12 lg:grid-cols-[7fr_5fr] lg:items-end lg:p-16">
              <div>
                <MediaBadge>{eyebrow}</MediaBadge>
                <EditorialHeading
                  as="h1"
                  size="h1"
                  text={title}
                  className="mt-5 max-w-[14ch] text-white"
                />
              </div>
              <p className="max-w-md text-base leading-relaxed text-[rgba(255,255,255,0.86)] md:text-lg">
                {description}
              </p>
            </div>
          </div>
        </PublicContainer>
      </header>

      {/* Section B: Introductory Statement */}
      <section className="py-12 md:py-20">
        <PublicContainer>
          <div className="border-t border-[var(--lh-border)] pt-10 md:pt-14">
            <div className="grid gap-8 lg:grid-cols-[3.5fr_8.5fr] lg:items-start">
              <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
                At the Villa
              </SectionLabel>
              <ScrollWordReveal
                text="Days unfold at your own pace — from morning boat rides off the private jetty to quiet hours beside the pool."
                tone="dark"
                className="max-w-4xl text-[clamp(1.5rem,1.2rem+1.4vw,2.65rem)] leading-[1.18] tracking-[-0.03em]"
              />
            </div>
          </div>
        </PublicContainer>
      </section>

      {/* Section C: Signature Horizontal Journey (Desktop) + Swipe Rail (Mobile) */}
      {experiences.length > 0 ? (
        <section aria-label="On-property experiences" className="py-6 md:py-12">
          <PublicContainer>
            <div
              ref={trackRef}
              className="hidden lg:block"
              style={{
                minHeight: experiences.length > 1 && !reduced ? `${experiences.length * 72}vh` : "auto",
              }}
            >
              <div className="sticky top-[96px] overflow-hidden rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-8 xl:p-12">
                <div className="mb-8 flex items-center justify-between gap-4">
                  <SectionLabel number="02" dot className="text-[var(--lh-text-muted)]">
                    Experiences
                  </SectionLabel>
                  {experiences.length > 1 ? (
                    <div className="h-[2px] w-36 overflow-hidden rounded-full bg-[var(--lh-border)]" aria-hidden="true">
                      <span
                        ref={progressRef}
                        className="block h-full w-full origin-left bg-[var(--lh-forest)]"
                        style={{ transform: "scaleX(0.08)" }}
                      />
                    </div>
                  ) : null}
                </div>

                <div ref={railRef} className="flex gap-6 will-change-transform">
                  {experiences.map((item, idx) => (
                    <article
                      key={item.title}
                      className="flex w-[34rem] shrink-0 flex-col justify-between rounded-[var(--lh-radius-card)] bg-[var(--lh-surface)] p-5"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[18px]">
                        <PropertyImage
                          photo={asPhoto(item.image)}
                          sizes="540px"
                          className="object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="mt-5 flex flex-1 flex-col justify-between">
                        <div>
                          <p className="text-xs font-medium tracking-[0.08em] text-[var(--lh-text-muted)]">
                            {String(idx + 1).padStart(2, "0")}
                          </p>
                          <h2 className="mt-2 text-2xl font-medium tracking-[-0.03em]">{item.title}</h2>
                          <p className="mt-2 text-[0.95rem] leading-relaxed text-[var(--lh-text-muted)]">
                            {item.text}
                          </p>
                        </div>
                        <Link
                          href="/contact"
                          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--lh-forest)] hover:opacity-75"
                        >
                          <span>Ask about arrangements</span>
                          <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Native Horizontal Swipe Rail */}
            <div className="flex gap-4 overflow-x-auto pb-2 lg:hidden" style={{ scrollSnapType: "x mandatory" }}>
              {experiences.map((item, idx) => (
                <article
                  key={item.title}
                  className="w-[84vw] max-w-sm shrink-0 rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-4"
                  style={{ scrollSnapAlign: "start" }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[18px]">
                    <PropertyImage photo={asPhoto(item.image)} sizes="84vw" className="object-cover" loading="lazy" />
                  </div>
                  <p className="mt-4 text-xs font-medium tracking-[0.08em] text-[var(--lh-text-muted)]">
                    {String(idx + 1).padStart(2, "0")}
                  </p>
                  <h2 className="mt-1 text-xl font-medium tracking-[-0.025em]">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--lh-text-muted)]">{item.text}</p>
                </article>
              ))}
            </div>
          </PublicContainer>
        </section>
      ) : null}

      {/* Section D & E: Forest Arrangements & Local Discovery */}
      <section className="py-12 md:py-20">
        <PublicContainer>
          <div
            className="rounded-[var(--lh-radius-media)] p-6 text-white md:p-12 lg:p-16"
            style={{
              background:
                "radial-gradient(ellipse 52% 80% at 92% 8%, rgba(154,196,94,0.18), transparent 76%), linear-gradient(135deg, #1D3D30 0%, #10291F 100%)",
            }}
          >
            <div className="grid gap-10 lg:grid-cols-[5fr_7fr]">
              <div>
                <SectionLabel number="03" dot className="text-[rgba(255,255,255,0.72)]">
                  Nearby · Not Operated by Villa
                </SectionLabel>
                <EditorialHeading
                  as="h2"
                  size="h2"
                  text="Southern Sri Lanka around Koggala."
                  className="mt-4 text-white"
                />
                <div className="mt-8">
                  <PrimaryButton href="/contact" variant="lime">
                    Ask About Arrangements
                  </PrimaryButton>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                {nearbyNotes.map((note, idx) => (
                  <div
                    key={note}
                    className="border-t border-[rgba(255,255,255,0.14)] py-6 first:border-t-0 first:pt-0"
                  >
                    <p className="text-xs font-medium tracking-[0.08em] text-[var(--lh-lime)]">
                      {String(idx + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-2 text-base leading-relaxed text-[rgba(255,255,255,0.84)] md:text-lg">
                      {note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PublicContainer>
      </section>
    </div>
  );
}
