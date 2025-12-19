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
use App\Models\PasswordChangeRequest;
use Illuminate\Support\Facades\DB;



namespace App\Http\Controllers\Admin;

// ... (All use statements) ...

class DashboardController extends Controller
{
    public function index()
    {
        // ... (Existing index() method code) ...
    }

    public function getAllActivities()
    {
        // ... (Existing getAllActivities() method code) ...
    }

    // <--- START OF NEW CODE --->

    /**
     * Approves a pending password change request.
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function approvePasswordRequest(Request $request)
    {
        $request->validate(['id' => 'required|exists:password_change_requests,id']);
        
        $passwordRequest = PasswordChangeRequest::findOrFail($request->id);
        
        if ($passwordRequest->status === 'pending') {
            // 1. Update the request status to 'approved'
            $passwordRequest->status = 'approved';
            $passwordRequest->save();

            // 2. You might want to notify the user that their request is approved
            
            return response()->json([
                'success' => true, 
                'message' => 'Password change request approved.',
                'user_id' => $passwordRequest->user_id
            ]);
        }

        return response()->json(['success' => false, 'message' => 'Request is no longer pending.'], 400);
    }

    /**
     * Denies a pending password change request.
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function denyPasswordRequest(Request $request)
    {
        $request->validate(['id' => 'required|exists:password_change_requests,id']);
        
        $passwordRequest = PasswordChangeRequest::findOrFail($request->id);
        
        if ($passwordRequest->status === 'pending') {
            // 1. Update the request status to 'denied'
            $passwordRequest->status = 'denied';
            $passwordRequest->save();

            // 2. You might want to notify the user that their request was denied.
            
            return response()->json(['success' => true, 'message' => 'Password change request denied.']);
        }

        return response()->json(['success' => false, 'message' => 'Request is no longer pending.'], 400);
    }
    // <--- END OF NEW CODE --->
}

class DashboardController extends Controller
{
    public function index()
    {
        // ... (Existing code for metrics, charts, and activities remains the same) ...

        // 6. Password Change Requests Notification
        $passwordRequests = PasswordChangeRequest::with('user')
            ->where('status', 'pending')
            ->latest()
            ->get()
            ->map(fn($r) => [
                'id' => $r->id,
                'name' => $r->user?->name ?? 'Unknown',
                'email' => $r->user?->email ?? 'Unknown',
                'requested_at' => $r->created_at->diffForHumans(),
            ]);

        // Flag to show alert on frontend
        $showPasswordAlert = $passwordRequests->isNotEmpty();

        // 7. Response to frontend
        return response()->json([
            'stats' => [
                'students' => $totalStudents,
                'staff' => $totalStaff,
                'classes' => $totalClasses,
                'revenue' => (int)$totalRevenue
            ],
            'revenue_chart' => [
                'monthly' => [
                    'labels' => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
                    'data' => $monthlyRevenueData,
                    'period' => $currentYear
                ],
                'yearly' => [
                    'labels' => $yearlyLabels,
                    'data' => $yearlyRevenueData
                ]
            ],
            'fee_status' => [
                'paid' => (int)$paidFees,
                'unpaid' => (int)$unpaidFees
            ],
            'attendance_chart' => $attendanceDays,
            'recent_activities' => $activities,
            // These two fields are the key for your alert:
            'password_requests' => $passwordRequests,
            'show_password_alert' => $showPasswordAlert 
        ]);
    }

    public function getAllActivities()
    {
        // ... (Existing code for getAllActivities remains the same) ...
    }

    /**
     * Approves a pending password change request.
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function approvePasswordRequest(Request $request)
    {
        $request->validate(['id' => 'required|exists:password_change_requests,id']);
        
        $passwordRequest = PasswordChangeRequest::findOrFail($request->id);
        
        if ($passwordRequest->status === 'pending') {
            // 1. Update the request status to 'approved'
            $passwordRequest->status = 'approved';
            $passwordRequest->save();

            // 2. You might want to notify the user that their request is approved
            //    and they can now proceed with the password change process.
            
            return response()->json([
                'success' => true, 
                'message' => 'Password change request approved.',
                'user_id' => $passwordRequest->user_id
            ]);
        }

        return response()->json(['success' => false, 'message' => 'Request is no longer pending.'], 400);
    }

    /**
     * Denies a pending password change request.
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function denyPasswordRequest(Request $request)
    {
        $request->validate(['id' => 'required|exists:password_change_requests,id']);
        
        $passwordRequest = PasswordChangeRequest::findOrFail($request->id);
        
        if ($passwordRequest->status === 'pending') {
            // 1. Update the request status to 'denied'
            $passwordRequest->status = 'denied';
            $passwordRequest->save();

            // 2. You might want to notify the user that their request was denied.
            
            return response()->json(['success' => true, 'message' => 'Password change request denied.']);
        }

        return response()->json(['success' => false, 'message' => 'Request is no longer pending.'], 400);
    }
}