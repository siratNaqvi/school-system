<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeeChallan extends Model
{
    use HasFactory;

    protected $fillable = [
        'challan_no',
        'student_id',
        'school_class_id',
        'fee_month',
        'academic_year',
        'issue_date',
        'due_date',
        'fee_details', // JSON column
        'total_amount',
        'paid_amount',
        'arrears',
        'fine',
        'status'
    ];

    // Cast JSON to array and Dates automatically
    protected $casts = [
        'fee_details' => 'array',
        'issue_date' => 'date',
        'due_date' => 'date',
    ];

    public function student()
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    public function payments()
    {
        return $this->hasMany(FeePayment::class, 'fee_challan_id');
    }

    /**
     * The "booted" method of the model.
     * Automatically update total_amount based on fee_details whenever saved.
     */
    protected static function booted()
    {
        static::saving(function ($challan) {
            // Ensure total_amount matches the sum of fee_details
            if (!empty($challan->fee_details)) {
                $details = $challan->fee_details;
                // Cast might not have happened yet if setting raw attribute, safe check
                if (is_string($details)) {
                    $details = json_decode($details, true);
                }

                if (is_array($details)) {
                    // Filter out non-numeric values just in case
                    $numericDetails = array_filter($details, function ($val) {
                        return is_numeric($val);
                    });
                    $challan->total_amount = array_sum($numericDetails);
                }
            }
        });
    }
}