<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeePayment extends Model
{
    use HasFactory;

    protected $fillable = [
        'fee_challan_id', 
        'amount_paid', 
        'payment_date', 
        'payment_method', 
        'transaction_id', 
        'remarks', 
        'collected_by'
    ];

    protected $casts = [
        'payment_date' => 'date',
    ];

    public function challan()
    {
        return $this->belongsTo(FeeChallan::class, 'fee_challan_id');
    }

    public function collector()
    {
        return $this->belongsTo(User::class, 'collected_by');
    }
}