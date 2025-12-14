<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StudentProfile;
use App\Models\StudentAttendance;
use Illuminate\Support\Facades\DB;

class StudentAttendanceController extends Controller
{
    /**
     * Get students by class and section for attendance marking
     */
    public function getStudentList(Request $request)
    {
        try {
            $query = StudentProfile::with('user');

            if ($request->class_id) {
                $query->whereHas('section', function($q) use ($request) {
                    $q->where('school_class_id', $request->class_id);
                });
            }

            if ($request->section_id) {
                $query->where('section_id', $request->section_id);
            }

            // Order by name for easier marking
            $students = $query->get()->sortBy(function($student) {
                return $student->user->name;
            });

            $studentList = $students->map(function($student) {
                return [
                    'id' => $student->id,
                    'name' => $student->user->name,
                    'email' => $student->user->email,
                    'admission_number' => $student->admission_number,
                    'section_id' => $student->section_id,
                ];
            })->values();

            return response()->json($studentList);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to fetch students', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Mark attendance for a single student
     */
    public function markAttendance(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:student_profiles,id',
            'status' => 'required|in:present,absent,late,leave',
            'date' => 'nullable|date'
        ]);

        try {
            $date = $request->date ?? now()->toDateString();

            $attendance = StudentAttendance::updateOrCreate(
                [
                    'student_id' => $request->student_id,
                    'date' => $date
                ],
                [
                    'status' => $request->status,
                    'recorded_by' => auth()->user()->id
                ]
            );

            return response()->json([
                'message' => 'Student attendance recorded successfully',
                'attendance' => $attendance
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to record attendance',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mark attendance for multiple students at once
     */
    public function markBulkAttendance(Request $request)
    {
        $request->validate([
            'attendance' => 'required|array',
            'attendance.*.student_id' => 'required|exists:student_profiles,id',
            'attendance.*.status' => 'required|in:present,absent,late,leave',
            'date' => 'nullable|date'
        ]);

        try {
            $date = $request->date ?? now()->toDateString();
            $attendanceRecords = [];

            DB::beginTransaction();

            foreach ($request->attendance as $record) {
                $attendance = StudentAttendance::updateOrCreate(
                    [
                        'student_id' => $record['student_id'],
                        'date' => $date
                    ],
                    [
                        'status' => $record['status'],
                        'recorded_by' => auth()->user()->id
                    ]
                );
                $attendanceRecords[] = $attendance;
            }

            DB::commit();

            return response()->json([
                'message' => 'Bulk attendance recorded successfully',
                'count' => count($attendanceRecords)
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to record bulk attendance',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get attendance records (Used for History Log and Monthly Visual Grid)
     */
    public function getAttendanceRecords(Request $request)
    {
        try {
            $query = StudentAttendance::with(['student.user', 'student.section.schoolClass']);

            // Filter by specific Date
            if ($request->date) {
                $query->whereDate('date', $request->date);
            }

            // Filter by Date Range (for Monthly View)
            if ($request->start_date && $request->end_date) {
                $query->whereBetween('date', [$request->start_date, $request->end_date]);
            }

            if ($request->status) {
                $query->where('status', $request->status);
            }

            if ($request->student_id) {
                $query->where('student_id', $request->student_id);
            }

            // Filter by Class
            if ($request->class_id) {
                $query->whereHas('student.section', function($q) use ($request) {
                    $q->where('school_class_id', $request->class_id);
                });
            }

            // Filter by Section
            if ($request->section_id) {
                $query->whereHas('student', function($q) use ($request) {
                    $q->where('section_id', $request->section_id);
                });
            }

            // Dynamic Pagination Size (Default 20, Max 500 for monthly view)
            $perPage = $request->input('per_page', 20);
            
            // Order: Latest Date first, then Student Name
            $records = $query->join('student_profiles', 'student_attendances.student_id', '=', 'student_profiles.id')
                             ->join('users', 'student_profiles.user_id', '=', 'users.id')
                             ->select('student_attendances.*') // Avoid column collision
                             ->orderBy('student_attendances.date', 'desc')
                             ->orderBy('users.name', 'asc')
                             ->paginate($perPage);

            $formattedRecords = $records->getCollection()->map(function($record) {
                return [
                    'id' => $record->id,
                    'student_id' => $record->student_id,
                    'student_name' => $record->student->user->name,
                    'admission_number' => $record->student->admission_number,
                    'class' => $record->student->section->schoolClass->name ?? 'N/A',
                    'section' => $record->student->section->name ?? 'N/A',
                    'date' => $record->date->format('Y-m-d'),
                    'status' => $record->status,
                    'recorded_at' => $record->created_at->format('Y-m-d H:i:s')
                ];
            });

            return response()->json([
                'data' => $formattedRecords,
                'current_page' => $records->currentPage(),
                'last_page' => $records->lastPage(),
                'total' => $records->total()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch attendance records',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get attendance summary for a specific date (Stats Cards)
     */
    public function getAttendanceSummary(Request $request)
    {
        try {
            $date = $request->date ?? now()->toDateString();

            // Base query for total students in the selected scope
            $studentQuery = StudentProfile::query();

            if ($request->class_id) {
                $studentQuery->whereHas('section', function($q) use ($request) {
                    $q->where('school_class_id', $request->class_id);
                });
            }

            if ($request->section_id) {
                $studentQuery->where('section_id', $request->section_id);
            }

            $totalStudents = $studentQuery->count();
            
            // Base query for attendance records on that date
            $attendanceBase = StudentAttendance::where('date', $date);

            // Apply scope filters to attendance query as well
            if ($request->class_id) {
                $attendanceBase->whereHas('student.section', function($q) use ($request) {
                    $q->where('school_class_id', $request->class_id);
                });
            }
            if ($request->section_id) {
                $attendanceBase->whereHas('student', function($q) use ($request) {
                    $q->where('section_id', $request->section_id);
                });
            }

            // Clone query to get counts efficiently without re-running joins
            $present = (clone $attendanceBase)->where('status', 'present')->count();
            $absent = (clone $attendanceBase)->where('status', 'absent')->count();
            $late = (clone $attendanceBase)->where('status', 'late')->count();
            $leave = (clone $attendanceBase)->where('status', 'leave')->count();
            
            $notMarked = $totalStudents - ($present + $absent + $late + $leave);

            return response()->json([
                'date' => $date,
                'total_students' => $totalStudents,
                'present' => $present,
                'absent' => $absent,
                'late' => $late,
                'leave' => $leave,
                'not_marked' => max(0, $notMarked), // Ensure no negative numbers
                'attendance_percentage' => $totalStudents > 0 ? round(($present / $totalStudents) * 100, 1) : 0
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch summary',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get individual student attendance history
     */
    public function getStudentAttendanceHistory($studentId, Request $request)
    {
        try {
            $query = StudentAttendance::where('student_id', $studentId);

            if ($request->month && $request->year) {
                $query->whereMonth('date', $request->month)
                      ->whereYear('date', $request->year);
            }

            if ($request->start_date && $request->end_date) {
                $query->whereBetween('date', [$request->start_date, $request->end_date]);
            }

            $records = $query->orderBy('date', 'desc')->get();

            return response()->json($records);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch student history',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete attendance record
     */
    public function deleteAttendance($id)
    {
        try {
            $attendance = StudentAttendance::findOrFail($id);
            $attendance->delete();

            return response()->json(['message' => 'Attendance record deleted successfully']);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete attendance',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export attendance to CSV
     */
    public function exportAttendanceCSV(Request $request)
    {
        try {
            $query = StudentAttendance::with(['student.user', 'student.section.schoolClass']);

            if ($request->start_date && $request->end_date) {
                $query->whereBetween('date', [$request->start_date, $request->end_date]);
            } else {
                // Default to current month if no range specified
                $query->whereMonth('date', now()->month);
            }

            if ($request->class_id) {
                $query->whereHas('student.section', function($q) use ($request) {
                    $q->where('school_class_id', $request->class_id);
                });
            }

            if ($request->section_id) {
                $query->whereHas('student', function($q) use ($request) {
                    $q->where('section_id', $request->section_id);
                });
            }

            $records = $query->orderBy('date', 'asc')
                             ->orderBy('student_id', 'asc')
                             ->get();

            if ($records->isEmpty()) {
                return response()->json(['message' => 'No records to export'], 400);
            }

            $headers = ["Student Name", "Admission Number", "Class", "Section", "Date", "Status"];
            
            $rows = $records->map(function($record) {
                return [
                    $record->student->user->name,
                    $record->student->admission_number,
                    $record->student->section->schoolClass->name ?? 'N/A',
                    $record->student->section->name,
                    $record->date->format('Y-m-d'),
                    ucfirst($record->status)
                ];
            });

            $csvContent = [
                implode(",", $headers),
                ...$rows->map(fn($row) => implode(",", array_map(fn($item) => "\"$item\"", $row)))
            ];

            return response()->streamDownload(function() use ($csvContent) {
                echo implode("\n", $csvContent);
            }, 'student_attendance_' . now()->format('Y-m-d') . '.csv');
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to export attendance',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}