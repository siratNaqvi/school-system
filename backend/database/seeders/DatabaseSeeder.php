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
use Faker\Factory as Faker;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        $faker = Faker::create();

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

        // 1. Create Admin
        $admin = User::create([
            'name' => 'Super Admin',
            'email' => 'admin@school.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);
        $this->command->info('✅ Admin created: admin@school.com / password');

        // 2. Create Classes
        $classes = [];
        for ($i = 1; $i <= 10; $i++) {
            $classes[$i] = SchoolClass::create(['name' => "Grade $i"]);
        }
        $this->command->info('✅ Created 10 classes (Grade 1-10)');

        // 3. Create Sections & Fee Structures
        $sections = [];
        $sectionCounter = 0;
        foreach ($classes as $classIndex => $class) {
            // Updated Fee Structure with detailed heads
            FeeStructure::create([
                'school_class_id' => $class->id,
                'tuition_fee' => 3000 + ($classIndex * 500),
                'lab_fee' => $classIndex > 5 ? 500 : 0, // Lab fee only for senior classes
                'computer_fee' => 300,
                'sports_fee' => 200,
                'exam_fee' => 1000,
                'library_fee' => 150,
                'medical_fee' => 100,
                'description' => 'Standard Monthly Fee for ' . $class->name
            ]);

            foreach (['A', 'B'] as $sectionName) {
                $sections[++$sectionCounter] = Section::create([
                    'name' => $sectionName,
                    'school_class_id' => $class->id,
                    'class_teacher_id' => null
                ]);
            }
        }
        $this->command->info('✅ Created 20 sections (A & B for each grade) & Fee Structures');

        // 4. Create Teachers
        $teachers = [];
        // Create 25 teachers to match/exceed 20 sections
        for ($i = 1; $i <= 25; $i++) {
            $user = User::create([
                'name' => $faker->name(),
                'email' => "teacher$i@school.com",
                'password' => Hash::make('password'),
                'role' => 'staff',
                'is_active' => true,
            ]);

            $teachers[$i] = StaffProfile::create([
                'user_id' => $user->id,
                'designation' => 'Teacher',
                'phone' => '03' . $faker->numerify('#########'),
                'salary' => rand(40000, 80000),
                'joining_date' => $faker->dateTimeBetween('-5 years', 'now')->format('Y-m-d'),
            ]);
        }
        $this->command->info('✅ Created 25 teachers');

        // Assign Teachers to Sections
        $teacherIds = array_keys($teachers);
        shuffle($teacherIds); // Randomize order
        $sectionIds = array_keys($sections);

        foreach ($sectionIds as $idx => $sectionId) {
            // Use modulo to ensure we never run out of teachers if sections > teachers (though we have 25 teachers for 20 sections)
            // But per requirement "1 teacher can assigned to 1 section ONLY", we must ensure unique.
            // Since we have 25 teachers and 20 sections, direct mapping $teacherIds[$idx] works fine.

            if (!isset($teacherIds[$idx])) {
                $this->command->warn("Not enough teachers for section $sectionId! Skipping assignment.");
                continue;
            }

            $section = $sections[$sectionId];
            $teacherId = $teachers[$teacherIds[$idx]]->id;
            $section->update(['class_teacher_id' => $teacherId]);
        }
        $this->command->info('✅ Assigned 20 teachers to 20 sections (1:1 mapping)');

        // 5. Create Students & Generate Fee History
        $studentsPerSection = 25; // Increased for demo
        $studentCounter = 0;

        foreach ($sections as $section) {
            for ($i = 1; $i <= $studentsPerSection; $i++) {
                $studentCounter++;

                $studentUser = User::create([
                    'name' => $faker->name(),
                    'email' => "student$studentCounter@school.com",
                    'password' => Hash::make('password'),
                    'role' => 'student',
                    'is_active' => true,
                ]);

                $student = StudentProfile::create([
                    'user_id' => $studentUser->id,
                    'section_id' => $section->id,
                    'admission_number' => "ADM" . date('Y') . str_pad($studentCounter, 4, '0', STR_PAD_LEFT),
                    'parent_name' => $faker->name(),
                    'parent_phone' => '03' . $faker->numerify('#########'),
                    'dob' => $faker->dateTimeBetween('-15 years', '-6 years')->format('Y-m-d'),
                    'gender' => $faker->randomElement(['male', 'female', 'other']),
                    'created_at' => $faker->dateTimeBetween('-6 months', 'now')
                ]);

                // Call the updated method for Fee Challans
                $this->createFeeChallansAndPayments($student, $section->schoolClass, $faker);
            }
        }
        $this->command->info("✅ Created " . ($studentCounter) . " students with Fee History");

        // 6. Create Attendance
        $students = StudentProfile::all();
        $today = Carbon::today();

        foreach ($students as $student) {
            // Generate 60 days of history
            for ($d = 0; $d < 60; $d++) {
                $date = $today->copy()->subDays($d);
                if ($date->isWeekend())
                    continue;

                StudentAttendance::create([
                    'student_id' => $student->id,
                    'date' => $date->toDateString(),
                    'status' => $faker->randomElement(['present', 'present', 'present', 'absent', 'late', 'leave']),
                    'recorded_by' => $admin->id
                ]);
            }
        }
        $this->command->info('✅ Created attendance records');

        $this->command->info('════════════════════════════════════════════');
        $this->command->info('   ✅ SEEDER COMPLETED SUCCESSFULLY');
        $this->command->info('════════════════════════════════════════════');
    }

    private function generateUniqueChallanNo()
    {
        do {
            $challanNo = 'CH-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        } while (FeeChallan::where('challan_no', $challanNo)->exists());

        return $challanNo;
    }

    private function createFeeChallansAndPayments($student, $schoolClass, $faker)
    {
        $feeStructure = FeeStructure::where('school_class_id', $schoolClass->id)->first();
        if (!$feeStructure)
            return;

        $months = ['2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12'];

        foreach ($months as $monthStr) {
            $monthDate = Carbon::createFromFormat('Y-m', $monthStr);
            $feeMonthName = $monthDate->format('F Y'); // e.g. "October 2024"
            $dueDate = $monthDate->copy()->addDays(10);

            // 70% chance a challan was generated
            if (rand(1, 100) > 70)
                continue;

            // Calculate Totals using model logic manually here for seeding
            $totalAmount = $feeStructure->tuition_fee +
                $feeStructure->lab_fee +
                $feeStructure->computer_fee +
                $feeStructure->sports_fee +
                $feeStructure->exam_fee;

            // Prepare the Fee Details JSON snapshot
            $feeDetails = [
                'Tuition Fee' => $feeStructure->tuition_fee,
                'Computer Charges' => $feeStructure->computer_fee,
                'Sports Fund' => $feeStructure->sports_fee,
                'Exam Fee' => $feeStructure->exam_fee,
            ];

            if ($feeStructure->lab_fee > 0) {
                $feeDetails['Science Lab'] = $feeStructure->lab_fee;
            }

            $challanNo = $this->generateUniqueChallanNo();

            $challan = FeeChallan::create([
                'challan_no' => $challanNo,
                'student_id' => $student->id,
                'school_class_id' => $schoolClass->id,
                'fee_month' => $feeMonthName,
                'academic_year' => '2024-2025',
                'issue_date' => $monthDate->toDateString(),
                'due_date' => $dueDate->toDateString(),
                'total_amount' => $totalAmount,
                'paid_amount' => 0,
                'fee_details' => $feeDetails,
                'status' => 'unpaid',
                'arrears' => 0,
                'fine' => 0
            ]);

            // Simulate Payments
            $paymentChance = rand(1, 100);

            if ($paymentChance <= 70) {
                // Full Payment
                FeePayment::create([
                    'fee_challan_id' => $challan->id,
                    'amount_paid' => $totalAmount,
                    'payment_date' => $monthDate->copy()->addDays(rand(1, 20))->toDateString(),
                    'payment_method' => $faker->randomElement(['Cash', 'Bank Transfer', 'Online']),
                    'transaction_id' => $faker->bothify('TXN-##??##??'),
                    'remarks' => 'Paid in full',
                    'collected_by' => 1 // Admin ID
                ]);

                $challan->update([
                    'status' => 'paid',
                    'paid_amount' => $totalAmount
                ]);

            } elseif ($paymentChance <= 85) {
                // Partial Payment
                $partialAmount = intval($totalAmount * rand(50, 80) / 100);

                FeePayment::create([
                    'fee_challan_id' => $challan->id,
                    'amount_paid' => $partialAmount,
                    'payment_date' => $monthDate->copy()->addDays(rand(1, 25))->toDateString(),
                    'payment_method' => 'Cash',
                    'remarks' => 'Partial payment',
                    'collected_by' => 1
                ]);

                $challan->update([
                    'status' => 'partial',
                    'paid_amount' => $partialAmount
                ]);
            }
            // Else remains unpaid
        }
    }
}