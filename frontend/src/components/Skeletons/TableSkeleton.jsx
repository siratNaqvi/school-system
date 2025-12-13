export default function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* Table Header */}
      <div className="bg-slate-50 p-6 border-b border-slate-200 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {[...Array(columns)].map((_, i) => (
          <div key={i} className="h-4 bg-slate-200 rounded animate-pulse"></div>
        ))}
      </div>

      {/* Table Rows */}
      {[...Array(rows)].map((_, rowIdx) => (
        <div key={rowIdx} className="p-6 border-b border-slate-100 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {[...Array(columns)].map((_, colIdx) => (
            <div key={colIdx} className="h-4 bg-slate-100 rounded animate-pulse"></div>
          ))}
        </div>
      ))}
    </div>
  );
}
