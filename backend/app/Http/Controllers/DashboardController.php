<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StudentProfile;
use App\Models\StaffProfile;
use App\Models\SchoolClass;
use App\Models\FeePayment;
use App\Models\StudentAttendance;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. General Counts
        $totalStudents = StudentProfile::count();
        $totalStaff = StaffProfile::count();
        $totalClasses = SchoolClass::count();
        $totalRevenue = FeePayment::sum('paid_amount');

        // 2. Today's Attendance Stats
        $today = Carbon::today()->toDateString();
        
        $attendanceStats = StudentAttendance::whereDate('date', $today)
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $present = $attendanceStats['present'] ?? 0;
        $absent = $attendanceStats['absent'] ?? 0;
        $leave = $attendanceStats['leave'] ?? 0;
        
        $totalMarked = $present + $absent + $leave;
        $attendancePercent = $totalMarked > 0 ? round(($present / $totalMarked) * 100) : 0;

        // 3. Revenue Chart (Monthly Data for Current Year)
        $monthlyRevenue = FeePayment::select(
                DB::raw('MONTH(paid_date) as month'), 
                DB::raw('SUM(paid_amount) as total')
            )
            ->whereYear('paid_date', date('Y'))
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Fill array for 12 months [0, 0, 0...]
        $revenueChart = array_fill(0, 12, 0);
        foreach ($monthlyRevenue as $record) {
            $revenueChart[$record->month - 1] = (int) $record->total;
        }

        // 4. Recent Activities (Merged Feed)
        // Latest 3 Payments
        $payments = FeePayment::with('feeChallan.student.user')
            ->latest()
            ->take(3)
            ->get()
            ->map(function ($p) {
                return [
                    'id' => 'pay_' . $p->id,
                    'title' => 'Fee Received',
                    'description' => ($p->feeChallan->student->user->name ?? 'Unknown') . " paid $" . number_format($p->paid_amount),
                    'time' => $p->created_at->diffForHumans(),
                    'icon' => 'wallet',
                    'color' => 'bg-emerald-100 text-emerald-600'
                ];
            });

        // Latest 3 Admissions
        $admissions = StudentProfile::with('user', 'section.schoolClass')
            ->latest()
            ->take(3)
            ->get()
            ->map(function ($s) {
                return [
                    'id' => 'adm_' . $s->id,
                    'title' => 'New Admission',
                    'description' => ($s->user->name ?? 'Unknown') . " enrolled in " . ($s->section->schoolClass->name ?? 'Class'),
                    'time' => $s->created_at->diffForHumans(),
                    'icon' => 'user',
                    'color' => 'bg-blue-100 text-blue-600'
                ];
            });

        // Merge, Sort by Date, Take 5
        $activities = $payments->merge($admissions)->sortByDesc('created_at')->values()->take(5);

        return response()->json([
            'stats' => [
                'students' => $totalStudents,
                'staff' => $totalStaff,
                'classes' => $totalClasses,
                'revenue' => $totalRevenue
            ],
            'attendance' => [
                'present' => $present,
                'absent' => $absent,
                'leave' => $leave,
                'percent' => $attendancePercent
            ],
            'revenue_chart' => $revenueChart,
            'recent_activities' => $activities
        ]);
    }
}