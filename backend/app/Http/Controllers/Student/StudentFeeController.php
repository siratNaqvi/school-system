<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Models\FeeChallan;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class StudentFeeController extends Controller
{
    /**
     * 1. Fee Status - for FeeStatus.jsx
     */
    public function feeStatus()
    {
        $user = JWTAuth::parseToken()->authenticate();
        $student = $user->studentProfile;

        if (!$student) {
            return response()->json(['error' => 'Student profile not found'], 404);
        }

        // Get all challans
        $fees = FeeChallan::where('student_id', $student->id)
            ->orderBy('due_date', 'desc')
            ->get()
            ->map(function ($challan) {
                $status = $this->computeStatus($challan);
                return [
                    'id' => $challan->id,
                    // FIX: Use Due Date for month name so Nov bills show as "November"
                    'month' => Carbon::parse($challan->due_date)->format('F Y'),
                    // FIX: Map 'amount_payable' to 'amount' so frontend sees the value
                    'amount' => $challan->amount_payable, 
                    'dueDate' => $challan->due_date->format('Y-m-d'),
                    'paidDate' => $status === 'paid' ? $challan->updated_at : null,
                    'status' => $status,
                ];
            });

        // Compute summary using the mapped collection
        $summary = [
            'totalAmount' => $fees->sum('amount'),
            'paidAmount' => $fees->where('status', 'paid')->sum('amount'),
            'pendingAmount' => $fees->where('status', 'pending')->sum('amount'),
            'overdueAmount' => $fees->where('status', 'overdue')->sum('amount'),
        ];

        return response()->json([
            'fees' => $fees,
            'summary' => $summary,
        ]);
    }

    private function computeStatus($challan)
    {
        if ($challan->status === 'paid') {
            return 'paid';
        }
        $today = Carbon::today();
        return $today->gt($challan->due_date) ? 'overdue' : 'pending';
    }

    /**
     * 2. List all challans for DownloadChallan.jsx
     */
    public function listChallans()
    {
        $user = JWTAuth::parseToken()->authenticate();
        $student = $user->studentProfile;

        if (!$student) {
            return response()->json(['error' => 'Student profile not found'], 404);
        }

        $challans = FeeChallan::where('student_id', $student->id)
            ->orderBy('due_date', 'desc')
            ->get()
            ->map(function ($challan) use ($student) {
                return [
                    'id' => $challan->id,
                    'student_name' => $student->name ?? 'N/A',
                    'admission_number' => $student->admission_number ?? 'N/A',
                    'class_name' => $student->class->name ?? 'N/A',
                    'month' => Carbon::parse($challan->due_date)->format('F Y'),
                    // FIX: Map amount_payable
                    'amount' => $challan->amount_payable, 
                    'due_date' => $challan->due_date,
                    'issue_date' => $challan->issue_date,
                    'challan_number' => $challan->challan_number ?? 'CH-'.$challan->id,
                    'status' => $challan->status,
                ];
            });

        return response()->json(['challans' => $challans]);
    }

    /**
     * 3. Download Challan PDF
     */
    public function downloadChallan($id)
    {
        $user = JWTAuth::parseToken()->authenticate();
        $student = $user->studentProfile;

        // FIX: Removed ->whereIn('status', ['pending']) so PAID challans can also be downloaded
        $challan = FeeChallan::where('id', $id)
            ->where('student_id', $student->id)
            ->first();

        if (!$challan) {
            return response()->json(['error' => 'Challan not found'], 404);
        }

        $filePath = "challans/{$challan->challan_number}.pdf";

        // Check if file exists in storage/app/public/challans
        if (!Storage::disk('public')->exists($filePath)) {
            // OPTIONAL: If using dummy data, generate a fake PDF on the fly or return error
            return response()->json(['error' => 'PDF file not found (Dummy data)'], 404);
        }

        return response()->download(storage_path("app/public/{$filePath}"));
    }
}