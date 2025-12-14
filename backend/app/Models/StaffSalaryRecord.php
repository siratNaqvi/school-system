<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StaffSalaryRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'staff_id',
        'amount',
        'salary_month',
        'status',
        'payment_date'
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'salary_month' => 'date',
        'payment_date' => 'date',
    ];

    public function staff()
    {
        return $this->belongsTo(StaffProfile::class, 'staff_id');
    }
}
