<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\StudentProfile;
use App\Models\Section;
use App\Models\StudentAttendance;
use Carbon\Carbon;

class StaffDashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $staffProfile = $user->staffProfile;

        if (!$staffProfile) {
            return response()->json(['error' => 'Staff profile not found'], 404);
        }

        // Sections assigned to this teacher
        $sections = Section::where('class_teacher_id', $staffProfile->id)->get();
        $sectionIds = $sections->pluck('id');

        // Students in those sections
        $students = StudentProfile::whereIn('section_id', $sectionIds)->get();
        $studentIds = $students->pluck('id');

        // Metrics
        $totalStudents = $students->count();
        $totalSections = $sections->count();

        // Attendance Trend (last 7 days) – optimized
        $startDate = Carbon::today()->subDays(6)->startOfDay();
        $endDate = Carbon::today()->endOfDay();

        $attendanceRecords = StudentAttendance::whereIn('student_id', $studentIds)
            ->whereBetween('date', [$startDate, $endDate])
            ->get()
            ->groupBy(function($item) {
                return $item->date->format('Y-m-d');
            });

        $attendanceTrend = [];
        $lateTrend = [];
        $leaveTrend = [];

        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i)->format('Y-m-d');
            $records = $attendanceRecords->get($date, collect());

            $present = $records->where('status', 'present')->count();
            $late = $records->where('status', 'late')->count();
            $leave = $records->where('status', 'leave')->count();
            $total = $records->count();

            $attendanceTrend[] = [
                'date' => $date,
                'label' => Carbon::parse($date)->format('D'),
                'percentage' => $total > 0 ? round(($present / $total) * 100) : 0
            ];

            $lateTrend[] = ['date' => $date, 'count' => $late];
            $leaveTrend[] = ['date' => $date, 'count' => $leave];
        }

        // Recent attendance activities
        $recentAttendance = StudentAttendance::whereIn('student_id', $studentIds)
            ->latest('date')
            ->take(5)
            ->with('student.user')
            ->get()
            ->map(fn($a) => [
                'student' => $a->student->user->name ?? 'Unknown',
                'status' => $a->status,
                'date' => $a->date->format('Y-m-d')
            ]);

        return response()->json([
            'stats' => [
                'total_students' => $totalStudents,
                'total_sections' => $totalSections
            ],
            'attendance_trend' => $attendanceTrend,
            'late_trend' => $lateTrend,
            'leave_trend' => $leaveTrend,
            'recent_attendance' => $recentAttendance
        ]);
    }
}
