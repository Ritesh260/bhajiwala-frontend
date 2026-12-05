export default function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-3xl border border-gray-100 bg-white"
    >
      <div className="h-64 bg-gray-200" />
      <div className="space-y-4 p-6">
        <div className="h-4 w-24 rounded bg-gray-200" />
        <div className="h-6 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-28 rounded bg-gray-200" />
        <div className="mt-6 flex items-end justify-between">
          <div className="h-9 w-24 rounded bg-gray-200" />
          <div className="h-14 w-14 rounded-2xl bg-gray-200" />
        </div>
        <div className="h-9 rounded-lg bg-gray-100" />
      </div>
    </div>
  );
}
