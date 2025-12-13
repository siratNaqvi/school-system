<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\FeeStructure;
use App\Models\FeeChallan;
use App\Models\FeePayment;
use App\Models\StudentProfile;
use Illuminate\Support\Facades\Response;

class FeeController extends Controller
{
    // --- List all Fee Structures ---
    public function indexStructuralFee()
    {
        $fees = FeeStructure::with('schoolClass')->get();
        return response()->json($fees);
    }

    // --- Store / Add new Fee Structure ---
    public function storeFeeStructure(Request $request)
    {
        $request->validate([
            'school_class_id' => 'required|exists:school_classes,id',
            'tuition_fee' => 'required|numeric',
            'registration_fee' => 'required|numeric',
            'admission_fee' => 'required|numeric',
            'lab_fee' => 'nullable|numeric',
            'sports_fee' => 'nullable|numeric',
            'library_fee' => 'nullable|numeric',
            'medical_fee' => 'nullable|numeric',
            'exam_fee' => 'nullable|numeric',
            'annual_fee' => 'nullable|numeric',
            'description' => 'nullable|string',
        ]);

        $fee = FeeStructure::create($request->all());

        return response()->json([
            'message' => 'Fee Structure created successfully',
            'data' => $fee
        ]);
    }

    // --- Export Fee Structures as CSV ---
    public function exportStructuralFeeCSV()
    {
        $fees = FeeStructure::with('schoolClass')->get();

        $csvData = [];
        $csvData[] = [
            'Class','Tuition Fee','Registration Fee','Admission Fee','Lab Fee',
            'Sports Fee','Library Fee','Medical Fee','Exam Fee','Annual Fee'
        ];

        foreach ($fees as $fee) {
            $csvData[] = [
                $fee->schoolClass->name ?? 'N/A',
                $fee->tuition_fee,
                $fee->registration_fee,
                $fee->admission_fee,
                $fee->lab_fee,
                $fee->sports_fee,
                $fee->library_fee,
                $fee->medical_fee,
                $fee->exam_fee,
                $fee->annual_fee
            ];
        }

        $filename = "fee_structure_" . date('Y-m-d_His') . ".csv";

        $handle = fopen('php://memory', 'w');
        foreach ($csvData as $row) {
            fputcsv($handle, $row);
        }
        rewind($handle);

        return response()->streamDownload(function() use ($handle) {
            fpassthru($handle);
        }, $filename);
    }

    // --- Generate Challans for all students ---
    public function generateChallan()
    {
        // Ensure you load the relationship 'section.schoolClass' on StudentProfile model
        $students = StudentProfile::with('section.schoolClass')->get();

        foreach ($students as $student) {
            // Find fee structure for the student's class
            $feeStructure = FeeStructure::where('school_class_id', $student->section->school_class_id)->first();
            
            if (!$feeStructure) continue;

            $amount = $feeStructure->tuition_fee
                      + $feeStructure->registration_fee
                      + $feeStructure->admission_fee
                      + $feeStructure->lab_fee
                      + $feeStructure->sports_fee
                      + $feeStructure->library_fee
                      + $feeStructure->medical_fee
                      + $feeStructure->exam_fee
                      + $feeStructure->annual_fee;

            FeeChallan::create([
                'student_id' => $student->id,
                'amount_payable' => $amount,
                'due_date' => now()->addDays(15),
                'generated_month' => now()->format('M-Y'),
                'status' => 'unpaid'
            ]);
        }

        return response()->json(['message' => 'Challans generated successfully']);
    }

    // --- Fee Summary Report ---
    public function summaryReport()
    {
        $summary = FeeChallan::with(['student','payments'])->get();
        return response()->json($summary);
    }

    // --- Download Challan (PDF) ---
    public function downloadChallan($id)
    {
        $challan = FeeChallan::with(['student'])->findOrFail($id);

        // Ideally, use a library like DomPDF here
        $pdfContent = "Challan for: " . ($challan->student->user->name ?? 'N/A')
                    . "\nAmount: " . $challan->amount_payable
                    . "\nDue Date: " . $challan->due_date->format('d-M-Y');

        return response($pdfContent)
            ->header('Content-Type', 'text/plain') // Changed to text/plain for placeholder testing
            ->header('Content-Disposition', 'attachment; filename="challan.txt"');
    }
}