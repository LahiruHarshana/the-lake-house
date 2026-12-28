export function HeaderNavPlaceholder() {
  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-40 px-[var(--lh-gutter)] pt-3"
      style={{ height: "calc(74px + env(safe-area-inset-top, 0px))", paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)" }}
      aria-hidden
    />
  );
}

export function RoomRailSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="mb-6 flex justify-end gap-2">
        <hr className="h-11 w-11 rounded-full border border-line bg-neutral-100" />
        <hr className="h-11 w-11 rounded-full border border-line bg-neutral-100" />
      </div>
      <div className="flex gap-4 overflow-hidden pb-4">
        {[0, 1, 2].map((slot) => (
          <div
            key={slot}
            className="h-[22rem] w-[78vw] max-w-sm shrink-0 rounded-[1.7rem] border border-line bg-neutral-100/80"
          />
        ))}
      </div>
    </div>
  );
}

export function ReviewsSkeleton() {
  return (
    <section className="public-section bg-ivory" aria-hidden>
      <div className="mx-auto max-w-[1440px] px-6 py-20">
        <hr className="h-10 w-48 rounded bg-neutral-200" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <hr className="h-40 rounded-3xl border border-line bg-neutral-100" />
          <hr className="h-40 rounded-3xl border border-line bg-neutral-100" />
        </div>
      </div>
    </section>
  );
}