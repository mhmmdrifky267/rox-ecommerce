// app/(shop)/products/loading.tsx

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mb-6 h-8 w-52 animate-pulse rounded-sm bg-black/10" />

      <div className="lg:flex lg:items-start lg:gap-8">
        <div className="hidden h-96 w-64 shrink-0 animate-pulse rounded-sm bg-black/5 lg:block" />

        <div className="min-w-0 flex-1">
          <div className="mb-6 h-10 w-full animate-pulse rounded-sm bg-black/5" />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-lg border"
                style={{ borderColor: "var(--line)", background: "var(--paper)" }}
              >
                <div className="aspect-3/4 animate-pulse bg-black/5" />
                <div className="space-y-2 border-t border-dashed p-3" style={{ borderColor: "var(--line)" }}>
                  <div className="h-3 w-1/3 animate-pulse rounded-sm bg-black/10" />
                  <div className="h-4 w-3/4 animate-pulse rounded-sm bg-black/10" />
                  <div className="h-4 w-1/2 animate-pulse rounded-sm bg-black/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
