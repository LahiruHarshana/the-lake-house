import { Suspense } from "react";
import { connection } from "next/server";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { SmoothScrollProvider } from "@/components/public/motion/smooth-scroll-provider";
import { HeaderNavPlaceholder } from "@/components/public/section-skeletons";
import { propertyProfile } from "@/content/property";
import { listPublicRooms } from "@/server/services/content-service";
import { getPublicFooterNavigation, getPublicHeaderNavigation } from "@/server/services/navigation-admin-service";
import { getPublicSiteSettings } from "@/server/services/settings-service";

async function PublicHeader() {
  await connection();
  const navigation = await getPublicHeaderNavigation();
  return <SiteHeader items={navigation} />;
}

async function PublicFooter() {
  await connection();
  const [footerNavigation, roomsResult, siteSettings] = await Promise.all([
    getPublicFooterNavigation(),
    listPublicRooms(),
    getPublicSiteSettings(),
  ]);
  return (
    <SiteFooter
      navigationItems={footerNavigation}
      roomItems={roomsResult.rooms.map((r) => ({ slug: r.slug, name: r.name }))}
      settings={siteSettings}
    />
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: propertyProfile.name,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    email: propertyProfile.email,
    telephone: "+94776197728",
    address: {
      "@type": "PostalAddress",
      streetAddress: propertyProfile.address.streetAddress,
      addressLocality: propertyProfile.address.locality,
      addressRegion: propertyProfile.address.region,
      addressCountry: propertyProfile.address.countryCode,
    },
  };

  return (
    <SmoothScrollProvider>
      <div className="public-creative">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2">
          Skip to content
        </a>
        <Suspense fallback={<HeaderNavPlaceholder />}>
          <PublicHeader />
        </Suspense>
        {children}
        <Suspense fallback={<SiteFooter />}>
          <PublicFooter />
        </Suspense>
      </div>
    </SmoothScrollProvider>
  );
}