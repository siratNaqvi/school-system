<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeePayment extends Model
{
    use HasFactory;

    protected $fillable = [
        'fee_challan_id',
        'paid_amount',
        'paid_date',
        'payment_method' // 'Cash', 'Bank Transfer'
    ];

    protected $casts = [
        'paid_date' => 'date',
        'paid_amount' => 'decimal:2',
    ];

    // --- RELATIONSHIPS ---

    public function feeChallan()
    {
        return $this->belongsTo(FeeChallan::class);
    }
}