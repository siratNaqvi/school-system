/**
 * RevenueCard Component
 *
 * Props:
 * - value: Number representing revenue for the current month
 * - loading: Boolean flag to show loading state
 *
 * This component displays a KPI card showing the monthly revenue.
 */
export default function RevenueCard({ value, loading }) {

  // 1) Loading state
  if (loading) {
    return (
      <div className="kpi-card">
        {/* Small subtitle */}
        <small className="text-muted">Revenue (This Month)</small>

        {/* Placeholder for revenue value while loading */}
        <div className="kpi-value">Loading...</div>
      </div>
    );
  }

  // 2) Display revenue
  return (
    <div className="kpi-card">
      {/* Small subtitle */}
      <small className="text-muted">Revenue (This Month)</small>

      {/* Revenue value formatted with thousand separators */}
      <div className="kpi-value">
        Rs. {Number(value || 0).toLocaleString()}
      </div>
    </div>
  );
}