<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StaffProfile;
use App\Models\StaffAttendance;
use Illuminate\Support\Facades\Auth;

class StaffController extends Controller
{
    // Get authenticated staff profile + salary info
    public function profile()
    {
        $user = Auth::user();
        $staff = StaffProfile::with('user')->where('user_id', $user->id)->first();

        if (!$staff) {
            return response()->json(['message' => 'Staff profile not found'], 404);
        }

        return response()->json($staff);
    }

    // Update own profile (only phone)
    public function updateProfile(Request $request)
    {
        $request->validate([
            'phone' => 'required|string|max:20',
        ]);

        $user = Auth::user();
        $staff = StaffProfile::where('user_id', $user->id)->first();

        if (!$staff) {
            return response()->json(['message' => 'Staff profile not found'], 404);
        }

        $staff->update(['phone' => $request->phone]);

        return response()->json([
            'message' => 'Profile updated successfully',
            'staff' => $staff
        ]);
    }

    // Get own attendance records
    public function attendance()
    {
        $user = Auth::user();
        $staff = StaffProfile::where('user_id', $user->id)->first();

        if (!$staff) {
            return response()->json(['message' => 'Staff profile not found'], 404);
        }

        $attendance = StaffAttendance::where('staff_id', $staff->id)
            ->orderBy('date', 'desc')
            ->get();

        return response()->json($attendance);
    }
    // Get own salary info
public function salary()
{
    $user = Auth::user();
    $staff = StaffProfile::where('user_id', $user->id)->first();

    if (!$staff) {
        return response()->json(['message' => 'Staff profile not found'], 404);
    }

    return response()->json([
        'salary' => $staff->salary,
        'name' => $staff->user->name ?? 'Unknown',
        'designation' => $staff->designation ?? 'Not assigned',
        'joining_date' => $staff->joining_date
    ]);
}

}
