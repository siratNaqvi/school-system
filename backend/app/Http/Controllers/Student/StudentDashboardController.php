<?php
namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Models\StudentAttendance;
use App\Models\FeeChallan;
use Carbon\Carbon;

use Illuminate\Support\Facades\DB;

class StudentDashboardController extends Controller
{
    public function index()
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();
            $student = $user->studentProfile;

            if (!$student) {
                return response()->json(['error' => 'Student profile not found'], 404);
            }

            // 1. Calculate Attendance (Current Month)
            $startOfMonth = Carbon::now()->startOfMonth();
            $attendanceRecords = StudentAttendance::where('student_id', $student->id)
                ->where('date', '>=', $startOfMonth)
                ->get();

            $present = $attendanceRecords->where('status', 'present')->count();
            $absent = $attendanceRecords->where('status', 'absent')->count();
            $late = $attendanceRecords->where('status', 'late')->count();
            $totalDays = $present + $absent + $late;

            // Avoid division by zero
            $percentage = $totalDays > 0 ? round(($present / $totalDays) * 100) : 0;

            // 2. Calculate Fees (Pending)
            $pendingFees = FeeChallan::where('student_id', $student->id)
                ->whereIn('status', ['pending', 'overdue', 'unpaid']) // Added 'unpaid' as it was used in generation
                ->sum(DB::raw('total_amount - paid_amount'));

            // 3. Get Class & Teacher Info (Using Safe Navigation ?->)
            $className = $student->section?->schoolClass?->name ?? 'No Class';
            $sectionName = $student->section?->name ?? 'N/A';
            $teacherName = $student->section?->classTeacher?->user?->name ?? 'Not Assigned';

            return response()->json([
                'student_name' => $user->name,
                'class_section' => "$className - $sectionName",
                'attendance' => [
                    'percentage' => $percentage,
                    'present' => $present,
                    'absent' => $absent,
                ],
                'fees' => [
                    'pending_amount' => $pendingFees
                ],
                'teacher' => $teacherName
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => 'Server Error: ' . $e->getMessage()], 500);
        }
    }
}