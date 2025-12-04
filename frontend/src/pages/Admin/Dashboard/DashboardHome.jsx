/*export default function DashboardHome()
 { 
return ( <div className="p-6"> 
<h1 className="text-3xl font-bold text-gray-800">
Admin Dashboard</h1>
 <p className="text-gray-500 mt-2">
 Welcome back to the control panel.
 </p> </div> ); }*/

// ------------------------------
// DashboardHome Component
// ------------------------------
// This component serves as the main admin dashboard page. 
// It fetches dashboard data from the backend API and displays:
// - Total monthly revenue
// - Attendance trend (line chart)
// - Revenue by month (bar chart)
// - Fee summary (paid vs unpaid)
// - Unpaid students table
// ------------------------------

import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient";

import AttendanceChart from "../../../components/Charts/AttendanceChart";
import RevenueChart from "../../../components/Charts/RevenueChart";
import FeeStatusCard from "../../../components/Charts/FeeStatusCard";
import UnpaidTable from "../../../components/Charts/UnpaidTable";

export default function DashboardHome() {
  // ------------------------------
  // State variables
  // ------------------------------
  const [payload, setPayload] = useState(null); // Stores API response data
  const [loading, setLoading] = useState(true); // Loading indicator

  // ------------------------------
  // Fetch dashboard data when component mounts
  // ------------------------------
  useEffect(() => {
    axiosClient
      .get("/dashboard")                 // Fetch dashboard data
      .then((res) => setPayload(res.data)) // Save data in state
      .finally(() => setLoading(false));   // Turn off loading indicator
  }, []);

  // ------------------------------
  // Render dashboard
  // ------------------------------
  return (
    <div className="container-fluid mt-4">

      {/* Dashboard header */}
      <div className="mb-4">
        <h2 className="fw-bold">Admin Dashboard</h2>
        <small className="text-muted">Welcome back to the control panel.</small>
      </div>

      {/* ------------------------------
          KPI Card: Total Revenue
      ------------------------------ */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card text-white bg-primary p-3">
            <h4>Total Revenue (This Month)</h4>
            <h2>
              {loading ? "Loading..." : `Rs ${payload?.kpis?.monthly_revenue}`}
            </h2>
          </div>
        </div>
      </div>

      {/* ------------------------------
          Row: Charts
      ------------------------------ */}
      <div className="row mt-3">

        {/* Attendance trend chart */}
        <div className="col-lg-6 mb-3">
          <div className="card p-3">
            <AttendanceChart 
              data={payload?.attendance_trend} 
              loading={loading} 
            />
          </div>
        </div>

        {/* Revenue by month chart */}
        <div className="col-lg-6 mb-3">
          <div className="card p-3">
            <RevenueChart 
              data={payload?.revenue_by_month} 
              loading={loading} 
            />
          </div>
        </div>
      </div>

      {/* ------------------------------
          Row: Fee-related components
      ------------------------------ */}
      <div className="row mt-3">

        {/* Unpaid students table */}
        <div className="col-lg-7 mb-3">
          <div className="card p-3">
            <h5>Unpaid Fees Alert</h5>
            <UnpaidTable 
              data={payload?.unpaid_students} 
              loading={loading} 
            />
          </div>
        </div>

        {/* Fee status card (Paid vs Unpaid) */}
        <div className="col-lg-5 mb-3">
          <div className="card p-3">
            <FeeStatusCard 
              data={payload?.paid_unpaid} 
              loading={loading} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}