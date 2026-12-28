import type { ReactNode } from "react";
import { CreativeIntro } from "@/components/public/creative-04/creative-intro";
import type { PropertyPhotograph } from "@/content/property";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

export async function CmsPageIntro({
  slug,
  fallback,
  image,
  children,
  solo,
}: {
  slug: string;
  fallback: { eyebrow: string; title: string; description: string };
  image?: PropertyPhotograph;
  children?: ReactNode;
  solo?: boolean;
}) {
  const resolution = await resolvePublicPage(slug);
  if (resolution.kind === "unpublished") {
    return (
      <CreativeIntro eyebrow="Notice" title="This page is not currently published." description={<p>Please contact the villa team if you need assistance.</p>} solo />
    );
  }
  if (resolution.kind === "published") {
    const hero = sectionByKey(resolution.sections, "hero");
    if (hero) {
      return (
        <CreativeIntro
          eyebrow={hero.eyebrow ?? fallback.eyebrow}
          title={hero.heading ?? fallback.title}
          description={<p>{hero.description ?? fallback.description}</p>}
          image={image}
          solo={solo}
        >
          {children}
        </CreativeIntro>
      );
    }
  }
  return (
    <CreativeIntro eyebrow={fallback.eyebrow} title={fallback.title} description={<p>{fallback.description}</p>} image={image} solo={solo}>
      {children}
    </CreativeIntro>
  );
}