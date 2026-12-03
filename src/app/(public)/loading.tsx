/** Schiță a paginii, afișată cât timp se încarcă textele (în locul unui simplu „Se încarcă…”). */
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12" role="status" aria-label="Se încarcă">
      <div className="animate-pulse">
        <div className="h-4 w-40 rounded bg-paper-dark" />
        <div className="mt-4 h-12 w-3/4 max-w-xl rounded-lg bg-paper-dark" />
        <div className="mt-4 h-5 w-full max-w-2xl rounded bg-paper-dark" />
        <div className="mt-2 h-5 w-2/3 max-w-xl rounded bg-paper-dark" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="aspect-[3/2] bg-paper-dark" />
              <div className="space-y-3 p-6">
                <div className="h-3 w-20 rounded bg-paper-dark" />
                <div className="h-7 w-5/6 rounded bg-paper-dark" />
                <div className="h-4 w-full rounded bg-paper-dark" />
                <div className="h-4 w-2/3 rounded bg-paper-dark" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Se încarcă…</span>
    </div>
  );
}
