<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\StaffProfile;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Create the Super Admin User
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@school.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->command->info('Admin Account Created (admin@school.com / password)');

        // 2. Create Classes (1 to 10)
        $classes = [
            'Play Group', 'Nursery', 'Prep',
            'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
            'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'
        ];

        foreach ($classes as $className) {
            $class = SchoolClass::create(['name' => $className]);

            // 3. Create Sections A and B for each class
            Section::create(['name' => 'A', 'school_class_id' => $class->id]);
            Section::create(['name' => 'B', 'school_class_id' => $class->id]);
        }

        $this->command->info('Classes and Sections Created');

        // 4. Create a Dummy Teacher (Staff)
        $teacherUser = User::create([
            'name' => 'John Teacher',
            'email' => 'teacher@school.com',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'is_active' => true,
        ]);

        StaffProfile::create([
            'user_id' => $teacherUser->id,
            'designation' => 'Senior Math Teacher',
            'phone' => '1234567890',
            'salary' => 50000,
            'joining_date' => now(),
        ]);

        $this->command->info('Dummy Teacher Created');
    }
}