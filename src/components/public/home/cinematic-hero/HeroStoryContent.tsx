import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { HeroWave } from "./HeroDecor";
import styles from "./cinematic-hero.module.css";
import { cinematicHero, type HeroChapter, type HeroStage } from "./hero.config";

function toneFor(id: HeroStage["id"]) {
  return cinematicHero.chapters.find((chapter) => chapter.id === id)?.tone ?? "dark";
}

function Actions({ stage }: { stage: HeroStage }) {
  if (!stage.primaryCta && !stage.secondaryCta) return null;
  return (
    <div data-cta="" className={styles.ctaRow} inert={stage.id === "lake" ? undefined : true}>
      {stage.primaryCta ? (
        <Link href={stage.primaryCta.href} className={styles.ctaPrimary}>
          <span>{stage.primaryCta.label}</span>
          <span className={styles.ctaCircleDark} aria-hidden="true">
            <ArrowUpRight size={16} />
          </span>
        </Link>
      ) : null}
      {stage.secondaryCta ? (
        <Link href={stage.secondaryCta.href} className={styles.ctaGlass}>
          <span>{stage.secondaryCta.label}</span>
        </Link>
      ) : null}
    </div>
  );
}

function Heading({ stage }: { stage: HeroStage }) {
  if (stage.align === "split") {
    return (
      <>
        <p className={styles.srOnly}>{stage.heading}</p>
        <div className={styles.splitRow} aria-hidden="true">
          <span className={styles.lineMask}>
            <span className={styles.splitWord} data-split-left="">
              {stage.headingLines[0]}
            </span>
          </span>
          <span className={styles.lineMask}>
            <span className={styles.splitWord} data-split-right="">
              {stage.headingLines[1]}
            </span>
          </span>
        </div>
      </>
    );
  }

  const lines = (
    <>
      {stage.headingLines.map((line, index) => (
        <span key={line} className={styles.lineMask}>
          <span className={styles.lineInner} data-line="">
            {line}
            {stage.italicLine && index === stage.headingLines.length - 1 ? (
              <>
                {" "}
                <em className={styles.italicInline} data-italic="">
                  {stage.italicLine}
                </em>
              </>
            ) : null}
          </span>
        </span>
      ))}
    </>
  );

  if (stage.id === "lake") {
    return (
      <h1 id="hero-heading" className={styles.heading}>
        <span className={styles.srOnly}>{stage.heading}</span>
        <span aria-hidden="true">{lines}</span>
      </h1>
    );
  }

  return <p className={styles.heading}>{lines}</p>;
}

export function HeroStoryContent({ stages }: { stages: readonly HeroStage[] }) {
  return (
    <>
      {stages.map((stage) => (
        <div
          key={stage.id}
          data-story={stage.id}
          data-tone={toneFor(stage.id)}
          className={cn(
            styles.story,
            stage.align === "split"
              ? styles.split
              : stage.align === "center"
                ? styles.center
                : stage.align === "right"
                  ? styles.right
                  : styles.left,
          )}
          aria-hidden={stage.id === "lake" ? undefined : true}
        >
          {stage.id === "lake" ? (
            <p className={styles.locationPill}>
              <span className={styles.limeDot} aria-hidden="true" />
              <span>{stage.eyebrow}</span>
            </p>
          ) : (
            <p className={styles.eyebrow}>{stage.eyebrow}</p>
          )}
          <Heading stage={stage} />
          {stage.id === "lake" ? null : stage.id === "approach" || stage.id === "room" ? (
            <span className={styles.rule} data-rule="" />
          ) : null}
          {stage.description ? <p className={styles.storyDesc}>{stage.description}</p> : null}
          <Actions stage={stage} />
          {stage.id === "lake" ? <HeroWave /> : null}
        </div>
      ))}
    </>
  );
}

export function StillStories({ stages }: { stages: readonly HeroStage[] }) {
  const rest = stages.filter((stage) => stage.id !== "lake");
  if (rest.length === 0) return null;
  return (
    <div className={styles.stillCopy}>
      {rest.map((stage) => (
        <div key={stage.id} className={styles.stillBlock}>
          <p className={styles.stillEyebrow}>{stage.eyebrow}</p>
          <p className={styles.stillHeading}>{stage.heading}</p>
          {stage.primaryCta || stage.secondaryCta ? (
            <div className={styles.stillActions}>
              {stage.primaryCta ? (
                <Link href={stage.primaryCta.href} className={styles.ctaPrimary}>
                  <span>{stage.primaryCta.label}</span>
                  <span className={styles.ctaCircleDark} aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                </Link>
              ) : null}
              {stage.secondaryCta ? (
                <Link href={stage.secondaryCta.href} className={styles.ctaOutlineDark}>
                  {stage.secondaryCta.label}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function HeroChapterNav({ chapters }: { chapters: readonly HeroChapter[] }) {
  return (
    <nav className={styles.chapters} aria-label="Hero chapters" data-hero-chapters="">
      <p className={styles.chapterIndex} data-chapter-index="">
        01
      </p>
      <div className={styles.chapterTrack} aria-hidden="true">
        <span className={styles.chapterFill} data-chapter-fill="" />
      </div>
      <p className={styles.chapterIndex}>06</p>
      <p className={styles.chapterName} data-chapter-name="">
        The Lake
      </p>
      <div className={styles.chapterJumps}>
        {chapters.map((chapter) => (
          <button key={chapter.id} type="button" className={styles.chapterBtn} data-chapter-jump={chapter.start}>
            <span className={styles.srOnly}>
              {chapter.index} {chapter.name}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
