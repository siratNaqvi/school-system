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
        $classes = SchoolClass::with('sections')->get();
        return response()->json($classes);
    }

    /**
     * Create a new Class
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
        // Optional: Check if class has sections before deleting
        if($class->sections()->exists()){
            return response()->json(['message' => 'Cannot delete class with active sections'], 422);
        }
        $class->delete();

        return response()->json(['message' => 'Class deleted successfully']);
    }

    /**
     * Get all Sections
     */
    public function getSections()
    {
        // Assuming relationship 'classTeacher' exists in Section model pointing to StaffProfile
        $sections = Section::with(['schoolClass', 'classTeacher.user'])->latest()->get();
        return response()->json($sections);
    }

    /**
     * Helper: Resolve User ID to Staff ID and Check Availability
     */
    private function resolveAndValidateTeacher($userId, $ignoreSectionId = null)
    {
        if (!$userId) return null;

        $user = User::findOrFail($userId);
        $staffProfile = StaffProfile::where('user_id', $user->id)->first();

        if (!$staffProfile) {
            abort(422, 'Selected user is not a staff member');
        }

        // CHECK: Is this staff member already assigned to a section?
        $query = Section::where('class_teacher_id', $staffProfile->id);

        // If updating, ignore the current section (allow keeping the same teacher)
        if ($ignoreSectionId) {
            $query->where('id', '!=', $ignoreSectionId);
        }

        if ($query->exists()) {
            abort(422, 'This teacher is already assigned to another section.');
        }

        return $staffProfile->id;
    }

    /**
     * Create a new Section
     */
    public function storeSection(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'school_class_id' => 'required|exists:school_classes,id',
            'class_teacher_id' => 'nullable|exists:users,id' // Input is User ID
        ]);

        // 1. Check Duplicate Name in Class
        $exists = Section::where('school_class_id', $request->school_class_id)
                         ->where('name', $request->name)
                         ->exists();

        if ($exists) {
            return response()->json(['message' => 'Section already exists in this class'], 422);
        }

        // 2. Resolve User ID -> StaffProfile ID and Check Uniqueness
        $staffProfileId = $this->resolveAndValidateTeacher($request->class_teacher_id);

        $section = Section::create([
            'name' => $request->name,
            'school_class_id' => $request->school_class_id,
            'class_teacher_id' => $staffProfileId
        ]);

        return response()->json([
            'message' => 'Section added successfully',
            'section' => $section->load(['schoolClass', 'classTeacher.user'])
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
            'school_class_id' => 'required|exists:school_classes,id',
            'class_teacher_id' => 'nullable|exists:users,id'
        ]);

        // 1. Check Duplicate Name (Excluding self)
        $exists = Section::where('school_class_id', $request->school_class_id)
                         ->where('name', $request->name)
                         ->where('id', '!=', $id)
                         ->exists();

        if ($exists) {
            return response()->json(['message' => 'Section name already taken in this class'], 422);
        }

        // 2. Resolve User ID -> StaffProfile ID and Check Uniqueness (Excluding self)
        $staffProfileId = $this->resolveAndValidateTeacher($request->class_teacher_id, $id);

        $section->update([
            'name' => $request->name,
            'school_class_id' => $request->school_class_id,
            'class_teacher_id' => $staffProfileId
        ]);

        return response()->json([
            'message' => 'Section updated successfully',
            'section' => $section->load(['schoolClass', 'classTeacher.user'])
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
        // Ensure we load the staffProfile so we can match IDs if needed on frontend
        $teachers = User::whereHas('roles', function($query) {
            $query->where('name', 'staff');
        })->with('staffProfile')->get();

        return response()->json($teachers);
    }
}