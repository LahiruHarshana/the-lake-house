"use client";

import { useEffect, useRef } from "react";
import styles from "./cinematic-hero.module.css";
import { cinematicHero } from "./hero.config";

type Props = {
  onVideo: (node: HTMLVideoElement | null) => void;
  onFrame: () => void;
  onError: () => void;
};

const VIDEO_ID = "lake-house-hero-video";

function pickSource(isMobile: boolean) {
  const webm = isMobile ? cinematicHero.mobileWebm : cinematicHero.desktopWebm;
  const mp4 = isMobile ? cinematicHero.mobileMp4 : cinematicHero.desktopMp4;
  const probe = document.createElement("video");
  const canWebm = probe.canPlayType('video/webm; codecs="vp9"') !== "";
  return canWebm ? { src: webm, type: "video/webm", kind: "webm" } : { src: mp4, type: "video/mp4", kind: "mp4" };
}

export function ScrollVideo({ onVideo, onFrame, onError }: Props) {
  const onFrameRef = useRef(onFrame);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onFrameRef.current = onFrame;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    const media = document.getElementById(VIDEO_ID);
    if (!(media instanceof HTMLVideoElement)) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) {
      onErrorRef.current();
      return;
    }

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    let mobile = mobileQuery.matches;

    const mountSource = (isMobile: boolean, ratio: number | null) => {
      media.dataset.ready = "false";
      const next = pickSource(isMobile);
      media.replaceChildren();
      const source = document.createElement("source");
      source.src = next.src;
      source.type = next.type;
      source.dataset.kind = next.kind;
      media.append(source);
      const onData = () => {
        media.pause();
        if (ratio !== null && Number.isFinite(media.duration) && media.duration > 0) {
          const time = Math.min(ratio * media.duration, Math.max(media.duration - 0.04, 0));
          if (time > 0.05) {
            media.currentTime = time;
            return;
          }
        }
        media.dataset.ready = "true";
        onFrameRef.current();
      };
      media.addEventListener("loadeddata", onData, { once: true });
      media.load();
    };

    const onMediaError = () => {
      const source = media.querySelector("source");
      const mp4 = mobile ? cinematicHero.mobileMp4 : cinematicHero.desktopMp4;
      if (source?.dataset.kind === "webm") {
        source.src = mp4;
        source.type = "video/mp4";
        source.dataset.kind = "mp4";
        media.load();
        return;
      }
      onErrorRef.current();
    };

    media.addEventListener("error", onMediaError);
    mountSource(mobile, null);

    const onChange = () => {
      const nextMobile = mobileQuery.matches;
      if (nextMobile === mobile) return;
      const ratio = Number.isFinite(media.duration) && media.duration > 0 ? media.currentTime / media.duration : 0;
      mobile = nextMobile;
      mountSource(mobile, ratio);
    };
    mobileQuery.addEventListener("change", onChange);

    return () => {
      mobileQuery.removeEventListener("change", onChange);
      media.removeEventListener("error", onMediaError);
      media.pause();
    };
  }, []);

  return (
    <video
      id={VIDEO_ID}
      ref={onVideo}
      className={styles.video}
      muted
      playsInline
      preload="auto"
      controls={false}
      disablePictureInPicture
      aria-hidden="true"
      onSeeked={(event) => {
        const media = event.currentTarget;
        media.dataset.ready = "true";
        onFrameRef.current();
      }}
    />
  );
}
