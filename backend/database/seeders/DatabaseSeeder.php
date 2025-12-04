<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\StaffProfile;
use App\Models\StudentProfile;
use App\Models\FeeStructure;
use App\Models\FeeChallan;
use App\Models\FeePayment;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Create Super Admin
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@school.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $this->command->info('✅ Admin Account Created');

        // 2. Create Staff (Teachers)
        $teachers = [];
        for ($i = 1; $i <= 5; $i++) {
            $user = User::create([
                'name' => "Teacher $i",
                'email' => "teacher$i@school.com",
                'password' => Hash::make('password'),
                'role' => 'staff',
                'is_active' => true,
            ]);

            $profile = StaffProfile::create([
                'user_id' => $user->id,
                'designation' => 'Senior Teacher',
                'phone' => '123456789' . $i,
                'salary' => 50000 + ($i * 1000),
                'joining_date' => Carbon::now()->subMonths($i * 2),
            ]);
            
            $teachers[] = $profile;
        }
        $this->command->info('✅ 5 Teachers Created');

        // 3. Create Classes & Sections
        $classNames = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'];
        
        foreach ($classNames as $index => $className) {
            $class = SchoolClass::create(['name' => $className]);

            // Create Fee Structure for this Class
            FeeStructure::create([
                'school_class_id' => $class->id,
                'tuition_fee' => 5000 + ($index * 500),
                'description' => "Monthly tuition for $className"
            ]);

            // Create Sections (Assigning Teachers in rotation)
            $sectionNames = ['A', 'B'];
            foreach ($sectionNames as $secIndex => $secName) {
                // Pick a teacher (using modulo to rotate through available teachers)
                $teacher = $teachers[($index + $secIndex) % count($teachers)];

                $section = Section::create([
                    'name' => $secName,
                    'school_class_id' => $class->id,
                    'class_teacher_id' => $teacher->id
                ]);

                // 4. Create Students for this Section
                $this->createStudentsForSection($section);
            }
        }
        $this->command->info('✅ Classes, Sections & Fee Structures Created');
    }

    private function createStudentsForSection($section)
    {
        for ($i = 1; $i <= 3; $i++) {
            // Create User Login
            $user = User::create([
                'name' => "Student {$section->schoolClass->name} {$section->name} $i",
                'email' => strtolower(str_replace(' ', '', "std{$section->id}{$i}@school.com")),
                'password' => Hash::make('password'),
                'role' => 'student',
                'is_active' => true,
            ]);

            // Create Profile
            $student = StudentProfile::create([
                'user_id' => $user->id,
                'section_id' => $section->id,
                'admission_number' => "ADM-" . date('Y') . "-{$section->id}-{$i}",
                'parent_name' => "Parent of " . $user->name,
                'parent_phone' => "03001234567",
                'dob' => '2010-01-01',
                'gender' => ($i % 2 == 0) ? 'female' : 'male',
            ]);

            // 5. Generate a Fee Challan for this student
            $challan = FeeChallan::create([
                'student_id' => $student->id,
                'amount_payable' => 5500,
                'due_date' => Carbon::now()->addDays(10),
                'generated_month' => Carbon::now()->format('M-Y'),
                'status' => ($i == 1) ? 'paid' : 'unpaid' // First student pays, others pending
            ]);

            // If paid, create a payment record
            if ($challan->status === 'paid') {
                FeePayment::create([
                    'fee_challan_id' => $challan->id,
                    'paid_amount' => 5500,
                    'paid_date' => Carbon::now(),
                    'payment_method' => 'Cash'
                ]);
            }
        }
    }
}