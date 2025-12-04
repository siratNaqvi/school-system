<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\StaffProfile;

class AcademicController extends Controller
{
    // --- CLASSES CRUD ---

    /**
     * List all classes with section counts
     */
    public function index()
    {
        // count('sections') gives us a 'sections_count' attribute automatically
        $classes = SchoolClass::with('sections')->withCount('sections')->get();
        return response()->json($classes);
    }

    /**
     * Create Class
     */
    public function storeClass(Request $request)
    {
        $request->validate(['name' => 'required|string|unique:school_classes,name']);
        $class = SchoolClass::create(['name' => $request->name]);
        return response()->json(['message' => 'Class created successfully', 'class' => $class->load('sections')]);
    }

    /**
     * Update Class
     */
    public function updateClass(Request $request, $id)
    {
        $request->validate(['name' => 'required|string|unique:school_classes,name,' . $id]);
        $class = SchoolClass::findOrFail($id);
        $class->update(['name' => $request->name]);
        return response()->json(['message' => 'Class updated successfully', 'class' => $class->load('sections')]);
    }

    /**
     * Delete Class
     */
    public function destroyClass($id)
    {
        $class = SchoolClass::findOrFail($id);
        
        // Optional: Check if it has sections/students before deleting
        if ($class->sections()->exists()) {
            return response()->json(['message' => 'Cannot delete class. It has active sections.'], 422);
        }

        $class->delete();
        return response()->json(['message' => 'Class deleted successfully']);
    }

    // --- SECTIONS CRUD (Kept from previous steps) ---

    public function getSections()
    {
        $sections = Section::with(['schoolClass', 'classTeacher.user'])->latest()->get();
        return response()->json($sections);
    }

    public function getTeachers()
    {
        $teachers = StaffProfile::with('user')->get();
        return response()->json($teachers);
    }

    public function storeSection(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'school_class_id' => 'required|exists:school_classes,id',
            'class_teacher_id' => 'nullable|exists:staff_profiles,id'
        ]);

        $exists = Section::where('school_class_id', $request->school_class_id)
                        ->where('name', $request->name)->exists();

        if ($exists) {
            return response()->json(['message' => 'Section already exists in this class'], 422);
        }

        $section = Section::create($request->all());

        return response()->json([
            'message' => 'Section created successfully',
            'section' => $section->load(['schoolClass', 'classTeacher.user'])
        ]);
    }

    public function updateSection(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string',
            'school_class_id' => 'required|exists:school_classes,id',
            'class_teacher_id' => 'nullable|exists:staff_profiles,id'
        ]);

        $section = Section::findOrFail($id);
        $section->update($request->all());

        return response()->json([
            'message' => 'Section updated',
            'section' => $section->load(['schoolClass', 'classTeacher.user'])
        ]);
    }

    public function destroySection($id)
    {
        $section = Section::findOrFail($id);
        $section->delete();
        return response()->json(['message' => 'Section deleted']);
    }
}