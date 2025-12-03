<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StudentProfile;
use App\Models\StaffProfile;
use App\Models\SchoolClass;
use App\Models\FeePayment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. Key Metrics Counts
        $totalStudents = StudentProfile::count();
        $totalStaff = StaffProfile::count();
        $totalClasses = SchoolClass::count();
        $totalRevenue = FeePayment::sum('paid_amount');

        // 2. Monthly Revenue Chart Data (Current Year)
        $monthlyRevenue = FeePayment::selectRaw('MONTH(paid_date) as month, SUM(paid_amount) as total')
            ->whereYear('paid_date', date('Y'))
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Format for frontend [Jan, Feb...]
        $revenueData = array_fill(0, 12, 0); // Initialize 12 months with 0
        foreach ($monthlyRevenue as $data) {
            $revenueData[$data->month - 1] = (int) $data->total;
        }

        // 3. Recent Activities (Mix of New Students and Fee Payments)
        // Fetch latest 5 payments
        $latestPayments = FeePayment::with('feeChallan.student.user')
            ->latest('paid_date')
            ->take(3)
            ->get()
            ->map(function ($payment) {
                return [
                    'id' => 'pay_' . $payment->id,
                    'user' => $payment->feeChallan->student->user->name ?? 'Unknown',
                    'role' => 'Student',
                    'action' => 'Paid Fee',
                    'time' => $payment->created_at->diffForHumans(),
                    'amount' => '+' . number_format($payment->paid_amount),
                    'status' => 'success'
                ];
            });

        // Fetch latest 3 new students
        $newStudents = StudentProfile::with('user')
            ->latest('created_at')
            ->take(3)
            ->get()
            ->map(function ($student) {
                return [
                    'id' => 'reg_' . $student->id,
                    'user' => $student->user->name ?? 'Unknown',
                    'role' => 'Student',
                    'action' => 'New Admission',
                    'time' => $student->created_at->diffForHumans(),
                    'amount' => 'N/A',
                    'status' => 'neutral'
                ];
            });

        // Merge and sort by newest
        $activities = $latestPayments->merge($newStudents)->sortByDesc('time')->values()->take(5);

        return response()->json([
            'stats' => [
                'students' => $totalStudents,
                'staff' => $totalStaff,
                'classes' => $totalClasses,
                'revenue' => $totalRevenue
            ],
            'revenue_chart' => $revenueData,
            'recent_activities' => $activities
        ]);
    }
}