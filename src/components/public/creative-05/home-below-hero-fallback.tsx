import { HomeBelowHeroShell } from "@/components/public/creative-05/home-below-hero-shell";
import stability from "@/components/public/creative-05/layout-stability.module.css";

const BLOCK_COUNT = 10;

/** Non-interactive shell matching below-hero stack height without journey section ids (avoids PPR overlap duplicates). */
export function HomePageBelowHeroFallback() {
  return (
    <HomeBelowHeroShell busy>
      <div className={stability.homeShell} aria-hidden>
        {Array.from({ length: BLOCK_COUNT }, (_, index) => (
          <div key={index} className={`${stability.sectionBlock} mx-auto max-w-[1440px] px-6`}>
            <hr className={stability.skeleton} style={{ width: "6rem", height: "0.75rem" }} />
            <hr className={`${stability.skeleton} mt-6`} style={{ width: "min(100%, 28rem)", height: "2.75rem" }} />
            <hr className={`${stability.skeleton} mt-4`} style={{ width: "min(100%, 36rem)", height: "1.25rem" }} />
          </div>
        ))}
      </div>
    </HomeBelowHeroShell>
  );
}