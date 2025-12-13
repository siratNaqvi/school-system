<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Section;
use App\Models\StudentAttendance;
use App\Models\StudentProfile;

class StaffStudentController extends Controller
{
    // Get students for logged-in staff's sections
    public function studentList()
    {
        $staffProfile = Auth::user()->staffProfile;

        if (!$staffProfile) {
            return response()->json(['message' => 'No staff profile found'], 404);
        }

        // Get sections assigned to this staff
        $sections = Section::with(['students.user', 'schoolClass'])
            ->where('class_teacher_id', $staffProfile->id)
            ->get();

        // Collect all students
        $students = $sections->flatMap(function($section) {
            return $section->students->map(function($student) use ($section) {
                return [
                    'id' => $student->id,
                    'name' => $student->user->name,
                    'email' => $student->user->email,
                    'admission_number' => $student->admission_number,
                    'class' => $section->schoolClass->name,
                    'section' => $section->name,
                    'parent_name' => $student->parent_name,
                    'parent_phone' => $student->parent_phone
                ];
            });
        });

        return response()->json($students);
    }

    // Save attendance (bulk)
    public function markAttendance(Request $request)
    {
        $request->validate([
            'attendance' => 'required|array',
            'attendance.*.student_id' => 'required|exists:student_profiles,id',
            'attendance.*.status' => 'required|in:present,absent,late,leave',
            'date' => 'nullable|date'
        ]);

        $staffProfile = Auth::user()->staffProfile;
        $date = $request->date ?? now()->toDateString();

        $successCount = 0;
        $errorCount = 0;
        $errors = [];

        foreach ($request->attendance as $att) {
            $student = StudentProfile::where('id', $att['student_id'])
                ->whereHas('section', fn($q) => $q->where('class_teacher_id', $staffProfile->id))
                ->first();

            if (!$student) {
                $errorCount++;
                $errors[] = [
                    'student_id' => $att['student_id'],
                    'error' => 'Student not assigned to your sections'
                ];
                continue;
            }

            try {
                StudentAttendance::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'date' => $date
                    ],
                    [
                        'status' => $att['status'],
                        'recorded_by' => Auth::id()
                    ]
                );
                $successCount++;
            } catch (\Exception $e) {
                $errorCount++;
                $errors[] = [
                    'student_id' => $att['student_id'],
                    'error' => $e->getMessage()
                ];
            }
        }

        return response()->json([
            'message' => "$successCount attendance records saved, $errorCount failed.",
            'errors' => $errors
        ]);
    }

    // Get attendance for staff's sections
    public function sectionAttendance(Request $request)
{
    $staffProfile = Auth::user()->staffProfile;
    $date = $request->query('date', now()->toDateString()); // default today

    $sectionIds = Section::where('class_teacher_id', $staffProfile->id)->pluck('id');

    $attendance = StudentAttendance::with('student.user')
        ->whereIn('student_id', function($q) use ($sectionIds) {
            $q->select('id')->from('student_profiles')->whereIn('section_id', $sectionIds);
        })
        ->where('date', $date) // filter by selected date
        ->orderBy('date', 'desc')
        ->get();

    return response()->json($attendance);
}


}
