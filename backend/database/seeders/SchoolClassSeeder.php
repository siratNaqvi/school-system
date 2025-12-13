<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SchoolClass;
use App\Models\Section;

class SchoolClassSeeder extends Seeder
{
    public function run()
    {
        $classes = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];

        foreach ($classes as $className) {
            $class = SchoolClass::create(['name' => $className]);
            
            // Create default sections for each class
            Section::create(['name' => 'Section A', 'school_class_id' => $class->id]);
            Section::create(['name' => 'Section B', 'school_class_id' => $class->id]);
        }
    }
}