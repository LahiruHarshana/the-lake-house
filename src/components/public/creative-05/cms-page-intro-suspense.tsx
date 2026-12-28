import { Suspense, type ComponentProps } from "react";
import { CmsPageIntro } from "@/components/public/cms-page-intro";
import { CreativeIntroFallback } from "./creative-intro-fallback";

export function CmsPageIntroSuspense(props: ComponentProps<typeof CmsPageIntro>) {
  const { fallback, image, solo } = props;
  return (
    <Suspense
      fallback={
        <CreativeIntroFallback
          eyebrow={fallback.eyebrow}
          title={fallback.title}
          description={<p>{fallback.description}</p>}
          image={image}
          solo={solo}
        />
      }
    >
      <CmsPageIntro {...props} />
    </Suspense>
  );
}