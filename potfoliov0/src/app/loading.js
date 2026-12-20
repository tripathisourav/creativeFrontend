/** Fades in after a short delay, so fast navigations never flash a loader. */
export default function Loading() {
  return (
    <div className="loading-delay flex min-h-svh items-center justify-center font-mono text-[0.8rem] text-muted" role="status">
      Loading…
    </div>
  );
}
