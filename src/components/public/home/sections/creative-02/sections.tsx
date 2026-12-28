"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  amenities,
  nearbyNotes,
  onPropertyExperiences,
  propertyProfile,
  type PropertyPhotograph,
} from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import type { PublishedRoom } from "@/types/published-room";
import { sectionPhotos } from "./media-plan";
import { PropertyImage } from "./property-image";
import styles from "./creative-home.module.css";
import { lineReveal, maskReveal, parallaxY } from "./gsap";
import { CinematicWelcomeSection } from "./cinematic-welcome";

type HomeProps = { home?: HomeSectionsContent };

export function CreativeWelcomeSection({ home = defaultHomeSections }: HomeProps) {
  return <CinematicWelcomeSection home={home} />;
}

type StayProps = HomeProps & {
  rooms?: PublishedRoom[];
  roomsOrigin?: PublishedRoom["origin"];
};

export function CreativeStaySection({ home = defaultHomeSections, rooms = [], roomsOrigin }: StayProps) {
  const [active, setActive] = useState(0);
  const room = rooms[active];
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cleanup = () => {};
    void lineReveal(root, "[data-stay-reveal]").then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  return (
    <section id="stay" ref={rootRef} className={`${styles.journey} ${styles.stay}`} data-journey-section="stay">
      <div className={styles.shell}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className={styles.eyebrow}>{home.stay.eyebrow}</p>
            <h2 className={`${styles.editorialH2} mt-3 max-w-xl`}>
              <span className={styles.lineMask}>
                <span data-stay-reveal="">{home.stay.heading}</span>
              </span>
            </h2>
          </div>
          <Link href={home.stay.cta.href} className={styles.ctaLine}>
            {home.stay.cta.label}
          </Link>
        </div>
        {roomsOrigin === "official-website" ? <p className={styles.stayDisclosure}>{roomsOriginLabel}</p> : null}
        <div className={styles.stayLayout}>
          <div className={styles.stayVisual} aria-live="polite">
            <StayVisual room={room} index={active} />
          </div>
          <div>
            <div className={styles.stayRoomList} role="tablist" aria-label="Room types">
              {rooms.map((item, index) => (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  data-active={index === active ? "true" : "false"}
                  className={styles.stayRoomBtn}
                  onClick={() => setActive(index)}
                >
                  <span className="text-sm tracking-[0.14em] text-[var(--j-muted)] uppercase">0{index + 1}</span>
                  <span className="font-[family-name:var(--font-cormorant)] text-2xl">{item.name}</span>
                  <span className={styles.stayRoomMeta}>{item.viewType}</span>
                </button>
              ))}
            </div>
            {room ? (
              <div className={styles.stayPanel} role="tabpanel">
                <h3>{room.name}</h3>
                <p className={`${styles.lead} mt-4 text-base`}>{room.summary}</p>
                <p className="mt-3 text-sm text-[var(--j-muted)]">{room.bedConfiguration}</p>
                <p className="text-sm text-[var(--j-muted)]">{room.bathroom}</p>
                <ul className="mt-4 space-y-1 text-sm">
                  {room.facilities.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link href={`/rooms/${room.slug}`} className={`${styles.ctaLine} mt-6`}>
                  View room
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

const roomsOriginLabel =
  "Room names come from the official Lake House website. Nightly rates, guest counts, and room-specific photographs are not published there, so none are shown as room-specific imagery here.";

const sharedMoodPhotos = sectionPhotos.stayMood;

function StayVisual({ room, index }: { room?: PublishedRoom; index: number }) {
  const mood = sharedMoodPhotos[index % sharedMoodPhotos.length]!;
  return (
    <div className="relative h-full min-h-[inherit] w-full">
      <PropertyImage
        key={mood.src}
        photo={{ ...mood, alt: `Shared property view — not a photograph of ${room?.name ?? "this room"}` }}
        className="object-cover transition-opacity duration-700"
        sizes="(max-width: 1024px) 100vw, 55vw"
      />
      <div className={styles.stayPlaceholder}>
        <p className={styles.stayPlaceholderNum}>0{index + 1}</p>
        <p className={styles.stayPlaceholderNote}>
          Property atmosphere only — not room-specific photography. Administrators can assign verified room images in the CMS when available.
        </p>
      </div>
    </div>
  );
}

export function CreativeShowcaseSection({ home = defaultHomeSections }: HomeProps) {
  const ref = useRef<HTMLElement>(null);
  const photo = sectionPhotos.passage;
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup = () => {};
    void parallaxY(root, "[data-passage-media]", 40).then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  return (
    <section ref={ref} className={`${styles.journey} ${styles.passage}`} data-journey-section="passage" aria-label="Property photography">
      <div className={styles.shell}>
        <div className={styles.passageGrid}>
          <div>
            <h2 className={styles.editorialH3}>{home.showcase.heading}</h2>
            <p className={`${styles.lead} mt-5`}>{home.showcase.body}</p>
          </div>
          <div className={styles.passageMedia}>
            <div className="absolute inset-0" data-passage-media="">
              <PropertyImage photo={photo} className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeStorySection({ home = defaultHomeSections }: HomeProps) {
  const ref = useRef<HTMLElement>(null);
  const primary = sectionPhotos.storyPrimary;
  const secondary = sectionPhotos.storySecondary;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanups: Array<() => void> = [];
    void Promise.all([lineReveal(root, "[data-story-line]"), parallaxY(root, "[data-story-parallax]", 36)]).then((fns) => {
      cleanups = fns;
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <section ref={ref} className={`${styles.journey} ${styles.story}`} data-journey-section="story">
      <div className={styles.shell}>
        <div className={styles.storyStack}>
          <div className={styles.storyType}>
            <p className={styles.eyebrow}>{home.story.eyebrow}</p>
            <h2 className={`${styles.editorialH2} ${styles.storyHeading} mt-4`}>
              <span className={styles.lineMask}>
                <span data-story-line="">{home.story.heading}</span>
              </span>
            </h2>
            <p className={styles.storyBody}>{home.story.body}</p>
            <Link href={home.story.cta.href} className={`${styles.ctaLine} mt-8 inline-flex`}>
              {home.story.cta.label}
            </Link>
          </div>
          <div className={styles.storyFloat}>
            <div className={styles.storyAccent} data-story-parallax="">
              <PropertyImage photo={primary} className="object-cover" sizes="(max-width: 1024px) 92vw, 44vw" />
            </div>
          </div>
          <div className={styles.storySecondary}>
            <div className="relative aspect-[3/4] overflow-hidden">
              <PropertyImage photo={secondary} className="object-cover" sizes="240px" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeExperiencesSection({ home = defaultHomeSections }: HomeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const max = track.scrollWidth - track.clientWidth;
      setProgress(max > 0 ? track.scrollLeft / max : 1);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cleanup = () => {};
    void lineReveal(root, "[data-exp-intro]").then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  return (
    <section ref={rootRef} className={`${styles.journey} ${styles.experiences}`} data-journey-section="experiences">
      <div className={styles.shell}>
        <div className={styles.expLayout}>
          <div className={`${styles.expHeader} flex flex-wrap items-end justify-between gap-6`}>
            <div>
              <p className={styles.eyebrow}>{home.experiences.eyebrow}</p>
              <h2 className={`${styles.editorialH2} mt-3 max-w-lg`}>
                <span className={styles.lineMask}>
                  <span data-exp-intro="">{home.experiences.heading}</span>
                </span>
              </h2>
            </div>
            <Link href={home.experiences.cta.href} className={styles.ctaLine}>
              {home.experiences.cta.label}
            </Link>
          </div>
          <div ref={trackRef} className={styles.expTrack} data-exp-track="">
            {onPropertyExperiences.map((experience, index) => (
              <article key={experience.title} className={styles.expCard}>
                <div className={styles.expCardMedia}>
                  <PropertyImage
                    photo={experience.image}
                    className="object-cover"
                    sizes="(max-width: 1024px) 88vw, 38vw"
                    priority={index === 0}
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                </div>
                <div className="pt-5">
                  <p className={styles.eyebrow}>On the property</p>
                  <h3 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl">{experience.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--j-muted)]">{experience.text}</p>
                </div>
              </article>
            ))}
          </div>
          <div className={styles.expProgress} aria-hidden>
            <span style={{ transform: `scaleX(${Math.max(0.08, progress)})` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeDiningSection({ home = defaultHomeSections }: HomeProps) {
  const ref = useRef<HTMLElement>(null);
  const image = sectionPhotos.dining;
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanups: Array<() => void> = [];
    void Promise.all([maskReveal(root, "[data-dining-media]"), lineReveal(root, "[data-dining-line]")]).then((fns) => {
      cleanups = fns;
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <section ref={ref} className={`${styles.journey} ${styles.dining}`} data-journey-section="dining">
      <div className={styles.shell}>
        <div className={styles.diningGrid}>
          <div>
            <p className={styles.eyebrow}>{home.dining.eyebrow}</p>
            <h2 className={`${styles.editorialH2} mt-4 text-[#f7f4ed]`}>
              <span className={styles.lineMask}>
                <span data-dining-line="">{home.dining.heading}</span>
              </span>
            </h2>
            <p className={`${styles.lead} mt-6`}>{home.dining.body}</p>
            <Link href={home.dining.cta.href} className={`${styles.ctaLine} mt-8`}>
              {home.dining.cta.label}
            </Link>
          </div>
          <div className={`${styles.diningMedia} relative`}>
            <div className={`${styles.diningMediaInner} relative`} data-dining-media="">
              <PropertyImage photo={image} className="object-cover" sizes="(max-width: 1024px) 100vw, 45vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeAmenitiesSection({ home = defaultHomeSections }: HomeProps) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className={`${styles.journey} ${styles.amenities}`} data-journey-section="amenities" id="amenities">
      <div className={styles.shell}>
        <p className={styles.eyebrow}>{home.amenities.eyebrow}</p>
        <h2 className={`${styles.editorialH2} mt-3 max-w-2xl`}>{home.amenities.heading}</h2>
        <div className="mt-10">
          {amenities.map((item, index) => {
            const expanded = open === index;
            const panelId = `amenity-panel-${index}`;
            return (
              <article key={item.name} className={styles.accordionItem}>
                <h3>
                  <button
                    type="button"
                    className={styles.accordionBtn}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    {item.name}
                    <span aria-hidden>{expanded ? "−" : "+"}</span>
                  </button>
                </h3>
                <div id={panelId} className={styles.accordionPanel} hidden={!expanded}>
                  <p className="pb-5">{item.detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CreativeGallerySection({ home = defaultHomeSections }: HomeProps) {
  const [active, setActive] = useState<PropertyPhotograph | null>(null);
  const titleId = useId();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <section ref={ref} className={`${styles.journey} ${styles.gallery}`} data-journey-section="gallery">
      <div className={styles.shell}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className={styles.eyebrow}>{home.gallery.eyebrow}</p>
            <h2 className={`${styles.editorialH2} mt-3`}>{home.gallery.heading}</h2>
          </div>
          <Link href={home.gallery.cta.href} className={styles.ctaLine}>
            {home.gallery.cta.label}
          </Link>
        </div>
        <div className={styles.mosaic}>
          {sectionPhotos.gallery.map((photo, index) => (
            <button key={photo.src} type="button" className={`${styles.mosaicCell} relative`} onClick={() => setActive(photo)}>
              <PropertyImage
                photo={photo}
                className="object-cover transition duration-700 hover:scale-[1.03]"
                sizes="(max-width: 768px) 50vw, 33vw"
                priority={index < 2}
                loading={index < 2 ? "eager" : "lazy"}
              />
            </button>
          ))}
        </div>
      </div>
      {active ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10271f]/85 p-4" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <div className="max-h-[90vh] max-w-5xl overflow-auto bg-[var(--j-ivory,#f7f4ed)] p-3">
            <Image src={active.src} alt={active.alt} width={1600} height={1200} className="max-h-[72vh] w-full object-contain" />
            <div className="flex items-center justify-between gap-4 px-2 py-3">
              <p id={titleId}>{active.caption}</p>
              <button type="button" className={styles.ctaLine} onClick={() => setActive(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function CreativeLocationSection({ home = defaultHomeSections }: HomeProps) {
  const ref = useRef<HTMLElement>(null);
  const photo = sectionPhotos.location;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup = () => {};
    void lineReveal(root, "[data-location-line]").then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  return (
    <section ref={ref} className={`${styles.journey} ${styles.location}`} data-journey-section="location">
      <div className={styles.shell}>
        <div className={styles.locationGrid}>
          <div>
            <p className={styles.eyebrow}>{home.location.eyebrow}</p>
            <h2 className={`${styles.editorialH2} mt-3`}>
              <span className={styles.lineMask}>
                <span data-location-line="">{home.location.heading}</span>
              </span>
            </h2>
            <p className={`${styles.lead} mt-6`}>
              {propertyProfile.address.streetAddress}, {propertyProfile.address.locality}, {propertyProfile.address.region},{" "}
              {propertyProfile.address.country}.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-7 text-[var(--j-muted)]">{nearbyNotes[0]}</p>
            <a className={`${styles.ctaLine} mt-8 inline-flex`} href={propertyProfile.mapHref}>
              Get directions
            </a>
          </div>
          <div className={styles.locationMedia}>
            <PropertyImage photo={photo} className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeInviteSection({ home = defaultHomeSections }: HomeProps) {
  const ref = useRef<HTMLElement>(null);
  const image = sectionPhotos.invite;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup = () => {};
    void parallaxY(root, "[data-invite-bg]", 24).then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  return (
    <section ref={ref} className={`${styles.journey} ${styles.invite}`} data-journey-section="invite">
      <div className={styles.inviteBg} data-invite-bg="">
        <div className="absolute inset-0" aria-hidden>
          <PropertyImage photo={image} className="object-cover" sizes="100vw" />
        </div>
      </div>
      <div className={styles.shell}>
        <div className={styles.inviteInner}>
          <h2 className={styles.editorialH2}>{home.invite.heading}</h2>
          <p className={styles.inviteLead}>{home.invite.body}</p>
          <div className={styles.inviteActions}>
            <Link href={home.invite.primary.href} className={styles.btnLight}>
              {home.invite.primary.label}
            </Link>
            <Link href={home.invite.secondary.href} className={styles.btnGhost}>
              {home.invite.secondary.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}