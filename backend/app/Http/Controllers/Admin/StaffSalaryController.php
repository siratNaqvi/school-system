<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StaffProfile;

use App\Models\StaffSalaryRecord;
use Carbon\Carbon;

class StaffSalaryController extends Controller
{
    // List all staff salaries
    public function index()
    {
        $staff = StaffProfile::with('user')
            ->orderBy('joining_date', 'asc')
            ->get()
            ->map(function ($s) {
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


    // Generate monthly salary records
    public function generate(Request $request)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $salaryDate = Carbon::createFromFormat('Y-m', $month)->startOfMonth();

        $staffMembers = StaffProfile::all();
        $count = 0;

        foreach ($staffMembers as $staff) {
            // Check if record already exists for this month
            $exists = StaffSalaryRecord::where('staff_id', $staff->id)
                ->where('salary_month', $salaryDate->format('Y-m-d'))
                ->exists();

            if (!$exists && $staff->salary > 0) {
                StaffSalaryRecord::create([
                    'staff_id' => $staff->id,
                    'amount' => $staff->salary,
                    'salary_month' => $salaryDate->format('Y-m-d'),
                    'status' => 'pending',
                ]);
                $count++;
            }
        }

        return response()->json([
            'message' => "Successfully generated $count salary records for " . $salaryDate->format('F Y'),
            'count' => $count
        ]);
    }


    // Get salary records with filtering
    public function getRecords(Request $request)
    {
        $query = StaffSalaryRecord::with(['staff.user'])
            ->orderBy('salary_month', 'desc');

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        if ($request->has('month') && $request->month) {
            $query->where('salary_month', 'like', $request->month . '%');
        }

        $records = $query->get()->map(function ($record) {
            return [
                'id' => $record->id,
                'staff_name' => $record->staff?->user?->name ?? 'Unknown',
                'designation' => $record->staff?->designation ?? 'N/A',
                'amount' => $record->amount,
                'salary_month' => Carbon::parse($record->salary_month)->format('F Y'),
                'status' => $record->status,
                'payment_date' => $record->payment_date ? Carbon::parse($record->payment_date)->format('Y-m-d') : null,
                'created_at' => $record->created_at->format('Y-m-d'),
            ];
        })->values();

        return response()->json($records);
    }

    // Update salary status
    public function updateStatus(Request $request)
    {
        $request->validate([
            'id' => 'required|exists:staff_salary_records,id',
            'status' => 'required|in:pending,paid,cancelled',
            'payment_date' => 'nullable|date'
        ]);

        $record = StaffSalaryRecord::findOrFail($request->id);
        $record->status = $request->status;

        if ($request->status === 'paid') {
            $record->payment_date = $request->payment_date ?? Carbon::now();
        }

        $record->save();

        return response()->json([
            'message' => 'Salary status updated successfully',
            'record' => $record
        ]);
    }

    // Update specific salary record details
    public function updateRecord(Request $request, $id)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0',
            'status' => 'required|in:pending,paid,cancelled',
            'payment_date' => 'nullable|date'
        ]);

        $record = StaffSalaryRecord::findOrFail($id);
        $record->amount = $request->amount;
        $record->status = $request->status;

        if ($request->status === 'paid' && !$record->payment_date) {
            $record->payment_date = $request->payment_date ?? Carbon::now();
        } else if ($request->status !== 'paid') {
            $record->payment_date = null;
        }

        $record->save();

        return response()->json([
            'message' => 'Salary record updated successfully',
            'record' => $record
        ]);
    }
}
