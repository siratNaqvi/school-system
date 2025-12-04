/**
 * FeeStatusCard Component
 *
 * Props:
 * - data: Object containing fee summary, e.g. { paid: 5000, unpaid: 2000 }
 * - loading: Boolean flag to show loading state
 *
 * This component displays a simple card showing the total paid and unpaid fees.
 */
export default function FeeStatusCard({ data = { paid: 0, unpaid: 0 }, loading }) {

  // 1) Show loading state
  if (loading) return <div className="card p-3">Loading...</div>;

  // 2) Render fee summary card
  return (
    <div className="card p-3">
      {/* Card title */}
      <h5>Total Fee Summary</h5>

      {/* Fee amounts */}
      <div className="mt-2">
        {/* Paid amount */}
        <div>
          <strong>Paid:</strong> Rs. {Number(data.paid || 0).toFixed(2)}
        </div>

        {/* Unpaid amount in red */}
        <div className="text-danger">
          <strong>Unpaid:</strong> Rs. {Number(data.unpaid || 0).toFixed(2)}
        </div>
      </div>
    </div>
  );
}