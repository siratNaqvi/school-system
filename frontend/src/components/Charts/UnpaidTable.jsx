/**
 * UnpaidTable Component
 *
 * Props:
 * - data: Array of student fee objects, e.g.
 *   [{ student_id: 1, student_name: "John Doe", total_payable: 5000, total_paid: 3000, due: 2000 }, ...]
 * - loading: Boolean flag to show loading state
 *
 * This component renders a table of students who have unpaid fees.
 */
export default function UnpaidTable({ data = [], loading }) {

  // 1) Show loading state
  if (loading) return <div>Loading...</div>;

  // 2) Show message if no data
  if (!data || data.length === 0) return <div>No unpaid students found.</div>;

  // 3) Render the table
  return (
    <div className="table-responsive">
      <table className="table table-sm">
        <thead>
          <tr>
            <th>Student</th>   {/* Student name */}
            <th>Payable</th>   {/* Total fee amount */}
            <th>Paid</th>      {/* Amount already paid */}
            <th>Due</th>       {/* Remaining unpaid amount */}
          </tr>
        </thead>
        <tbody>
          {data.map(s => (
            <tr key={s.student_id}>
              <td>{s.student_name}</td>
              <td>Rs. {Number(s.total_payable).toFixed(2)}</td> {/* Format to 2 decimals */}
              <td>Rs. {Number(s.total_paid).toFixed(2)}</td>
              <td className="text-danger">Rs. {Number(s.due).toFixed(2)}</td> {/* Highlight due in red */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}