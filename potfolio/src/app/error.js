"use client";

export default function Error({ reset }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-page text-center text-ink">
      <p className="font-mono text-micro uppercase tracking-[0.2em] text-ink/50">Something went wrong</p>
      <h1 className="mt-5 text-heading leading-none tracking-[-0.06em]">Let’s try that again.</h1>
      <p className="mt-5 max-w-lg text-ink/60">An unexpected error occurred. Your work is safe; try loading the page again.</p>
      <button
        className="mt-8 border-b border-ink/30 pb-2 font-mono text-micro uppercase tracking-wider"
        onClick={() => reset()}
        type="button"
      >
        Try again →
      </button>
    </main>
  );
}
