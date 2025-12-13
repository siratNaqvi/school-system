<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\FeeStructure;
use App\Models\SchoolClass;

class FeeStructureSeeder extends Seeder
{
    public function run()
    {
        $classes = SchoolClass::all();

        foreach ($classes as $class) {
            // Logic: Higher classes pay more fee
            $level = intval(str_replace('Class ', '', $class->name));
            $isHighSchool = $level > 8;

            FeeStructure::create([
                'school_class_id' => $class->id,
                'tuition_fee' => $isHighSchool ? 5000 : 3500,
                'registration_fee' => 1000,
                'admission_fee' => 2000,
                'lab_fee' => $isHighSchool ? 500 : 0, // Lab fee only for high school
                'sports_fee' => 200,
                'library_fee' => 100,
                'medical_fee' => 50,
                'exam_fee' => 500,
                'annual_fee' => 1000,
                'description' => 'Standard Academic Year 2025-2026'
            ]);
        }
    }
}