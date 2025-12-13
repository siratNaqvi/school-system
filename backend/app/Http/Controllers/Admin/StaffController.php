<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class StaffController extends Controller
{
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
}