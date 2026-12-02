// app/(shop)/products/[slug]/loading.tsx

export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mb-6 h-4 w-56 animate-pulse rounded-sm bg-black/10" />
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div className="aspect-4/5 animate-pulse rounded-md bg-black/10" />
        <div className="space-y-4 rounded-md border p-6" style={{ borderColor: "var(--line)", background: "var(--paper)" }}>
          <div className="h-5 w-28 animate-pulse rounded-sm bg-black/10" />
          <div className="h-8 w-3/4 animate-pulse rounded-sm bg-black/10" />
          <div className="h-7 w-40 animate-pulse rounded-sm bg-black/10" />
          <div className="h-28 w-full animate-pulse rounded-sm bg-black/5" />
          <div className="h-12 w-full animate-pulse rounded-sm bg-black/10" />
        </div>
      </div>
    </div>
  );
}
