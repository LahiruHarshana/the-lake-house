"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { cn } from "@/lib/cn";

export function usePublicReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);

    const onManual = (event: Event) => {
      const detail = (event as CustomEvent<{ still?: boolean }>).detail;
      if (typeof detail?.still === "boolean") {
        setReduced(detail.still || mq.matches);
      }
    };
    window.addEventListener("lhk:motion-preference", onManual);

    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("lhk:motion-preference", onManual);
    };
  }, []);

  return reduced;
}

export function ImageMaskReveal({
  children,
  className,
  radius = "24px",
}: {
  children: ReactNode;
  className?: string;
  radius?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePublicReducedMotion();

  useScopedGsap(
    ref,
    !reduced,
    ({ gsap, root }) => {
      const inner = root.querySelector<HTMLElement>("[data-mask-inner]");
      gsap.fromTo(
        root,
        { clipPath: `inset(10% 0% 0% 0% round ${radius})` },
        {
          clipPath: `inset(0% 0% 0% 0% round ${radius})`,
          duration: 1.0,
          ease: "power3.out",
          scrollTrigger: { trigger: root, start: "top 84%", once: true },
        },
      );
      if (inner) {
        gsap.fromTo(
          inner,
          { scale: 1.045 },
          {
            scale: 1,
            duration: 1.15,
            ease: "power3.out",
            scrollTrigger: { trigger: root, start: "top 84%", once: true },
          },
        );
      }
    },
    [radius],
  );

  return (
    <div ref={ref} className={cn("overflow-hidden", className)} style={{ borderRadius: radius }}>
      <div data-mask-inner="" className="relative h-full w-full">
        {children}
      </div>
    </div>
  );
}

export function CinematicImageExpand({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePublicReducedMotion();

  useScopedGsap(
    ref,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const inner = root.querySelector<HTMLElement>("[data-expand-inner]");
        gsap.set(root, { clipPath: "inset(0% 8% 0% 8% round 32px)" });
        if (inner) gsap.set(inner, { scale: 1.07 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top 84%", end: "center 45%", scrub: true },
        });
        tl.to(root, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1 }, 0);
        if (inner) tl.to(inner, { scale: 1, duration: 1 }, 0);
      });
    },
    [],
  );

  return (
    <div ref={ref} className={cn("overflow-hidden rounded-[var(--lh-radius-media,32px)]", className)}>
      <div data-expand-inner="" className="relative h-full w-full">
        {children}
      </div>
    </div>
  );
}

export function SoftParallax({
  children,
  distance = 20,
  className,
}: {
  children: ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePublicReducedMotion();

  useScopedGsap(
    ref,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.fromTo(
          root,
          { y: -distance },
          {
            y: distance,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    },
    [distance],
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
