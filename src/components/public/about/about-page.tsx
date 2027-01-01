import type { CmsSectionInput } from "@/features/cms/sections";
import { propertyProfile } from "@/content/property";
import type { PublicSiteSettingsDto } from "@/lib/public-site-settings";
import type { ResolvedMediaRef } from "@/server/services/public-content-service";
import styles from "./about.module.css";
import { AboutIntro } from "./about-intro";
import { AboutStory } from "./about-story";
import { AboutJourney } from "./about-journey";
import { AboutCinematicImage } from "./about-cinematic-image";
import { AboutStickyDiscovery } from "./about-sticky-discovery";
import { AboutPeople } from "./about-people";
import { AboutPhilosophy } from "./about-philosophy";
import { AboutLocation } from "./about-location";

export type AboutPageProps = {
  eyebrow?: string;
  title?: string;
  emphasis?: string;
  description?: string;
  storyText?: string;
  sections?: CmsSectionInput[];
  mediaById?: Record<string, ResolvedMediaRef>;
  settings?: PublicSiteSettingsDto;
};

export function AboutPageView({
  eyebrow = "About",
  title = "Inspired by nature.",
  emphasis,
  description = propertyProfile.summary,
  storyText = `${propertyProfile.positioning} ${propertyProfile.support}`,
  sections,
  mediaById = {},
  settings,
}: AboutPageProps) {
  if (!sections || sections.length === 0) {
    return (
      <div className={styles.about}>
        <AboutIntro eyebrow={eyebrow} title={title} emphasis={emphasis} description={description} />
        <AboutStory text={storyText} />
        <AboutJourney />
        <AboutCinematicImage />
        <AboutStickyDiscovery />
        <AboutPeople />
        <AboutPhilosophy />
        <AboutLocation settings={settings} />
      </div>
    );
  }

  const byKey = new Map(sections.filter((s) => s.visible !== false).map((s) => [s.key, s]));
  const hasKey = (key: string) => sections.some((s) => s.key === key);
  const visible = (key: string) => !hasKey(key) || byKey.has(key);

  const hero = byKey.get("hero");
  const story = byKey.get("story");
  const journey = byKey.get("journey");
  const cinematic = byKey.get("cinematic");
  const discovery = byKey.get("discovery");
  const people = byKey.get("people");
  const philosophy = byKey.get("philosophy");
  const location = byKey.get("location");

  const heroFacts = (hero?.items ?? [])
    .filter((item) => item.visible !== false && (item.title || item.subtitle))
    .map((item) => ({ value: item.subtitle || item.badge || "", label: item.title || "" }));

  return (
    <div className={styles.about}>
      {visible("hero") ? (
        <AboutIntro
          eyebrow={hero?.eyebrow ?? eyebrow}
          title={hero?.heading ?? title}
          emphasis={hero?.emphasis ?? emphasis}
          description={hero?.description ?? description}
          photoOverride={hero?.mediaId ? mediaById[hero.mediaId] : undefined}
          factsOverride={heroFacts.length > 0 ? heroFacts : undefined}
        />
      ) : null}

      {visible("story") ? <AboutStory text={story?.description ?? storyText} /> : null}

      {visible("journey") ? (
        <AboutJourney
          eyebrow={journey?.eyebrow}
          heading={journey?.heading}
          emphasis={journey?.emphasis}
          lead={journey?.description}
          items={(journey?.items ?? [])
            .filter((item) => item.visible !== false)
            .map((item, idx) => ({
              number: item.badge || String(idx + 1).padStart(2, "0"),
              title: item.title || "",
              copy: item.description || "",
            }))}
        />
      ) : null}

      {visible("cinematic") ? (
        <AboutCinematicImage
          photoOverride={cinematic?.mediaId ? mediaById[cinematic.mediaId] : undefined}
        />
      ) : null}

      {visible("discovery") ? (
        <AboutStickyDiscovery
          chapters={(discovery?.items ?? [])
            .filter((item) => item.visible !== false)
            .map((item, idx) => ({
              index: item.badge || String(idx + 1).padStart(2, "0"),
              title: item.title || "",
              body: item.description || "",
              photo: item.mediaId ? mediaById[item.mediaId] : undefined,
            }))}
        />
      ) : null}

      {visible("people") ? (
        <AboutPeople
          eyebrow={people?.eyebrow}
          heading={people?.heading}
          emphasis={people?.emphasis}
          lead={people?.description}
          members={(people?.items ?? [])
            .filter((item) => item.visible !== false)
            .map((item) => ({
              name: item.title || "",
              role: item.subtitle || "",
              quote: item.description || "",
              photo: item.mediaId ? mediaById[item.mediaId] : undefined,
            }))}
        />
      ) : null}

      {visible("philosophy") ? (
        <AboutPhilosophy
          eyebrow={philosophy?.eyebrow}
          heading={philosophy?.heading}
          emphasis={philosophy?.emphasis}
          lead={philosophy?.description}
          items={(philosophy?.items ?? [])
            .filter((item) => item.visible !== false)
            .map((item, idx) => ({
              num: item.badge || String(idx + 1).padStart(2, "0"),
              title: item.title || "",
              desc: item.description || "",
            }))}
        />
      ) : null}

      {visible("location") ? (
        <AboutLocation
          eyebrow={location?.eyebrow}
          heading={location?.heading}
          emphasis={location?.emphasis}
          description={location?.description}
          ctaLabel={location?.primaryCta?.label}
          ctaHref={location?.primaryCta?.href}
          photoOverride={location?.mediaId ? mediaById[location.mediaId] : undefined}
          settings={settings}
        />
      ) : null}
    </div>
  );
}
