<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class StudentProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'section_id',
        'admission_number',
        'parent_name',
        'parent_phone',
        'dob',
        'gender'
    ];

    protected $casts = [
        'dob' => 'date',
    ];

    // Automatically load user and section info
    protected $with = ['user', 'section'];

    // --- RELATIONSHIPS ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function section()
    {
        return $this->belongsTo(Section::class);
    }

    public function attendances()
    {
        return $this->hasMany(StudentAttendance::class, 'student_id');
    }

    public function feeChallans()
    {
        return $this->hasMany(FeeChallan::class, 'student_id');
    }

    public function class()
    {
        return $this->section->schoolClass();
    }
}