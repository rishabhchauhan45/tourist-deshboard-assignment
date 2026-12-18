export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-lg ${className}`} />;
}

export function TableSkeleton({ rows = 6, cols = 8 }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading records">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="grid grid-cols-4 gap-3 sm:grid-cols-8 items-center py-2">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <Skeleton key={cIdx} className={`h-4 ${cIdx === 1 ? 'col-span-2' : ''}`} />
          ))}
        </div>
      ))}
    </div>
  );
}
