import { Line } from "react-chartjs-2"; // Import Line chart component
import "chart.js/auto"; // Auto-register Chart.js components

/**
 * AttendanceChart Component
 *
 * Props:
 * - data: Array of attendance objects, e.g. [{date: "2025-10-01", total: 12}, ...]
 * - loading: Boolean flag to show loading state
 *
 * This component renders a line chart showing the number of students present over time.
 */
export default function AttendanceChart({ data = [], loading }) {
  

  // 1) Show loading state
  if (loading) return <div>Loading...</div>;

  // 2) Prepare chart labels and values
  // Convert dates to readable format for x-axis
  const labels = (data || []).map(d => new Date(d.date).toLocaleDateString());

  // Convert total attendance values to numbers for y-axis
  const values = (data || []).map(d => Number(d.total) || 0);

  // 3) Chart.js data configuration
  const chartData = {
    labels, // x-axis labels
    datasets: [
      {
        label: "Students Present",      // Dataset name
        data: values,                   // y-axis values
        fill: true,                     // Fill area under the line
        tension: 0.3,                   // Smooth curve
        backgroundColor: "rgba(54,162,235,0.12)", // Fill color under line
        borderColor: "rgba(54,162,235,1)"         // Line color
      }
    ]
  };

  // 4) Render the chart
  return (
    <>
      <h5>Attendance</h5> {/* Chart title */}
      <Line data={chartData} />   {/* Line chart */}
    </>
  );
}