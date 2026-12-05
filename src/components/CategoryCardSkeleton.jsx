export default function CategoryCardSkeleton({ compact = false }) {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-[28px] border border-gray-100 bg-white"
    >
      <div className={`${compact ? "h-48" : "h-52"} bg-gray-200`} />
      <div className="space-y-4 p-6">
        <div className="h-6 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-100" />
        <div className="mt-6 flex items-center justify-between">
          <div className="h-4 w-28 rounded bg-gray-200" />
          <div className="h-10 w-10 rounded-full bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
