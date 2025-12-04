<?php

namespace App\Http\Controllers;

use App\Models\StudentAttendance;
use App\Models\FeePayment;
use App\Models\FeeChallan;
use App\Models\StudentProfile;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Display the dashboard data as JSON.
     *
     * This includes:
     * - Monthly revenue
     * - Recent student attendance trends
     * - Revenue per month
     * - Paid vs unpaid fee counts
     * - List of students with unpaid fees
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        // ------------------------------
        // 1) Current month revenue
        // ------------------------------
        // Sum all FeePayment records where the paid_date is in the current month
        $monthlyRevenue = FeePayment::whereMonth('paid_date', Carbon::now()->month)
            ->sum('paid_amount');

        // ------------------------------
        // 2) Recent student attendance trend
        // ------------------------------
        // Select last 10 attendance records grouped by date
        $attendanceTrend = StudentAttendance::selectRaw('DATE(date) as date, count(*) as total')
            ->groupBy('date')
            ->orderBy('date')
            ->limit(10)
            ->get();
        // 'total' is number of attendance records on that date (present, absent, late, leave)

        // ------------------------------
        // 3) Revenue by month (all months)
        // ------------------------------
        // Format paid_date to abbreviated month name (Jan, Feb, etc.)
        // Sum the paid_amount per month
        $revenue = FeePayment::selectRaw('DATE_FORMAT(paid_date,"%b") as month, SUM(paid_amount) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // ------------------------------
        // 4) Paid vs unpaid fee challans
        // ------------------------------
        $paidCount = FeeChallan::where('status', 'paid')->count();
        $unpaidCount = FeeChallan::where('status', 'unpaid')->count();

        // ------------------------------
        // 5) List of students with unpaid fees
        // ------------------------------
        // Fetch first 10 students who have at least one unpaid fee challan
        $unpaidStudents = StudentProfile::with('user') // eager load user info (name, email)
            ->whereHas('feeChallans', function ($q) {
                $q->where('status', 'unpaid'); // only students with unpaid fees
            })
            ->take(10)
            ->get();

        // ------------------------------
        // 6) Return data as JSON response
        // ------------------------------
        return response()->json([
            'kpis' => [
                'monthly_revenue' => $monthlyRevenue, // KPI for dashboard
            ],
            'attendance_trend' => $attendanceTrend, // last 10 attendance counts
            'revenue_by_month' => $revenue,         // revenue per month
            'paid_unpaid' => [
                'paid' => $paidCount,
                'unpaid' => $unpaidCount,
            ],
            'unpaid_students' => $unpaidStudents,   // table of unpaid students
        ]);
    }
}
