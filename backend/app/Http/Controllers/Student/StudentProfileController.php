<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Tymon\JWTAuth\Facades\JWTAuth;

class StudentProfileController extends Controller
{
    // Fetch the student's profile
    public function viewProfile()
    {
        $user = JWTAuth::parseToken()->authenticate();
        $student = $user->studentProfile;

        if (!$student) {
            return response()->json(['error' => 'Student profile not found'], 404);
        }

        return response()->json($student); // Return the student object directly
    }

    // Update the student's profile
    public function updateProfile(Request $request)
    {
        $user = JWTAuth::parseToken()->authenticate();
        $student = $user->studentProfile;

        if (!$student) {
            return response()->json(['error' => 'Student profile not found'], 404);
        }

        // Update User table (name, email)
        if ($request->has('email') || $request->has('name')) {
            $user->update($request->only(['name', 'email']));
        }

        // Update StudentProfile table (parent_phone, dob, gender)
        $updateData = [];
        if ($request->has('phone')) {
            $updateData['parent_phone'] = $request->input('phone');
        }
        if ($request->has('dob')) {
            $updateData['dob'] = $request->input('dob');
        }
        if ($request->has('gender')) {
            $updateData['gender'] = $request->input('gender');
        }
        
        if (!empty($updateData)) {
            $student->update($updateData);
        }

        return response()->json([
            'student' => $student,
            'message' => 'Profile updated successfully'
        ]);
    }
    /**
     * Fetch Class Teacher and Classmates
     */
    public function getClassroom()
    {
        $user = JWTAuth::parseToken()->authenticate();
        $student = $user->studentProfile;

        if (!$student) {
            return response()->json(['error' => 'Student profile not found'], 404);
        }

        // 1. Get Section Info with Class Teacher
        // We load the teacher's user data to get their name/email
        $section = $student->section()->with(['classTeacher.user', 'schoolClass'])->first();

        if (!$section) {
             return response()->json(['error' => 'Section not assigned'], 404);
        }

        // 2. Get Classmates (Students in same section, excluding the current user)
        $classmates = \App\Models\StudentProfile::where('section_id', $student->section_id)
            ->where('id', '!=', $student->id) // Exclude myself
            ->with('user')
            ->take(50) // Limit for performance
            ->get()
            ->map(function($peer) {
                return [
                    'id' => $peer->id,
                    'name' => $peer->user->name,
                    'gender' => $peer->gender,
                    'admission_number' => $peer->admission_number
                ];
            });

        return response()->json([
            'class_name' => $section->schoolClass->name . ' - ' . $section->name,
            'teacher' => [
                'name' => $section->classTeacher->user->name ?? 'Not Assigned',
                'email' => $section->classTeacher->user->email ?? 'N/A',
                'phone' => $section->classTeacher->phone ?? 'N/A',
                'designation' => $section->classTeacher->designation ?? 'Teacher',
            ],
            'classmates' => $classmates
        ]);
    }

}
