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
        'admission_fee',
        'registration_fee',
        'lab_fee',
        'computer_fee',
        'sports_fee',
        'library_fee',
        'exam_fee',
        'medical_fee',
        'transport_fee',
        'annual_charges',
        'paper_fund',
        'id_card_fee',
        'description',
    ];

    protected $appends = ['total'];

    /**
     * Calculate total monthly package dynamically.
     */
    public function getTotalAttribute()
    {
        return $this->tuition_fee +
            $this->lab_fee +
            $this->computer_fee +
            $this->sports_fee +
            $this->transport_fee +
            $this->medical_fee;
    }

    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }
}