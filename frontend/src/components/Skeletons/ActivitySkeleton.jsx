export default function ActivitySkeleton({ items = 5 }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-50">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
      </div>

      {/* Activity Items */}
      <div className="divide-y divide-slate-50">
        {[...Array(items)].map((_, i) => (
          <div key={i} className="p-4 flex items-center gap-4">
            {/* Avatar */}
            <div className="w-10 h-10 bg-slate-200 rounded-full animate-pulse flex-shrink-0"></div>

            {/* Content */}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-4 w-32 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-3 w-48 bg-slate-100 rounded animate-pulse"></div>
            </div>

            {/* Time */}
            <div className="h-3 w-20 bg-slate-100 rounded animate-pulse flex-shrink-0"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
