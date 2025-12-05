<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\StaffProfile;
use App\Models\User;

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
     * Update a Class
     */
    public function updateClass(Request $request, $id)
    {
        $class = SchoolClass::findOrFail($id);
        $request->validate(['name' => 'required|string|unique:school_classes,name,' . $id]);

        $class->update(['name' => $request->name]);

        return response()->json([
            'message' => 'Class updated successfully',
            'class' => $class->load('sections')
        ]);
    }

    /**
     * Delete a Class
     */
    public function destroyClass($id)
    {
        $class = SchoolClass::findOrFail($id);
        $class->delete();

        return response()->json(['message' => 'Class deleted successfully']);
    }

    /**
     * Get all Sections
     */
    public function getSections()
    {
        $sections = Section::with('schoolClass')->get();
        return response()->json($sections);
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

    /**
     * Update a Section
     */
    public function updateSection(Request $request, $id)
    {
        $section = Section::findOrFail($id);
        $request->validate([
            'name' => 'required|string',
            'school_class_id' => 'required|exists:school_classes,id'
        ]);

        $section->update([
            'name' => $request->name,
            'school_class_id' => $request->school_class_id
        ]);

        return response()->json([
            'message' => 'Section updated successfully',
            'section' => $section
        ]);
    }

    /**
     * Delete a Section
     */
    public function destroySection($id)
    {
        $section = Section::findOrFail($id);
        $section->delete();

        return response()->json(['message' => 'Section deleted successfully']);
    }

    /**
     * Get all Teachers (Staff with role 'staff')
     */
    public function getTeachers()
    {
        $teachers = User::with('staffProfile')
            ->where('role', 'staff')
            ->where('is_active', true)
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->name,
                    'email' => $teacher->email,
                    'role' => $teacher->role
                ];
            });

        return response()->json($teachers);
    }
}

