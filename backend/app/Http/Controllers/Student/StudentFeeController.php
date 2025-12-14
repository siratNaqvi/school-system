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

        $fees = FeeChallan::where('student_id', $student->id)
            ->orderBy('due_date', 'desc')
            ->get()
            ->map(function ($challan) {
                $status = $this->computeStatus($challan);
                return [
                    'id' => $challan->id,
                    'month' => $challan->fee_month,
                    'amount' => $challan->total_amount, 
                    'paidAmount' => $challan->paid_amount,
                    'remainingAmount' => $challan->total_amount - $challan->paid_amount,
                    'dueDate' => $challan->due_date->format('Y-m-d'),
                    'paidDate' => $status === 'paid' ? $challan->updated_at->format('Y-m-d') : null,
                    'status' => $status,
                    'challanNo' => $challan->challan_no,
                ];
            });

        $summary = [
            'totalAmount' => $fees->sum('amount'),
            'paidAmount' => $fees->sum('paidAmount'),
            'pendingAmount' => $fees->sum('remainingAmount'),
            'overdueCount' => $fees->where('status', 'overdue')->count(),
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
            ->with(['student', 'schoolClass'])
            ->orderBy('due_date', 'desc')
            ->get()
            ->map(function ($challan) use ($student) {
                return [
                    'id' => $challan->id,
                    'studentName' => $student->user->name ?? 'N/A',
                    'admissionNumber' => $student->admission_number ?? 'N/A',
                    'className' => $challan->schoolClass->name ?? 'N/A',
                    'month' => $challan->fee_month,
                    'amount' => $challan->total_amount, 
                    'paidAmount' => $challan->paid_amount,
                    'dueDate' => $challan->due_date->format('Y-m-d'),
                    'issueDate' => $challan->issue_date->format('Y-m-d'),
                    'challanNo' => $challan->challan_no,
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

        $challan = FeeChallan::where('id', $id)
            ->where('student_id', $student->id)
            ->with(['student.user', 'student.section', 'schoolClass'])
            ->first();

        if (!$challan) {
            return response()->json(['error' => 'Challan not found'], 404);
        }

        $data = [
            'challanNo' => $challan->challan_no,
            'issueDate' => $challan->issue_date->format('d-M-Y'),
            'dueDate' => $challan->due_date->format('d-M-Y'),
            'month' => $challan->fee_month,
            'studentName' => $challan->student->user->name,
            'parentName' => $challan->student->parent_name ?? 'N/A',
            'admissionNumber' => $challan->student->admission_number,
            'className' => $challan->schoolClass->name,
            'section' => $challan->student->section->name,
            'feeDetails' => $challan->fee_details,
            'totalAmount' => $challan->total_amount,
            'paidAmount' => $challan->paid_amount,
            'remainingAmount' => $challan->total_amount - $challan->paid_amount,
            'status' => $challan->status,
        ];

        return response()->json($data);
    }
}