import { useAuth } from "../../../context/AuthContext.jsx";

export default function DashboardHome() {
  const { user } = useAuth();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800">Staff Dashboard</h1>
      <p className="text-gray-500 mt-2">
        Welcome back, {user?.name || "Staff"}!
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold text-gray-700">Attendance</h2>
          <p className="text-gray-500 mt-1">Track your daily attendance here.</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold text-gray-700">Salary Records</h2>
          <p className="text-gray-500 mt-1">View your salary history and reports.</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold text-gray-700">Monthly Fee</h2>
          <p className="text-gray-500 mt-1">Overview of fee submissions and challans.</p>
        </div>
      </div>
    </div>
  );
}
