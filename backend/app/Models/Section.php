<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Section extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'school_class_id', 'class_teacher_id'];

    // --- RELATIONSHIPS (Must exist for API to work) ---

    // 1. Link to School Class
    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class);
    }

    // 2. Link to Teacher (StaffProfile)
    // Function name 'classTeacher' matches the controller's with('classTeacher')
    public function classTeacher()
    {
        return $this->belongsTo(StaffProfile::class, 'class_teacher_id');
    }
    
    public function students()
    {
        return $this->hasMany(StudentProfile::class);
    }
}