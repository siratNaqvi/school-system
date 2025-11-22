<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Section extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',             // e.g., 'Section A'
        'school_class_id',  // Link to parent class
        'class_teacher_id'  // Link to in-charge teacher
    ];

    // --- RELATIONSHIPS ---

    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class);
    }

    // Defines the 'In-charge' teacher logic
    public function classTeacher()
    {
        return $this->belongsTo(StaffProfile::class, 'class_teacher_id');
    }

    public function students()
    {
        return $this->hasMany(StudentProfile::class);
    }
}