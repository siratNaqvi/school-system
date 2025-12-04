import { Doughnut } from "react-chartjs-2"; // Import Doughnut chart from react-chartjs-2
import "chart.js/auto"; // Automatically register Chart.js components

/**
 * PaidUnpaidChart Component
 *
 * Props:
 * - data: Object containing paid and unpaid amounts, e.g. { paid_amount: 5000, unpaid_amount: 2000 }
 * - loading: Boolean flag to show loading state
 *
 * This component renders a Doughnut chart showing the proportion of paid vs unpaid fees.
 */
export default function PaidUnpaidChart({ data = null, loading }) {

  // 1) Show loading state
  if (loading) return <div>Loading...</div>;

  // 2) Extract paid and unpaid amounts
  const paid = Number(data?.paid_amount || 0);    // Convert to number, default 0
  const unpaid = Number(data?.unpaid_amount || 0);

  // 3) Prepare Chart.js data
  const chartData = {
    labels: ["Paid", "Unpaid"],  // Chart labels
    datasets: [
      {
        data: [paid, unpaid],     // Data for the chart slices
        backgroundColor: ["#4caf50", "#f44336"], // Green for paid, red for unpaid
      }
    ]
  };

  // 4) Render the Doughnut chart
  return <Doughnut data={chartData} />;
}