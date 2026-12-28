import type { Metadata } from "next";
import { Suspense } from "react";
import { HomePageBelowHeroFallback } from "@/components/public/creative-05/home-below-hero-fallback";
import { CinematicHero } from "@/components/public/home/cinematic-hero/CinematicHero";
import { HomePageBelowHero } from "@/components/public/home-page";
import { propertyProfile } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { getHeroCmsContent } from "@/server/services/public-content-service";

export const metadata: Metadata = createPublicMetadata({
  title: propertyProfile.name,
  description: propertyProfile.positioning,
  path: "/",
});

async function HeroWithCms() {
  const heroContent = await getHeroCmsContent();
  return <CinematicHero heroContent={heroContent} />;
}

export default function Page() {
  return (
    <>
      <Suspense fallback={<CinematicHero />}>
        <HeroWithCms />
      </Suspense>
      <Suspense fallback={<HomePageBelowHeroFallback />}>
        <HomePageBelowHero />
      </Suspense>
    </>
  );
}
