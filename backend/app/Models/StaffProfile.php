<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StaffProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'designation', // e.g., 'Math Teacher'
        'phone',
        'salary',
        'joining_date'
    ];

    protected $casts = [
        'salary' => 'decimal:2',
        'joining_date' => 'date'
    ];

    // Always load the user data (name, email) when fetching a staff profile
    protected $with = ['user'];

    // --- RELATIONSHIPS ---

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // The section this staff member is in charge of (Class Teacher)
    public function sectionInCharge()
    {
        return $this->hasOne(Section::class, 'class_teacher_id');
    }

    public function attendances()
    {
        return $this->hasMany(StaffAttendance::class, 'staff_id');
    }
}