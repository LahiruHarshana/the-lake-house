"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <h1 className="headline">Something interrupted this page.</h1>
      <p className="mt-4 text-muted">The details stay in the server log. You can try the page again.</p>
      <button type="button" className="btn btn-forest mt-8 w-fit" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
