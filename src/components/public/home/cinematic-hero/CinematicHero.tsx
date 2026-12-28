"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { propertyProfile } from "@/content/property";
import { HeroBotanical } from "./HeroDecor";
import { HeroPoster } from "./HeroPoster";
import { HeroScrollIndicator } from "./HeroScrollIndicator";
import { HeroChapterNav, HeroStoryContent, StillStories } from "./HeroStoryContent";
import { ScrollVideo } from "./ScrollVideo";
import styles from "./cinematic-hero.module.css";
import { cinematicHero } from "./hero.config";
import type { HeroCmsData } from "@/lib/hero-cms";
import { useScrollVideo } from "./useScrollVideo";

let motionKnown = false;

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onQuery = () => onChange();
  query.addEventListener("change", onQuery);
  const frame = window.requestAnimationFrame(() => {
    motionKnown = true;
    onChange();
  });
  return () => {
    window.cancelAnimationFrame(frame);
    query.removeEventListener("change", onQuery);
  };
}

function reducedSnapshot() {
  if (!motionKnown) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CinematicHero({ heroContent }: { heroContent?: HeroCmsData }) {
  const [section, setSection] = useState<HTMLElement | null>(null);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [preference, setPreference] = useState<"auto" | "still" | "motion">("auto");
  const systemReduced = useSyncExternalStore(subscribeReduced, reducedSnapshot, () => false);
  const still = !cinematicHero.scrollEnabled || failed || preference === "still" || (preference === "auto" && systemReduced);
  const stages = heroContent?.stages ?? cinematicHero.stages;
  const chapters = heroContent?.chapters ?? cinematicHero.chapters;
  const poster = heroContent?.poster ?? cinematicHero.poster;
  const posterAlt = heroContent?.posterAlt ?? "";

  useScrollVideo({ section, video, enabled: !still });

  const focalStyle = {
    "--hero-focal": cinematicHero.focal.desktop,
    "--hero-focal-tablet": cinematicHero.focal.tablet,
    "--hero-focal-mobile": cinematicHero.focal.mobile,
    "--hero-overlay": String(cinematicHero.overlayOpacity),
  } as CSSProperties;

  return (
    <section
      id="cinematic-hero"
      ref={setSection}
      className={still ? styles.staticTrack : styles.track}
      aria-labelledby="hero-heading"
      data-chrome="dark"
    >
      <div className={styles.stage} style={focalStyle} data-hero-stage="">
        <div className={styles.heroFrame}>
          <div className={styles.mediaFrame} data-media-frame="">
            <HeroPoster hidden={!still && frameReady} src={poster} alt={posterAlt} />
            {still ? null : (
              <ScrollVideo onVideo={setVideo} onFrame={() => setFrameReady(true)} onError={() => setFailed(true)} />
            )}
          </div>
          <div className={styles.shadeTop} />
          <div className={styles.shadeBottom} />
          <div className={styles.shadeSide} data-shade-side="" />

          {still ? (
            <HeroStoryContent stages={stages.filter((stage) => stage.id === "lake")} />
          ) : (
            <HeroStoryContent stages={stages} />
          )}

          {/* Bottom-right glass enquiry panel (Screenshot 01) */}
          <aside className={styles.infoPanel} aria-label="Stay enquiries" data-hero-info-panel="">
            <div className={styles.infoLabelRow}>
              <span className={styles.limeDot} aria-hidden="true" />
              <span className={styles.infoLabel}>Stay Enquiries</span>
            </div>
            <p className={styles.infoTitle}>
              {propertyProfile.shortName} · {propertyProfile.address.locality}
            </p>
            <p className={styles.infoCopy}>
              Enquire directly for seasonal availability and bespoke stays by the lake.
            </p>
            <div className={styles.infoDivider} />
            <Link href="/contact" className={styles.infoLink}>
              <span>Direct Enquiry</span>
              <span className={styles.infoArrow} aria-hidden="true">
                <ArrowUpRight size={15} />
              </span>
            </Link>
          </aside>

          {still ? null : <HeroBotanical />}
          {still ? null : <HeroChapterNav chapters={chapters} />}
          {still ? null : <HeroScrollIndicator />}
          {still ? null : (
            <div className={styles.exitWelcome} data-exit-welcome="" aria-hidden="true">
              <p className={styles.exitEyebrow}>Welcome to The Lake House</p>
              <p className={styles.exitHeading}>
                A quieter side of <em>Sri Lanka.</em>
              </p>
            </div>
          )}
          <button
            type="button"
            className={styles.motionToggle}
            data-motion-toggle=""
            onClick={() => {
              const nextStill = !still;
              setPreference(nextStill ? "still" : "motion");
              window.dispatchEvent(new CustomEvent("lhk:motion-preference", { detail: { still: nextStill } }));
            }}
          >
            {still ? "Play with scroll" : "Reduce motion"}
          </button>
        </div>
      </div>
      {still ? <StillStories stages={stages} /> : null}
    </section>
  );
}
