<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use App\Models\Section;

class StaffSectionController extends Controller
{
    /**
     * Get sections assigned to the logged-in teacher
     */
    public function mySections()
    {
        $user = Auth::user();
        $staffProfile = $user->staffProfile;

        if (!$staffProfile) {
            return response()->json(['message' => 'No staff profile found'], 404);
        }

        // Get all sections where this staff is the class teacher
        $sections = Section::with('schoolClass')
            ->where('class_teacher_id', $staffProfile->id)
            ->get();

        if ($sections->isEmpty()) {
            return response()->json(['message' => 'No sections assigned'], 404);
        }

        // Format sections for safe output
        $result = $sections->map(function ($section) {
            return [
                'id' => $section->id,
                'name' => $section->name,
                'school_class' => optional($section->schoolClass)->name ?? 'Not assigned',
            ];
        });

        return response()->json($result);
    }
}
