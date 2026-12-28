/**
 * Parent Cache Components fallback. Must occupy document flow as `main`
 * so the public footer is not the first in-flow paint while route children stream.
 */
export default function PublicSegmentLoading() {
  return (
    <main id="content" aria-busy="true">
      <p className="sr-only" aria-live="polite">
        Loading page
      </p>
    </main>
  );
}
