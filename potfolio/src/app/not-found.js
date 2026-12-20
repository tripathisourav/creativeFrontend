import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-page text-center text-ink">
      <p className="font-mono text-micro uppercase tracking-[0.2em] text-ink/50">Error 404</p>
      <h1 className="mt-5 text-heading leading-none tracking-[-0.06em]">Nothing here.</h1>
      <p className="mt-5 max-w-md text-ink/60">This page may have moved, or the address may be incorrect.</p>
      <Link className="mt-8 border-b border-ink/30 pb-2 font-mono text-micro uppercase tracking-wider" href="/">
        Return home →
      </Link>
    </main>
  );
}
