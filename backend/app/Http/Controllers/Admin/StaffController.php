<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\StaffProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class StaffController extends Controller
{
    public function index()
    {
        try {
            $staff = StaffProfile::with('user')->get();

            $staffList = $staff->filter(function($member) {
                return $member->user !== null;
            })->map(function($member) {
                return [
                    'id' => $member->id,
                    'name' => $member->user->name,
                    'email' => $member->user->email,
                    'designation' => $member->designation,
                    'phone' => $member->phone,
                    'salary' => $member->salary,
                    'joining_date' => $member->joining_date,
                    'role' => $member->user->role,
                ];
            })->values();

            return response()->json($staffList);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to fetch staff', 'error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        // 1. Validate only the fields present in your DB schema
        $validator = Validator::make($request->all(), [
            // User Table
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:admin,teacher,accountant,staff',
            
            // Staff Profile Table
            'designation' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'salary' => 'required|numeric|min:0',
            'joining_date' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
        }

        try {
            $result = DB::transaction(function () use ($request) {
                // Create User
                $user = User::create([
                    'name' => $request->name,
                    'email' => $request->email,
                    'password' => Hash::make($request->password),
                    'role' => $request->role,
                    'is_active' => true,
                ]);

                // Create Staff Profile (Strictly using fillable fields)
                $user->staffProfile()->create([
                    'designation' => $request->designation,
                    'phone' => $request->phone,
                    'salary' => $request->salary,
                    'joining_date' => $request->joining_date,
                ]);

                return $user->load('staffProfile');
            });

            return response()->json([
                'message' => 'Staff member created successfully',
                'credentials' => [
                    'email' => $result->email,
                    'password' => $request->password
                ]
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Server Error',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:users,email,' . $id . ',id',
            'role' => 'sometimes|required|in:admin,teacher,accountant,staff',
            'designation' => 'sometimes|required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'salary' => 'sometimes|required|numeric|min:0',
            'joining_date' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation failed', 'errors' => $validator->errors()], 422);
        }

        try {
            $result = DB::transaction(function () use ($request, $id) {
                $staffProfile = StaffProfile::findOrFail($id);
                $user = $staffProfile->user;

                // Update User fields
                if ($request->has('name')) $user->name = $request->name;
                if ($request->has('email')) $user->email = $request->email;
                if ($request->has('role')) $user->role = $request->role;
                $user->save();

                // Update Staff Profile fields
                if ($request->has('designation')) $staffProfile->designation = $request->designation;
                if ($request->has('phone')) $staffProfile->phone = $request->phone;
                if ($request->has('salary')) $staffProfile->salary = $request->salary;
                if ($request->has('joining_date')) $staffProfile->joining_date = $request->joining_date;
                $staffProfile->save();

                return $staffProfile->load('user');
            });

            return response()->json([
                'message' => 'Staff member updated successfully',
                'data' => $result
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Server Error',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $staffProfile = StaffProfile::findOrFail($id);
            $user = $staffProfile->user;

            DB::transaction(function () use ($staffProfile, $user) {
                $staffProfile->delete();
                $user->delete();
            });

            return response()->json([
                'message' => 'Staff member deleted successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete staff member',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}