<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SchoolClass extends Model
{
    use HasFactory;

    protected $fillable = ['name']; // e.g., 'Grade 10'

    // --- RELATIONSHIPS ---

    // A class has many sections (10-A, 10-B)
    public function sections()
    {
        return $this->hasMany(Section::class);
    }

    // A class has a specific fee structure
    public function feeStructure()
    {
        return $this->hasOne(FeeStructure::class);
    }
}