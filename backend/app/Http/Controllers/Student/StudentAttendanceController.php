<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Models\StudentAttendance;
use Carbon\Carbon;

class StudentAttendanceController extends Controller
{
    public function getAttendance()
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();
            $student = $user->studentProfile;

            if (!$student) {
                return response()->json(['error' => 'Student profile not found'], 404);
            }

            // 1. Get Raw Data
            $attendance = StudentAttendance::where('student_id', $student->id)
                ->orderBy('date', 'desc')
                ->get();

            // 2. Calculate Overall Stats
            $stats = [
                'present' => $attendance->where('status', 'present')->count(),
                'absent' => $attendance->where('status', 'absent')->count(),
                'late' => $attendance->where('status', 'late')->count(),
                'leave' => $attendance->where('status', 'leave')->count(),
            ];

            // 3. Prepare Chart Data (Group by Month)
            // We group by "Y-m" (e.g., 2023-10) to separate months correctly
            $chartData = $attendance->groupBy(function($date) {
                return Carbon::parse($date->date)->format('M Y'); // Keys will be "Jan 2024", "Feb 2024"
            })->map(function ($monthRecords, $monthName) {
                $totalDays = $monthRecords->count();
                $presentDays = $monthRecords->whereIn('status', ['present', 'late'])->count(); // Usually 'late' counts as present
                
                return [
                    'name' => $monthName, // Label for X-Axis
                    'percentage' => $totalDays > 0 ? round(($presentDays / $totalDays) * 100, 1) : 0,
                    'total' => $totalDays,
                    'present' => $presentDays
                ];
            })->values()->reverse(); // Re-index array and flip so oldest month is first (left to right)

            return response()->json([
                'attendance' => $attendance,
                'stats' => $stats,
                'chart_data' => $chartData
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch attendance'], 500);
        }
    }
}