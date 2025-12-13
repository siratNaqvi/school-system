export default function CardSkeleton() {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-slate-200 rounded-full animate-pulse"></div>
          <div className="flex-1 space-y-2">
            <div className="h-6 w-48 bg-slate-200 rounded animate-pulse"></div>
            <div className="h-4 w-32 bg-slate-100 rounded animate-pulse"></div>
          </div>
          <div className="h-10 w-24 bg-slate-100 rounded-lg animate-pulse"></div>
        </div>
      </div>

      {/* Info Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="h-4 w-20 bg-slate-200 rounded animate-pulse"></div>
            <div className="h-5 w-32 bg-slate-100 rounded animate-pulse"></div>
          </div>
        ))}
      </div>

      {/* Details Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 w-24 bg-slate-100 rounded animate-pulse"></div>
              <div className="h-4 w-40 bg-slate-100 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
