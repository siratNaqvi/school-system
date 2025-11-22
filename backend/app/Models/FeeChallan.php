<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeeChallan extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'amount_payable',
        'due_date',
        'generated_month', // e.g., 'Nov-2025'
        'status'           // 'paid', 'unpaid', 'partial'
    ];

    protected $casts = [
        'due_date' => 'date',
        'amount_payable' => 'decimal:2',
    ];

    // --- RELATIONSHIPS ---

    public function student()
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public function payments()
    {
        return $this->hasMany(FeePayment::class);
    }
}