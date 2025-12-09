<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Arr;
use Carbon\Carbon;

// Models used for seeding
use App\Models\User;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\StaffProfile;
use App\Models\StudentProfile;
use App\Models\StudentAttendance;
use App\Models\StaffAttendance;
use App\Models\FeeStructure;
use App\Models\FeeChallan;
use App\Models\FeePayment;

class DataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * This seeder populates the database with:
     * - Admin user
     * - Classes (Grade 1 to 5) and their Sections (A & B)
     * - Teachers and StaffProfiles
     * - Students with StudentProfiles
     * - Fee Structures, Challans, and Payments
     * - Student and Staff Attendance
     */
    public function run()
    {
        $faker = \Faker\Factory::create(); // Faker for generating fake data

        // ------------------------------
        // 1) Admin User
        // ------------------------------
        $admin = User::firstOrCreate(
            ['email' => 'admin@school.com'], // Unique email
            [
                'name' => 'Super Admin',       // Name of admin
                'password' => Hash::make('password'), // Password (hashed)
                'role' => 'admin',             // Role in system
                'is_active' => true,           // Active account
            ]
        );
        $this->command->info('Admin ensured: admin@school.com / password');

        // ------------------------------
        // 2) Create Classes (Grade 1 to 10)
        // ------------------------------
        $classes = [];
        for ($i = 1; $i <= 10; $i++) {
            // Ensure class exists, otherwise create it
            $classes[$i] = SchoolClass::firstOrCreate(['name' => "Grade $i"]);
        }
        $this->command->info('Created Grades 1..10');

        // ------------------------------
        // 3) Create Sections A & B for each class
        // ------------------------------
        $sections = [];
        foreach ($classes as $classIndex => $cls) {
            // Create Section A
            $sections[$classIndex]['A'] = Section::firstOrCreate([
                'name' => 'A',
                'school_class_id' => $cls->id,
            ]);
            // Create Section B
            $sections[$classIndex]['B'] = Section::firstOrCreate([
                'name' => 'B',
                'school_class_id' => $cls->id,
            ]);
        }
        $this->command->info('Created Sections A & B for Grades 1..10 (20 sections total)');

        // ------------------------------
        // 4) Create Teachers and Staff Profiles
        // ------------------------------
        $teacherProfileIds = []; // Keep track of created teacher IDs
        $subjects = ['Math','Science','English','Computer','Physics','Chemistry','Biology','Urdu','Islamiyat','History','Arts'];

        // Create 15 teachers for testing (distinct staff members)
        for ($t = 1; $t <= 15; $t++) {
            // Create a staff user
            $u = User::firstOrCreate(
                ['email' => "seeded_teacher{$t}@school.com"],
                [
                    'name' => $faker->name . " T$t", // Random name with teacher number
                    'password' => Hash::make('password'),
                    'role' => 'staff',
                    'is_active' => true,
                ]
            );

            // Create StaffProfile for teacher
            $sp = StaffProfile::firstOrCreate(
                ['user_id' => $u->id],
                [
                    'designation' => Arr::random($subjects),         // Random subject
                    'phone' => '03' . $faker->numerify('#########'), // Fake phone number
                    'salary' => $faker->numberBetween(25000, 70000), // Random salary
                    'joining_date' => $faker->dateTimeBetween('-5 years', 'now')->format('Y-m-d'), // Random joining date
                ]
            );

            $teacherProfileIds[] = $sp->id; // Save teacher ID
        }
        // Assign first 15 teachers to the first 15 sections (leave remaining 5 unassigned)
        // Build a flat ordered list of section models (Grade1 A, Grade1 B, Grade2 A, ...)
        $flatSections = [];
        foreach ($classes as $classIndex => $cls) {
            foreach (['A', 'B'] as $sectionKey) {
                $flatSections[] = $sections[$classIndex][$sectionKey];
            }
        }

        // Assign one teacher per section for the first 15 sections
        for ($i = 0; $i < count($teacherProfileIds) && $i < count($flatSections); $i++) {
            $flatSections[$i]->update(['class_teacher_id' => $teacherProfileIds[$i]]);
        }

        $this->command->info('Created 15 teachers + staff_profiles and assigned them to 15 of 20 sections (5 left unassigned)');

        // ------------------------------
        // 5) Create Students and StudentProfiles
        // ------------------------------
        $studentProfileIds = [];
        $totalStudents = 50;

        for ($i = 1; $i <= $totalStudents; $i++) {
            $name = $faker->firstName . ' ' . $faker->lastName; // Random student name
            $email = "seeded_student{$i}@school.com";          // Unique student email

            // Create student user
            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => Hash::make('password'),
                    'role' => 'student',
                    'is_active' => true,
                ]
            );

            // Assign student to a class and section
            $classIndex = (($i - 1) % count($classes)) + 1;
            $sectionKey = ($i % 2 === 0) ? 'A' : 'B';

            // Generate unique admission number based on user_id
            $admission_number = 'ADM' . str_pad($user->id, 4, '0', STR_PAD_LEFT);

            // Create StudentProfile
            $profile = StudentProfile::firstOrCreate(
                ['admission_number' => $admission_number],
                [
                    'user_id' => $user->id,
                    'section_id' => $sections[$classIndex][$sectionKey]->id,
                    'parent_name' => $faker->name . ' (Parent)',
                    'parent_phone' => '03' . $faker->numerify('#########'),
                    'dob' => $faker->dateTimeBetween('-15 years', '-6 years')->format('Y-m-d'),
                    'gender' => $faker->randomElement(['male','female','other']),
                ]
            );

            $studentProfileIds[] = $profile->id;
        }
        $this->command->info("Created {$totalStudents} students");

        // ------------------------------
        // 6) Fee Structures for each class
        // ------------------------------
        foreach ($classes as $cIndex => $cls) {
            FeeStructure::firstOrCreate(
                ['school_class_id' => $cls->id],
                [
                    'tuition_fee' => 2000 + ($cIndex - 1) * 300, // Increment fee by grade
                    'description' => "Monthly tuition for Grade $cIndex",
                ]
            );
        }
        $this->command->info('Fee structures created');

        // ------------------------------
        // 7) Fee Challans and Payments
        // ------------------------------
        $months = ['2025-08','2025-09','2025-10','2025-11','2025-12']; // Example months

        foreach ($studentProfileIds as $sid) {
            $num = rand(2,4); // Random number of challans per student
            for ($c = 0; $c < $num; $c++) {
                $monthKey = $months[array_rand($months)];
                $generated_month = date('M-Y', strtotime($monthKey . '-01'));

                $student = StudentProfile::find($sid);
                $section = Section::find($student->section_id);
                $feeStruct = FeeStructure::where('school_class_id', $section->school_class_id)->first();
                $amount = $feeStruct ? $feeStruct->tuition_fee : 2500;

                // Randomly decide payment status
                $randStatus = rand(0,100);
                if ($randStatus < 60) $status = 'paid';
                elseif ($randStatus < 85) $status = 'partial';
                else $status = 'unpaid';

                // Create fee challan
                $challan = FeeChallan::firstOrCreate(
                    ['student_id' => $sid, 'generated_month' => $generated_month],
                    [
                        'amount_payable' => $amount,
                        'due_date' => Carbon::createFromFormat('Y-m-d', $monthKey . '-10')->addDays(15)->toDateString(),
                        'status' => $status,
                    ]
                );

                // Create payment if status is paid or partial
                if ($status === 'paid') {
                    FeePayment::firstOrCreate(
                        ['fee_challan_id' => $challan->id],
                        [
                            'paid_amount' => $amount,
                            'paid_date' => Carbon::createFromFormat('Y-m-d', $monthKey . '-12')->toDateString(),
                            'payment_method' => $faker->randomElement(['Cash','Bank Transfer','Card']),
                        ]
                    );
                } elseif ($status === 'partial') {
                    $paid = round($amount * (rand(30,70)/100));
                    FeePayment::firstOrCreate(
                        ['fee_challan_id' => $challan->id],
                        [
                            'paid_amount' => $paid,
                            'paid_date' => Carbon::createFromFormat('Y-m-d', $monthKey . '-14')->toDateString(),
                            'payment_method' => $faker->randomElement(['Cash','Bank Transfer']),
                        ]
                    );
                }
            }
        }
        $this->command->info('Fee challans + payments created');

        // ------------------------------
        // 8) Student Attendance
        // ------------------------------
        $today = Carbon::today();
        $daysBack = 30;

        foreach ($studentProfileIds as $sid) {
            for ($d = 0; $d < 10; $d++) { // Random 10 days attendance per student
                $date = $today->copy()->subDays(rand(0, $daysBack));
                StudentAttendance::firstOrCreate(
                    ['student_id' => $sid, 'date' => $date->toDateString()],
                    [
                        'status' => $faker->randomElement(['present','absent','late','leave']),
                        'recorded_by' => $admin->id,
                    ]
                );
            }
        }
        $this->command->info('Student attendance records created');

        // ------------------------------
        // 9) Staff Attendance
        // ------------------------------
        foreach ($teacherProfileIds as $staffId) {
            for ($d = 0; $d < 10; $d++) { // Random 10 days attendance per teacher
                $date = $today->copy()->subDays(rand(0, $daysBack));
                StaffAttendance::firstOrCreate(
                    ['staff_id' => $staffId, 'date' => $date->toDateString()],
                    [
                        'status' => $faker->randomElement(['present','absent','late']),
                    ]
                );
            }
        }
        $this->command->info('Staff attendance records created');

        $this->command->info('DataSeeder finished: all data seeded successfully.');
    }
}