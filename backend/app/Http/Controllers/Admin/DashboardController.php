<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StudentProfile;
use App\Models\StaffProfile;
use App\Models\SchoolClass;
use App\Models\FeePayment;
use App\Models\StudentAttendance;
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

        // 2. Revenue Chart Data - Monthly (Current Year) & Yearly
        $currentYear = date('Y');
        
        // Monthly Revenue for Current Year
        $monthlyRevenue = FeePayment::selectRaw('MONTH(paid_date) as month, SUM(paid_amount) as total')
            ->whereYear('paid_date', $currentYear)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Format monthly data [Jan, Feb...]
        $monthlyRevenueData = array_fill(0, 12, 0);
        foreach ($monthlyRevenue as $data) {
            $monthlyRevenueData[$data->month - 1] = (int) $data->total;
        }

        // Yearly Revenue (Last 5 years)
        $yearlyRevenue = FeePayment::selectRaw('YEAR(paid_date) as year, SUM(paid_amount) as total')
            ->whereYear('paid_date', '>=', $currentYear - 4)
            ->groupBy('year')
            ->orderBy('year')
            ->get();

        $yearlyRevenueData = [];
        $yearlyLabels = [];
        for ($y = $currentYear - 4; $y <= $currentYear; $y++) {
            $yearlyLabels[] = (string)$y;
            $yearTotal = $yearlyRevenue->firstWhere('year', $y)?->total ?? 0;
            $yearlyRevenueData[] = (int)$yearTotal;
        }

        // 3. Fee Status Data (This Month)
        $currentMonth = date('m');
        
        $paidFees = FeePayment::selectRaw('SUM(paid_amount) as total')
            ->whereYear('paid_date', $currentYear)
            ->whereMonth('paid_date', $currentMonth)
            ->value('total') ?? 0;

        // Get unpaid fees - fee challans created this month with no payment
        $unpaidFees = DB::table('fee_challans')
            ->select(DB::raw('SUM(fee_challans.amount_payable) as total'))
            ->leftJoin('fee_payments', 'fee_challans.id', '=', 'fee_payments.fee_challan_id')
            ->where('fee_payments.id', null)
            ->whereYear('fee_challans.created_at', $currentYear)
            ->whereMonth('fee_challans.created_at', $currentMonth)
            ->value('total') ?? 0;

        // 4. Attendance Trend (Last 5 Days from Today)
        $attendanceDays = [];
        $today = now();
        
        for ($i = 4; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i);
            $dayLabel = $date->format('D'); // Mon, Tue, etc.
            
            $presentCount = StudentAttendance::whereDate('date', $date)
                ->where('status', 'present')
                ->count();
            
            $totalStudentsOnDay = StudentAttendance::whereDate('date', $date)
                ->distinct('student_id')
                ->count();
            
            // Calculate percentage if there were records
            $percentage = $totalStudentsOnDay > 0 
                ? round(($presentCount / $totalStudentsOnDay) * 100) 
                : 0;
            
            $attendanceDays[] = [
                'label' => $dayLabel,
                'value' => $percentage,
                'date' => $date->format('Y-m-d')
            ];
        }

        // 5. Recent Activities (Mix of New Students and Fee Payments)
        // Fetch latest 5 payments
        $latestPayments = FeePayment::with('feeChallan.student.user')
            ->latest('paid_date')
            ->take(3)
            ->get()
            ->map(function ($payment) {
                return [
                    'id' => 'pay_' . $payment->id,
                    'title' => $payment->feeChallan->student->user->name ?? 'Unknown',
                    'description' => 'Paid Fee',
                    'color' => 'bg-emerald-100 text-emerald-700',
                    'time' => $payment->created_at->diffForHumans(),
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
                    'title' => $student->user->name ?? 'Unknown',
                    'description' => 'New Admission',
                    'color' => 'bg-blue-100 text-blue-700',
                    'time' => $student->created_at->diffForHumans(),
                ];
            });

        // Merge and sort by newest
        $activities = $latestPayments->merge($newStudents)->sortByDesc('time')->values()->take(5);

        return response()->json([
            'stats' => [
                'students' => $totalStudents,
                'staff' => $totalStaff,
                'classes' => $totalClasses,
                'revenue' => (int) $totalRevenue
            ],
            'revenue_chart' => [
                'monthly' => [
                    'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                    'data' => $monthlyRevenueData,
                    'period' => $currentYear
                ],
                'yearly' => [
                    'labels' => $yearlyLabels,
                    'data' => $yearlyRevenueData
                ]
            ],
            'fee_status' => [
                'paid' => (int) $paidFees,
                'unpaid' => (int) $unpaidFees
            ],
            'attendance_chart' => $attendanceDays,
            'recent_activities' => $activities
        ]);
    }

    public function getAllActivities()
    {
        // Fetch all payments (limit to reasonable number)
        $allPayments = FeePayment::with('feeChallan.student.user')
            ->latest('paid_date')
            ->take(50)
            ->get()
            ->map(function ($payment) {
                return [
                    'id' => 'pay_' . $payment->id,
                    'title' => $payment->feeChallan->student->user->name ?? 'Unknown',
                    'description' => 'Paid Fee',
                    'color' => 'bg-emerald-100 text-emerald-700',
                    'time' => $payment->created_at->diffForHumans(),
                ];
            });

        // Fetch all new students
        $allStudents = StudentProfile::with('user')
            ->latest('created_at')
            ->take(50)
            ->get()
            ->map(function ($student) {
                return [
                    'id' => 'reg_' . $student->id,
                    'title' => $student->user->name ?? 'Unknown',
                    'description' => 'New Admission',
                    'color' => 'bg-blue-100 text-blue-700',
                    'time' => $student->created_at->diffForHumans(),
                ];
            });

        // Merge and sort by newest
        $activities = $allPayments->merge($allStudents)
            ->sortByDesc(function ($item) {
                // Parse the diffForHumans output to get proper timestamp ordering
                return match(true) {
                    str_contains($item['time'], 'seconds ago') => now()->timestamp - 0,
                    str_contains($item['time'], 'minute ago') => now()->timestamp - 60,
                    str_contains($item['time'], 'hour ago') => now()->timestamp - 3600,
                    str_contains($item['time'], 'day ago') => now()->timestamp - 86400,
                    str_contains($item['time'], 'week ago') => now()->timestamp - 604800,
                    str_contains($item['time'], 'month ago') => now()->timestamp - 2592000,
                    default => now()->timestamp - 31536000,
                };
            })
            ->values();

        return response()->json([
            'activities' => $activities,
            'count' => $activities->count()
        ]);
    }
}
