export function CardsSkeleton({ count = 4 }) {
  return (
    <div aria-busy="true" aria-label="Carregando eventos" className="grid gap-4 pt-6 md:grid-cols-2">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-xl border border-gray-200 bg-white p-5"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="h-6 w-3/5 rounded bg-gray-200" />
            <div className="h-5 w-20 rounded-full bg-gray-100" />
          </div>
          <div className="mb-2 h-4 w-full rounded bg-gray-100" />
          <div className="mb-4 h-4 w-4/5 rounded bg-gray-100" />
          <div className="mb-3 flex gap-3">
            <div className="h-3.5 w-24 rounded bg-gray-100" />
            <div className="h-3.5 w-24 rounded bg-gray-100" />
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <div className="h-5 w-28 rounded-full bg-gray-100" />
            <div className="h-5 w-32 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando detalhes do evento" className="pt-7">
      <div className="mb-4 h-4 w-44 animate-pulse rounded bg-gray-200" />
      <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="mb-3 flex gap-2">
          <div className="h-5 w-20 rounded-full bg-gray-100" />
          <div className="h-5 w-28 rounded-full bg-gray-100" />
        </div>
        <div className="mb-6 h-8 w-2/3 rounded bg-gray-200" />
        <div className="space-y-3 border-y border-gray-200 py-5">
          <div className="h-4 w-1/2 rounded bg-gray-100" />
          <div className="h-4 w-1/3 rounded bg-gray-100" />
          <div className="h-4 w-2/5 rounded bg-gray-100" />
          <div className="h-4 w-1/4 rounded bg-gray-100" />
        </div>
        <div className="mt-6 flex gap-2.5">
          <div className="h-10 w-36 rounded-lg bg-gray-200" />
          <div className="h-10 w-36 rounded-lg bg-gray-100" />
        </div>
      </div>
    </div>
  );
}
