<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\StudentProfile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $query = StudentProfile::with(['user', 'section.schoolClass']);

        if ($request->search) {
            $searchTerm = $request->search;
            $query->where(function($q) use ($searchTerm) {
                $q->where('admission_number', 'like', "%{$searchTerm}%")
                  ->orWhereHas('user', function($u) use ($searchTerm) {
                      $u->where('name', 'like', "%{$searchTerm}%")
                        ->orWhere('email', 'like', "%{$searchTerm}%");
                  });
            });
        }

        if ($request->class_id) {
            $query->whereHas('section', function($q) use ($request) {
                $q->where('school_class_id', $request->class_id);
            });
        }

        if ($request->section_id) {
            $query->where('section_id', $request->section_id);
        }

        if ($request->export) {
            return response()->json($query->latest()->get());
        }

        return response()->json($query->latest()->paginate(10));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'admission_number' => 'required|string|unique:student_profiles,admission_number',
            'section_id' => 'required|exists:sections,id',
            'parent_name' => 'required|string',
            'parent_phone' => 'required|string',
            'dob' => 'required|date',
            'gender' => 'required|in:male,female,other'
        ]);

        DB::beginTransaction();

        try {
            $autoPassword = Str::random(8);

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($autoPassword),
                'role' => 'student',
                'is_active' => true
            ]);

            StudentProfile::create([
                'user_id' => $user->id,
                'section_id' => $request->section_id,
                'admission_number' => $request->admission_number,
                'parent_name' => $request->parent_name,
                'parent_phone' => $request->parent_phone,
                'dob' => $request->dob,
                'gender' => $request->gender
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Student registered successfully!',
                'credentials' => [
                    'email' => $user->email,
                    'password' => $autoPassword
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get Single Student Details WITH FEES
     */
    public function show($id)
    {
        // Added 'feeChallans' to the with() clause
        $student = StudentProfile::with([
            'user', 
            'section.schoolClass', 
            'feeChallans' // Fetch fee history
        ])->findOrFail($id);
        
        return response()->json($student);
    }

    public function update(Request $request, $id)
    {
        $student = StudentProfile::findOrFail($id);
        $user = $student->user;

        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'admission_number' => 'required|string|unique:student_profiles,admission_number,' . $student->id,
            'section_id' => 'required|exists:sections,id',
        ]);

        DB::beginTransaction();

        try {
            $user->update([
                'name' => $request->name,
                'email' => $request->email,
            ]);

            $student->update([
                'section_id' => $request->section_id,
                'admission_number' => $request->admission_number,
                'parent_name' => $request->parent_name,
                'parent_phone' => $request->parent_phone,
                'dob' => $request->dob,
                'gender' => $request->gender
            ]);

            DB::commit();
            return response()->json(['message' => 'Student updated successfully']);

        } catch (\Exception $e) {
            DB::rollback();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        $student = StudentProfile::findOrFail($id);
        $student->user->delete();
        return response()->json(['message' => 'Student deleted successfully']);
    }
}