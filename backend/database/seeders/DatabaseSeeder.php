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

        $admin = User::create([
            'name' => 'Super Admin',
            'email' => 'admin@school.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);
        $this->command->info('✅ Admin created: admin@school.com / password');

        $classes = [];
        for ($i = 1; $i <= 10; $i++) {
            $classes[$i] = SchoolClass::create(['name' => "Grade $i"]);
        }
        $this->command->info('✅ Created 10 classes (Grade 1-10)');

        $sections = [];
        $sectionCounter = 0;
        foreach ($classes as $classIndex => $class) {
            FeeStructure::create([
                'school_class_id' => $class->id,
                'tuition_fee' => 3000 + ($classIndex * 500),
                'description' => 'Monthly Tuition for ' . $class->name
            ]);

            foreach (['A', 'B'] as $sectionName) {
                $sections[++$sectionCounter] = Section::create([
                    'name' => $sectionName,
                    'school_class_id' => $class->id,
                    'class_teacher_id' => null
                ]);
            }
        }
        $this->command->info('✅ Created 20 sections (A & B for each grade)');

        $teachers = [];
        for ($i = 1; $i <= 23; $i++) {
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
        $this->command->info('✅ Created 23 teachers');

        $teacherIds = array_keys($teachers);
        shuffle($teacherIds);
        $sectionIds = array_keys($sections);

        foreach ($sectionIds as $idx => $sectionId) {
            $section = $sections[$sectionId];
            $teacherId = $teachers[$teacherIds[$idx]]->id;
            $section->update(['class_teacher_id' => $teacherId]);
        }
        $this->command->info('✅ Assigned 20 teachers to 20 sections (1:1 mapping, no repetition)');

        $studentsPerSection = 5;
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

                $this->createFeeChallansAndPayments($student, $section->schoolClass, $faker);
            }
        }
        $this->command->info("✅ Created 100 students (5 per section across 20 sections)");

        $students = StudentProfile::all();
        $today = Carbon::today();
        
        foreach ($students as $student) {
            for ($d = 0; $d < 15; $d++) {
                $date = $today->copy()->subDays($d);
                
                if ($date->isWeekend()) continue;
                
                StudentAttendance::create([
                    'student_id' => $student->id,
                    'date' => $date->toDateString(),
                    'status' => $faker->randomElement(['present', 'present', 'present', 'absent', 'late', 'leave']),
                    'recorded_by' => $admin->id
                ]);
            }
        }
        $this->command->info('✅ Created attendance records for last 15 days (excluding weekends)');

        $this->command->info('');
        $this->command->info('════════════════════════════════════════════');
        $this->command->info('   ✅ SEEDER COMPLETED SUCCESSFULLY');
        $this->command->info('════════════════════════════════════════════');
        $this->command->info('📊 DATA SUMMARY:');
        $this->command->info('   • 1 Admin User');
        $this->command->info('   • 100 Students');
        $this->command->info('   • 10 Classes (Grade 1-10)');
        $this->command->info('   • 20 Sections (A & B for each grade)');
        $this->command->info('   • 23 Teachers (20 assigned to sections)');
        $this->command->info('   • Fee Structures for all classes');
        $this->command->info('   • Fee Challans & Payments for all students');
        $this->command->info('   • Attendance records (15 days)');
        $this->command->info('');
        $this->command->info('🔐 LOGIN CREDENTIALS:');
        $this->command->info('   Email: admin@school.com');
        $this->command->info('   Password: password');
        $this->command->info('════════════════════════════════════════════');
    }
<<<<<<< HEAD

    private function createFeeChallansAndPayments($student, $schoolClass, $faker)
    {
        $feeStructure = FeeStructure::where('school_class_id', $schoolClass->id)->first();
        if (!$feeStructure) return;

        $months = ['2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12'];

        foreach ($months as $monthStr) {
            $monthDate = Carbon::createFromFormat('Y-m', $monthStr);
            $generatedMonth = $monthDate->format('M-Y');
            $dueDate = $monthDate->copy()->addDays(10);

            if (rand(1, 100) > 70) continue;

            $challan = FeeChallan::create([
                'student_id' => $student->id,
                'amount_payable' => $feeStructure->tuition_fee,
                'due_date' => $dueDate->toDateString(),
                'generated_month' => $generatedMonth,
                'status' => 'paid'
            ]);

            $paymentChance = rand(1, 100);

            if ($paymentChance <= 70) {
                FeePayment::create([
                    'fee_challan_id' => $challan->id,
                    'paid_amount' => $feeStructure->tuition_fee,
                    'paid_date' => $monthDate->copy()->addDays(rand(1, 20))->toDateString(),
                    'payment_method' => $faker->randomElement(['Cash', 'Bank Transfer', 'Card'])
                ]);
                $challan->update(['status' => 'paid']);
            } elseif ($paymentChance <= 85) {
                $partialAmount = intval($feeStructure->tuition_fee * rand(50, 80) / 100);
                FeePayment::create([
                    'fee_challan_id' => $challan->id,
                    'paid_amount' => $partialAmount,
                    'paid_date' => $monthDate->copy()->addDays(rand(1, 25))->toDateString(),
                    'payment_method' => $faker->randomElement(['Cash', 'Bank Transfer'])
                ]);
                $challan->update(['status' => 'partial']);
            } else {
                $challan->update(['status' => 'unpaid']);
            }
        }
    }
=======
>>>>>>> student-module
}
