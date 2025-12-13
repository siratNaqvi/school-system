<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StaffProfile;
use App\Models\StaffAttendance;
use Illuminate\Support\Facades\DB;

class StaffAttendanceController extends Controller
{
    /**
     * Get all staff members for attendance marking
     */
    public function getStaffList()
    {
        try {
            $staff = StaffProfile::with('user')->get();

            $staffList = $staff->filter(function($member) {
                return $member->user !== null;
            })->map(function($member) {
                return [
                    'id' => $member->id,
                    'name' => $member->user->name,
                    'email' => $member->user->email,
                    'designation' => $member->designation,
                    'phone' => $member->phone,
                    'salary' => $member->salary,
                    'joining_date' => $member->joining_date,
                    'role' => $member->user->role,
                ];
            })->values();

            return response()->json($staffList);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to fetch staff', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Mark attendance for a single staff member
     */
    public function markAttendance(Request $request)
    {
        $request->validate([
            'staff_id' => 'required|exists:staff_profiles,id',
            'status' => 'required|in:present,absent',
            'date' => 'nullable|date'
        ]);

        try {
            $date = $request->date ?? now()->toDateString();

            $attendance = StaffAttendance::updateOrCreate(
                [
                    'staff_id' => $request->staff_id,
                    'date' => $date
                ],
                [
                    'status' => $request->status
                ]
            );

            return response()->json([
                'message' => 'Staff attendance recorded successfully',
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
     * Mark attendance for multiple staff at once
     */
    public function markBulkAttendance(Request $request)
    {
        $request->validate([
            'attendance' => 'required|array',
            'attendance.*.staff_id' => 'required|exists:staff_profiles,id',
            'attendance.*.status' => 'required|in:present,absent',
            'date' => 'nullable|date'
        ]);

        try {
            $date = $request->date ?? now()->toDateString();
            $attendanceRecords = [];

            DB::beginTransaction();

            foreach ($request->attendance as $record) {
                $attendance = StaffAttendance::updateOrCreate(
                    [
                        'staff_id' => $record['staff_id'],
                        'date' => $date
                    ],
                    [
                        'status' => $record['status']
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
     * Get attendance records (with filters)
     */
    public function getAttendanceRecords(Request $request)
    {
        try {
            $query = StaffAttendance::with('staff.user');

            // Filter by date
            if ($request->date) {
                $query->whereDate('date', $request->date);
            }

            // Filter by date range
            if ($request->start_date && $request->end_date) {
                $query->whereBetween('date', [$request->start_date, $request->end_date]);
            }

            // Filter by status
            if ($request->status) {
                $query->where('status', $request->status);
            }

            // Filter by specific staff
            if ($request->staff_id) {
                $query->where('staff_id', $request->staff_id);
            }

            $records = $query->orderBy('date', 'desc')->get();

            $formattedRecords = $records->map(function($record) {
                return [
                    'id' => $record->id,
                    'staff_id' => $record->staff_id,
                    'staff_name' => $record->staff->user->name,
                    'designation' => $record->staff->designation,
                    'date' => $record->date->format('Y-m-d'),
                    'status' => $record->status,
                    'recorded_at' => $record->created_at->format('Y-m-d H:i:s')
                ];
            });

            return response()->json($formattedRecords);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch attendance records',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get attendance summary for a specific date or date range
     */
    public function getAttendanceSummary(Request $request)
    {
        try {
            $date = $request->date ?? now()->toDateString();

            $totalStaff = StaffProfile::count();
            
            $presentCount = StaffAttendance::where('date', $date)
                ->where('status', 'present')
                ->count();
            
            $absentCount = StaffAttendance::where('date', $date)
                ->where('status', 'absent')
                ->count();
            
            $notMarked = $totalStaff - ($presentCount + $absentCount);

            return response()->json([
                'date' => $date,
                'total_staff' => $totalStaff,
                'present' => $presentCount,
                'absent' => $absentCount,
                'not_marked' => $notMarked,
                'attendance_percentage' => $totalStaff > 0 ? round(($presentCount / $totalStaff) * 100, 2) : 0
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch summary',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get individual staff attendance history
     */
    public function getStaffAttendanceHistory($staffId, Request $request)
    {
        try {
            $query = StaffAttendance::where('staff_id', $staffId);

            // Filter by month
            if ($request->month && $request->year) {
                $query->whereMonth('date', $request->month)
                      ->whereYear('date', $request->year);
            }

            // Filter by date range
            if ($request->start_date && $request->end_date) {
                $query->whereBetween('date', [$request->start_date, $request->end_date]);
            }

            $records = $query->orderBy('date', 'desc')->get();

            return response()->json($records);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch staff history',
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
            $attendance = StaffAttendance::findOrFail($id);
            $attendance->delete();

            return response()->json(['message' => 'Attendance record deleted successfully']);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete attendance',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}