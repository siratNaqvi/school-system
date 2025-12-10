export default function LoadingSkeleton() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar Skeleton */}
      <div className="fixed top-0 left-0 w-64 h-full bg-gray-900 z-50 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-700 rounded animate-pulse"></div>
          <div className="h-6 w-32 bg-gray-700 rounded animate-pulse"></div>
        </div>

        <div className="pt-4 space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex-1 ml-64 p-8 space-y-6">
        {/* Header Skeleton */}
        <div className="space-y-2">
          <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse"></div>
          <div className="h-4 w-96 bg-slate-100 rounded-lg animate-pulse"></div>
        </div>

        {/* Filter/Search Bar Skeleton */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse"></div>
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {/* Table Header */}
          <div className="bg-slate-50 p-6 border-b border-gray-200 grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-slate-200 rounded animate-pulse"></div>
            ))}
          </div>

          {/* Table Rows */}
          {[...Array(5)].map((_, rowIdx) => (
            <div key={rowIdx} className="p-6 border-b border-gray-100 grid grid-cols-5 gap-4">
              {[...Array(5)].map((_, colIdx) => (
                <div key={colIdx} className="h-4 bg-slate-100 rounded animate-pulse"></div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
}
