import { Bar } from "react-chartjs-2"; // Import Bar chart component
import "chart.js/auto"; // Auto-register Chart.js components

/**
 * RevenueChart Component
 *
 * Props:
 * - data: Array of objects representing monthly revenue, e.g. [{month: "1", total: 5000}, ...]
 * - loading: Boolean flag to show loading state
 *
 * This component renders a bar chart showing revenue per month for the current year.
 */
export default function RevenueChart({ data = [], loading }) {

  // 1) Show loading state
  if (loading) return <div>Loading...</div>;

  // 2) Prepare chart labels and values
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // Map numeric month (1-12) to month abbreviation for x-axis labels
  const labels = (data || []).map(m => 
    monthNames[(Number(m.month) || 1) - 1] || `M${m.month}`
  );

  // Revenue totals for each month (y-axis)
  const values = (data || []).map(m => Number(m.total) || 0);

  // 3) Chart.js data configuration
  const chartData = {
    labels, // x-axis labels
    datasets: [
      {
        label: "Revenue",                 // Dataset name
        data: values,                      // y-axis values
        backgroundColor: "rgba(75,192,192,0.6)", // Bar color
      }
    ]
  };

  // 4) Render the bar chart
  return (
    <>
      <h5>Revenue by Month (Current Year)</h5> {/* Chart title */}
      <Bar data={chartData} />                    {/* Bar chart */}
    </>
  );
}