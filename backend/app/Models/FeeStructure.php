<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeeStructure extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_class_id',
        'tuition_fee',
        'description'
    ];

    protected $casts = [
        'tuition_fee' => 'decimal:2',
    ];

    // --- RELATIONSHIPS ---

    // Fees are defined for a Class (e.g., Grade 10 costs $500)
    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class);
    }
}