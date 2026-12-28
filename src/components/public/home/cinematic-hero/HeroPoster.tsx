import Image from "next/image";
import { cn } from "@/lib/cn";
import styles from "./cinematic-hero.module.css";
import { cinematicHero } from "./hero.config";

export function HeroPoster({
  hidden,
  src = cinematicHero.poster,
  alt = "",
}: {
  hidden: boolean;
  src?: string;
  alt?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority
      sizes="100vw"
      className={cn(styles.poster, hidden && styles.posterHidden)}
    />
  );
}
