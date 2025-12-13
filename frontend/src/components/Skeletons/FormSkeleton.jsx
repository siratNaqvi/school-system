export default function FormSkeleton({ title = true, fields = 6 }) {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      {title && (
        <div className="space-y-2">
          <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse"></div>
          <div className="h-4 w-64 bg-slate-100 rounded-lg animate-pulse"></div>
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        {/* Form Fields */}
        {[...Array(fields)].map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="h-4 w-24 bg-slate-200 rounded animate-pulse"></div>
            <div className="h-10 w-full bg-slate-100 rounded-lg animate-pulse"></div>
          </div>
        ))}

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <div className="h-10 flex-1 bg-slate-200 rounded-lg animate-pulse"></div>
          <div className="h-10 flex-1 bg-slate-100 rounded-lg animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
