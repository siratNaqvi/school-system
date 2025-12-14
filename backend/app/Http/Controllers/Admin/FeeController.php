<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\FeeStructure;
use App\Models\FeeChallan;
use App\Models\StudentProfile;
use App\Models\SchoolClass;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class FeeController extends Controller
{
    // ... [Previous methods: indexStructuralFee, storeFeeStructure remain unchanged] ...

    public function indexStructuralFee(Request $request)
    {
        $structures = FeeStructure::with('schoolClass')->get();
        return response()->json($structures);
    }

    public function storeFeeStructure(Request $request)
    {
        $validated = $request->validate([
            'school_class_id' => 'required|exists:school_classes,id',
            'tuition_fee' => 'required|numeric|min:0',
            'lab_fee' => 'nullable|numeric|min:0',
            'computer_fee' => 'nullable|numeric|min:0',
            'sports_fee' => 'nullable|numeric|min:0',
            'exam_fee' => 'nullable|numeric|min:0',
            'transport_fee' => 'nullable|numeric|min:0',
            'medical_fee' => 'nullable|numeric|min:0',
            'admission_fee' => 'nullable|numeric|min:0',
            'registration_fee' => 'nullable|numeric|min:0',
            'library_fee' => 'nullable|numeric|min:0',
            'annual_charges' => 'nullable|numeric|min:0',
            'paper_fund' => 'nullable|numeric|min:0',
            'id_card_fee' => 'nullable|numeric|min:0',
            'description' => 'nullable|string'
        ]);

        $structure = FeeStructure::updateOrCreate(
            ['school_class_id' => $request->school_class_id],
            $validated
        );

        return response()->json(['message' => 'Fee structure saved successfully', 'data' => $structure->load('schoolClass')]);
    }

    public function updateFeeStructure(Request $request, $id)
    {
        $structure = FeeStructure::findOrFail($id);

        $validated = $request->validate([
            'tuition_fee' => 'nullable|numeric|min:0',
            'lab_fee' => 'nullable|numeric|min:0',
            'computer_fee' => 'nullable|numeric|min:0',
            'sports_fee' => 'nullable|numeric|min:0',
            'exam_fee' => 'nullable|numeric|min:0',
            'transport_fee' => 'nullable|numeric|min:0',
            'medical_fee' => 'nullable|numeric|min:0',
            'admission_fee' => 'nullable|numeric|min:0',
            'registration_fee' => 'nullable|numeric|min:0',
            'library_fee' => 'nullable|numeric|min:0',
            'annual_charges' => 'nullable|numeric|min:0',
            'paper_fund' => 'nullable|numeric|min:0',
            'id_card_fee' => 'nullable|numeric|min:0',
            'description' => 'nullable|string'
        ]);

        $structure->update($validated);

        return response()->json(['message' => 'Fee structure updated successfully', 'data' => $structure->load('schoolClass')]);
    }

    public function destroyFeeStructure($id)
    {
        $structure = FeeStructure::findOrFail($id);
        $structure->delete();
        return response()->json(['message' => 'Fee structure deleted successfully']);
    }

    /**
     * NEW: Get list of generated challans with filters
     */
    public function getChallans(Request $request)
    {
        $query = FeeChallan::with(['student.user', 'schoolClass']);

        if ($request->class_id) {
            $query->where('school_class_id', $request->class_id);
        }

        if ($request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('challan_no', 'like', "%$search%")
                    ->orWhereHas('student.user', function ($subQ) use ($search) {
                        $subQ->where('name', 'like', "%$search%");
                    })
                    ->orWhereHas('student', function ($subQ) use ($search) {
                        $subQ->where('admission_number', 'like', "%$search%");
                    });
            });
        }

        if ($request->fee_month) {
            $query->where('fee_month', $request->fee_month);
        }

        if ($request->status) {
            $statuses = explode(',', $request->status);
            $query->whereIn('status', $statuses);
        }

        $challans = $query->latest()->paginate(20);

        return response()->json($challans);
    }

    public function generateChallan(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:school_classes,id',
            'fee_month' => 'required|string',
            'due_date' => 'required|date',
        ]);

        $classId = $request->class_id;
        $structure = FeeStructure::where('school_class_id', $classId)->first();

        if (!$structure) {
            return response()->json(['message' => 'No Fee Structure found for this class.'], 400);
        }

        $students = StudentProfile::whereHas('section', function ($q) use ($classId) {
            $q->where('school_class_id', $classId);
        })->get();

        if ($students->isEmpty()) {
            return response()->json(['message' => 'No students found in this class.'], 400);
        }

        $generatedCount = 0;
        $skippedCount = 0;

        foreach ($students as $student) {
            $exists = FeeChallan::where('student_id', $student->id)
                ->where('fee_month', $request->fee_month)
                ->exists();

            if ($exists) {
                $skippedCount++;
                continue;
            }

            $feeDetails = [
                'Tuition Fee' => $structure->tuition_fee,
                'Lab Charges' => $structure->lab_fee,
                'Computer Fee' => $structure->computer_fee,
                'Sports Fund' => $structure->sports_fee,
                'Exam Fee' => $structure->exam_fee,
                'Transport Fee' => $structure->transport_fee,
                'Medical Fee' => $structure->medical_fee,
            ];
            $feeDetails = array_filter($feeDetails, fn($val) => $val > 0);

            $totalAmount = array_sum($feeDetails);

            $challanNo = $this->generateUniqueChallanNo();

            FeeChallan::create([
                'challan_no' => $challanNo,
                'student_id' => $student->id,
                'school_class_id' => $classId,
                'fee_month' => $request->fee_month,
                'academic_year' => date('Y') . '-' . (date('Y') + 1),
                'issue_date' => now(),
                'due_date' => $request->due_date,
                'total_amount' => $totalAmount,
                'fee_details' => $feeDetails,
                'status' => 'unpaid'
            ]);

            $generatedCount++;
        }

        return response()->json([
            'message' => "Generated $generatedCount challans successfully.",
            'skipped' => $skippedCount
        ]);
    }

    private function generateUniqueChallanNo()
    {
        do {
            $challanNo = 'CH-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        } while (FeeChallan::where('challan_no', $challanNo)->exists());

        return $challanNo;
    }

    public function updateStatus(Request $request)
    {
        $validated = $request->validate([
            'challan_id' => 'required|exists:fee_challans,id',
            'status' => 'required|in:paid,partial,unpaid',
            'amount_paid' => 'nullable|numeric|min:0',
            'payment_date' => 'nullable|date',
            'payment_method' => 'nullable|string',
            'remarks' => 'nullable|string',
        ]);

        $challan = FeeChallan::findOrFail($validated['challan_id']);

        // Update Challan Status
        $challan->status = $validated['status'];

        // Handle Payments
        if ($validated['status'] === 'paid') {
            // Full payment logic
            $remaining = $challan->total_amount - $challan->paid_amount;
            $amountToPay = $remaining; // Pay off everything

            $challan->paid_amount = $challan->total_amount;
            $challan->arrears = 0; // Assuming arrears are cleared if fully paid
        } elseif ($validated['status'] === 'partial') {
            $amountToPay = $validated['amount_paid'] ?? 0;
            $challan->paid_amount += $amountToPay;

            // Check if fully paid now
            if ($challan->paid_amount >= $challan->total_amount) {
                $challan->status = 'paid';
                $challan->paid_amount = $challan->total_amount; // Cap it
            }
        } else {
            // Unpaid - resetting
            $amountToPay = 0;
            // If resetting to unpaid, we should probably reset paid_amount to 0
            // BUT, we might want to keep the payment records? 
            // PROPOSAL: If setting to 'unpaid', we assume it's a reset.
            $challan->paid_amount = 0;
            $challan->arrears = 0;
        }

        $challan->save();

        // Record Transaction
        if (isset($amountToPay) && $amountToPay > 0) {
            \App\Models\FeePayment::create([
                'fee_challan_id' => $challan->id,
                'amount_paid' => $amountToPay,
                'payment_date' => $validated['payment_date'] ?? now(),
                'payment_method' => $validated['payment_method'] ?? 'Cash',
                'remarks' => $validated['remarks'] ?? 'Manual Update by Admin',
                'collected_by' => auth()->id() ?? 1,
            ]);
        }

        return response()->json(['message' => 'Challan status updated successfully', 'challan' => $challan]);
    }

    public function getChallanPayments($id)
    {
        $payments = \App\Models\FeePayment::where('fee_challan_id', $id)
            ->with(['collector']) // Assuming relationship exists or just ignore for now
            ->orderBy('payment_date', 'desc')
            ->get();

        return response()->json($payments);
    }

    public function downloadChallan($id)
    {
        $challan = FeeChallan::with(['student.user', 'student.section', 'schoolClass'])->findOrFail($id);

        $data = [
            'challan_no' => $challan->challan_no,
            'issue_date' => Carbon::parse($challan->issue_date)->format('d-M-Y'),
            'due_date' => Carbon::parse($challan->due_date)->format('d-M-Y'),
            'fee_month' => $challan->fee_month,
            'student_name' => $challan->student->user->name,
            'father_name' => $challan->student->parent_name ?? 'N/A',
            'roll_no' => $challan->student->admission_number,
            'class_name' => $challan->schoolClass->name,
            'section' => $challan->student->section->name,
            'fees' => $challan->fee_details,
            'total_amount' => number_format($challan->total_amount),
            'amount_in_words' => $this->numberToWords($challan->total_amount) . ' Only',
        ];

        return response()->json($data);
    }

    private function numberToWords($number)
    {
        $formatter = new \NumberFormatter("en", \NumberFormatter::SPELLOUT);
        return ucwords($formatter->format($number));
    }

    public function summaryReport(Request $request)
    {
        $month = $request->input('month', date('F')); // Default to current month
        $year = $request->input('year', date('Y'));

        // Match the format stored in DB "October 2025" or similar
        // If your DB splits them, adjust query. Based on migration: $table->string('fee_month'); // e.g., "October 2025"
        $feeMonthInfo = "$month $year";

        $query = FeeChallan::query();

        // If strictly filtering by specific month string
        if ($request->has('month') && $request->has('year')) {
            $query->where('fee_month', $feeMonthInfo);
        }

        // Global Stats
        // Clone query for efficiency or just use separate queries
        // Since we need class grouping, let's do aggregation

        // We need to group by school_class_id
        $breakdown = DB::table('fee_challans')
            ->join('school_classes', 'fee_challans.school_class_id', '=', 'school_classes.id')
            ->select(
                'school_classes.id as school_class_id',
                'school_classes.name as class_name',
                DB::raw('COUNT(*) as student_count'),
                DB::raw('SUM(total_amount) as expected'),
                DB::raw('SUM(paid_amount) as collected')
            )
            ->where('fee_challans.fee_month', $feeMonthInfo)
            ->groupBy('school_classes.id', 'school_classes.name')
            ->get();

        // Calculate totals from breakdown
        $totalExpected = $breakdown->sum('expected');
        $totalCollected = $breakdown->sum('collected');
        $totalPending = $totalExpected - $totalCollected;

        return response()->json([
            'total_expected' => $totalExpected,
            'total_collected' => $totalCollected,
            'pending' => $totalPending,
            'recovery_rate' => $totalExpected > 0 ? round(($totalCollected / $totalExpected) * 100, 2) : 0,
            'breakdown' => $breakdown
        ]);
    }

    public function syncTotals()
    {
        $challans = FeeChallan::with('payments')->get();
        $count = 0;
        $fixed_unpaid = 0;

        foreach ($challans as $challan) {
            // 1. Recalculate total_amount (via saving)
            // 2. Sync paid_amount with actual payments
            $realPaid = $challan->payments->sum('amount_paid');

            // Fix: If status is 'unpaid' but has paid amount, maybe status should be partial?
            // Or if we want to trust the status, we should check logic.
            // For now, let's treat 'paid_amount' as the truth from payments.

            if (abs($challan->paid_amount - $realPaid) > 1) {
                $challan->paid_amount = $realPaid;
            }

            // Fix: If status is 'unpaid' but paid > 0, fix status
            if (strtolower($challan->status) === 'unpaid' && $challan->paid_amount > 0) {
                if ($challan->paid_amount >= $challan->total_amount) {
                    $challan->status = 'paid';
                } else {
                    $challan->status = 'partial';
                }
                $fixed_unpaid++;
            }

            // Fix: If status is 'paid' but paid < total, fix status (downgrade)
            if (strtolower($challan->status) === 'paid' && $challan->paid_amount < $challan->total_amount) {
                if ($challan->paid_amount > 0) {
                    $challan->status = 'partial';
                } else {
                    $challan->status = 'unpaid';
                }
                $fixed_unpaid++;
            }

            $challan->save();
            $count++;
        }
        return response()->json([
            'message' => "Synced totals for $count challans.",
            'fixed_anomalies' => $fixed_unpaid
        ]);
    }
}