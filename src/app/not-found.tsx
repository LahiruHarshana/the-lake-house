import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading, PrimaryButton, SecondaryButton } from "@/components/public/openbrief";
import { localPhotographs } from "@/content/property";

export default function NotFound() {
  return (
    <main className="public-creative flex min-h-screen items-center justify-center bg-[var(--lh-background)] p-4 text-[var(--lh-text)] md:p-6">
      <div className="relative flex min-h-[78vh] w-full max-w-[var(--lh-max-w)] items-center justify-center overflow-hidden rounded-[var(--lh-radius-media)] bg-[var(--lh-forest-dark)] p-8 text-center text-white md:p-16">
        <div className="absolute inset-0">
          <PropertyImage
            photo={localPhotographs.jetty}
            sizes="100vw"
            className="object-cover"
            priority
            loading="eager"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: "radial-gradient(circle at center, rgba(11,17,14,0.55) 0%, rgba(15,30,23,0.82) 100%)",
          }}
        />
        <div className="relative z-[2] max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--lh-lime)]">
            404 · Not Found
          </p>
          <EditorialHeading
            as="h1"
            size="h1"
            text="This page is not on the property map."
            className="mt-4 text-white"
          />
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-white/80">
            The link you followed may have moved or been removed.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <PrimaryButton href="/" variant="lime">
              Return Home
            </PrimaryButton>
            <SecondaryButton href="/rooms" variant="glass">
              Explore Rooms
            </SecondaryButton>
          </div>
        </div>
      </div>
    </main>
  );
}
