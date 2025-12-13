<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StaffProfile;

class StaffSalaryController extends Controller
{
    // List all staff salaries
    public function index()
    {
        $staff = StaffProfile::with('user')
            ->orderBy('joining_date', 'asc')
            ->get()
            ->map(function($s) {
                return [
                    'id' => $s->id,
                    'name' => $s->user->name ?? 'N/A',
                    'designation' => $s->designation,
                    'salary' => $s->salary,
                    'joining_date' => $s->joining_date,
                ];
            });

        return response()->json($staff);
    }

    // View one staff salary
    public function show($id)
    {
        $staff = StaffProfile::with('user')->findOrFail($id);

        return response()->json([
            'id' => $staff->id,
            'name' => $staff->user->name ?? 'N/A',
            'designation' => $staff->designation,
            'salary' => $staff->salary,
            'joining_date' => $staff->joining_date,
        ]);
    }

    // Update staff salary
    public function update(Request $request, $id)
    {
        $request->validate([
            'salary' => 'required|numeric|min:0',
        ]);

        $staff = StaffProfile::findOrFail($id);
        $staff->salary = $request->salary;
        $staff->save();

        return response()->json([
            'message' => 'Salary updated successfully',
            'staff' => [
                'id' => $staff->id,
                'name' => $staff->user->name ?? 'N/A',
                'designation' => $staff->designation,
                'salary' => $staff->salary,
                'joining_date' => $staff->joining_date,
            ]
        ]);
    }
}
