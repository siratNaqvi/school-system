<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SchoolClass;
use App\Models\Section;

class AcademicController extends Controller
{
    /**
     * Get all Classes with their Sections
     */
    public function index()
    {
        // 'sections' refers to the hasMany relationship in SchoolClass model
        // We use eager loading (with) to get sections efficiently
        $classes = SchoolClass::with('sections')->get();
        return response()->json($classes);
    }

    /**
     * Create a new Class (e.g., "Grade 10")
     */
    public function storeClass(Request $request)
    {
        $request->validate(['name' => 'required|string|unique:school_classes,name']);

        $class = SchoolClass::create(['name' => $request->name]);

        return response()->json([
            'message' => 'Class created successfully',
            'class' => $class->load('sections')
        ]);
    }

    /**
     * Create a new Section (e.g., "Section A" for Grade 10)
     */
    public function storeSection(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'school_class_id' => 'required|exists:school_classes,id'
        ]);

        // Check if section already exists for this specific class to prevent duplicates like "Section A" twice in "Grade 10"
        $exists = Section::where('school_class_id', $request->school_class_id)
                        ->where('name', $request->name)
                        ->exists();

        if ($exists) {
            return response()->json(['message' => 'Section already exists in this class'], 422);
        }

        $section = Section::create([
            'name' => $request->name,
            'school_class_id' => $request->school_class_id
        ]);

        return response()->json([
            'message' => 'Section added successfully',
            'section' => $section
        ]);
    }
}
