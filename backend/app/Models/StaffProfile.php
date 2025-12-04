<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StaffProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'designation', 'phone', 'salary', 'joining_date'
    ];

    // Automatically load the User (Name/Email) when fetching a profile
    protected $with = ['user'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}