<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentAttendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'date',
        'status',       // 'present', 'absent', 'late', 'leave'
        'recorded_by',  // ID of the teacher/admin who marked this
    ];

    protected $casts = [
        'date' => 'date',
    ];

    // --- RELATIONSHIPS ---

    public function student()
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    // Who marked the attendance?
    public function recorder()
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}