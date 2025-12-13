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
use App\Models\StudentAttendance;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Clean Slate (Wipe DB)
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        User::truncate();
        StaffProfile::truncate();
        SchoolClass::truncate();
        Section::truncate();
        StudentProfile::truncate();
        FeeStructure::truncate();
        FeeChallan::truncate();
        FeePayment::truncate();
        StudentAttendance::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->command->info('🧹 Database wiped clean.');

        // 2. Create Super Admin
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@school.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // 3. Create 10 Staff Members
        $teachers = [];
        for ($i = 1; $i <= 10; $i++) {
            $user = User::create([
                'name' => fake()->name(),
                'email' => "teacher$i@school.com",
                'password' => Hash::make('password'),
                'role' => 'staff',
                'is_active' => true,
            ]);

            $teachers[] = StaffProfile::create([
                'user_id' => $user->id,
                'designation' => 'Teacher',
                'phone' => fake()->phoneNumber(),
                'salary' => rand(40000, 80000),
                'joining_date' => Carbon::now()->subMonths(rand(1, 24)),
            ]);
        }

        // 4. Create Classes (1 to 10)
        $classes = [];
        for ($i = 1; $i <= 10; $i++) {
            $classes[] = SchoolClass::create(['name' => "Grade $i"]);
        }

        // 5. Create Sections & Students
        foreach ($classes as $index => $class) {
            
            // Create Fee Structure for this class
            FeeStructure::create([
                'school_class_id' => $class->id,
                'tuition_fee' => 5000 + ($index * 500), // Grade 1 = 5000, Grade 10 = 9500
                'description' => 'Monthly Tuition'
            ]);

            // Create Sections A and B
            $sections = ['A', 'B'];
            foreach ($sections as $secName) {
                $teacher = $teachers[rand(0, 9)]; // Random teacher
                
                $section = Section::create([
                    'name' => $secName,
                    'school_class_id' => $class->id,
                    'class_teacher_id' => $teacher->id
                ]);

                // Create 5 Students per Section
                for ($j = 1; $j <= 5; $j++) {
                    $studentUser = User::create([
                        'name' => fake()->name(),
                        'email' => fake()->unique()->safeEmail(),
                        'password' => Hash::make('password'),
                        'role' => 'student',
                        'is_active' => true,
                    ]);

                    $student = StudentProfile::create([
                        'user_id' => $studentUser->id,
                        'section_id' => $section->id,
                        'admission_number' => "ADM-" . date('Y') . "-{$class->id}-{$section->id}-{$j}",
                        'parent_name' => fake()->name(),
                        'parent_phone' => fake()->phoneNumber(),
                        'dob' => '2015-01-01',
                        'gender' => ($j % 2 == 0) ? 'female' : 'male',
                        'created_at' => Carbon::now()->subDays(rand(0, 60)) // Joined recently
                    ]);

                    // --- A. Generate Historical Fee Payments (For Revenue Chart) ---
                    // We simulate payments for Jan to Dec
                    for ($m = 1; $m <= 12; $m++) {
                        // 70% chance they paid this month
                        if (rand(1, 100) <= 70) {
                            $challan = FeeChallan::create([
                                'student_id' => $student->id,
                                'amount_payable' => 5000 + ($index * 500),
                                'due_date' => Carbon::create(date('Y'), $m, 10),
                                'generated_month' => Carbon::create(date('Y'), $m, 1)->format('M-Y'),
                                'status' => 'paid'
                            ]);

                            FeePayment::create([
                                'fee_challan_id' => $challan->id,
                                'paid_amount' => $challan->amount_payable,
                                'paid_date' => Carbon::create(date('Y'), $m, rand(1, 28)), // Random day in month
                                'payment_method' => 'Online'
                            ]);
                        }
                    }

                    // --- B. Generate Today's Attendance (For Donut Chart) ---
                    // 80% Present, 15% Absent, 5% Leave
                    $rand = rand(1, 100);
                    $status = 'present';
                    if ($rand > 80) $status = 'absent';
                    if ($rand > 95) $status = 'leave';

                    StudentAttendance::create([
                        'student_id' => $student->id,
                        'date' => Carbon::today(),
                        'status' => $status,
                        'recorded_by' => 1 // Admin ID
                    ]);
                }
            }
        }

        $this->command->info('✅ Dashboard Data Populated Successfully!');
        $this->command->info('   - Login: admin@school.com / password');
        $this->command->info('   - 100 Students Created');
        $this->command->info('   - Fee Payments Generated for Revenue Chart');
        $this->command->info('   - Attendance Marked for Today');
    }
}
