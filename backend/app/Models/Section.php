<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Section extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'school_class_id', 'class_teacher_id'];

    // --- RELATIONSHIPS (Must exist for API to work) ---

    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function classTeacher()
    {
        return $this->belongsTo(StaffProfile::class, 'class_teacher_id');
    }
    
    public function students()
    {
        return $this->hasMany(StudentProfile::class);
    }
}