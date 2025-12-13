export default function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-8">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="space-y-2">
          <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse"></div>
          <div className="h-4 w-64 bg-slate-100 rounded-lg animate-pulse"></div>
        </div>
        <div className="h-10 w-40 bg-slate-200 rounded-lg animate-pulse"></div>
      </div>

      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-slate-200 rounded-2xl animate-pulse"></div>
              <div className="h-6 w-16 bg-slate-100 rounded-full animate-pulse"></div>
            </div>
            <div className="space-y-2">
              <div className="h-3 w-24 bg-slate-100 rounded animate-pulse"></div>
              <div className="h-8 w-32 bg-slate-200 rounded animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="space-y-1">
              <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-3 w-48 bg-slate-100 rounded animate-pulse"></div>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-lg animate-pulse"></div>
          </div>
          <div className="h-72 bg-slate-50 rounded-lg animate-pulse"></div>
        </div>

        {/* Fee Status Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="space-y-2 mb-6">
            <div className="h-6 w-28 bg-slate-200 rounded animate-pulse"></div>
          </div>
          <div className="flex flex-col items-center space-y-4">
            <div className="w-56 h-48 bg-slate-100 rounded-lg animate-pulse"></div>
            <div className="flex gap-4 w-full justify-center">
              <div className="h-4 w-16 bg-slate-100 rounded animate-pulse"></div>
              <div className="h-4 w-16 bg-slate-100 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity & Attendance Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50">
            <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
          </div>
          <div className="divide-y divide-slate-50">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 bg-slate-100 rounded animate-pulse"></div>
                  <div className="h-2 w-48 bg-slate-50 rounded animate-pulse"></div>
                </div>
                <div className="h-3 w-20 bg-slate-100 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="h-6 w-32 bg-slate-200 rounded animate-pulse mb-6"></div>
          <div className="h-64 bg-slate-50 rounded-lg animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
