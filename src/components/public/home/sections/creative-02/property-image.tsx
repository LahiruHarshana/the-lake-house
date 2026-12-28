"use client";

import Image from "next/image";
import { useState } from "react";
import type { PropertyPhotograph } from "@/content/property";
import styles from "./creative-home.module.css";

type PropertyImageProps = {
  photo: PropertyPhotograph;
  className?: string;
  sizes: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  fill?: boolean;
  width?: number;
  height?: number;
};

export function PropertyImage({
  photo,
  className,
  sizes,
  priority,
  loading = "lazy",
  fill = true,
  width,
  height,
}: PropertyImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={styles.imageFallback} role="img" aria-label={photo.alt}>
        <p className={styles.imageFallbackCaption}>{photo.caption}</p>
        <p className={styles.imageFallbackNote}>Photograph unavailable. The gallery and CMS still list this asset for administrators to replace when needed.</p>
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        className={className}
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : loading}
        fetchPriority={priority ? "high" : undefined}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={width ?? 1200}
      height={height ?? 900}
      className={className}
      sizes={sizes}
      priority={priority}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}