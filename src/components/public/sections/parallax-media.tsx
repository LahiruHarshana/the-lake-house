"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function ParallaxMedia({ src, alt, className, sizes = "100vw", priority }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = frame.current;
    const media = image.current;
    if (!node || !media) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onScroll = () => {
      const rect = node.getBoundingClientRect();
      const view = window.innerHeight;
      if (rect.bottom < 0 || rect.top > view) return;
      const progress = (view - rect.top) / (view + rect.height);
      const offset = (progress - 0.5) * 28;
      media.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={frame} className={cn("relative overflow-hidden rounded-[2rem] bg-[#eceae4]", className)}>
      <div ref={image} className="absolute inset-0 will-change-transform">
        <Image src={src} alt={alt} fill className="object-cover" sizes={sizes} priority={priority} />
      </div>
    </div>
  );
}