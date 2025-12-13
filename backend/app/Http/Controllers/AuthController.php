<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use App\Models\User;
use App\Services\JwtService;

class AuthController extends Controller
{
    /**
     * Create a new AuthController instance.
     */
    public function __construct()
    {
        $this->middleware('auth.jwt', ['except' => ['login']]);
    }

    /**
     * Get a JWT via given credentials.
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => $validator->errors()->first()
            ], 422);
        }

        $user = User::where('email', $validator->validated()['email'])->first();
        
        if (!$user || !Hash::check($validator->validated()['password'], $user->password)) {
            return response()->json(['error' => 'Invalid email or password'], 401);
        }

        $jwtService = new JwtService();
        $token = $jwtService->generateToken($user);

        return $this->createNewToken($token, $user);
    }

    /**
     * Change Password Method
     */
    public function changePassword(Request $request)
    {
        // 1. Validate Input
        $validator = Validator::make($request->all(), [
            'current_password' => 'required',
            'new_password' => 'required|string|min:6|confirmed|different:current_password',
        ], [
            // Custom user-friendly messages
            'new_password.confirmed' => 'The new password confirmation does not match.',
            'new_password.different' => 'The new password must be different from your current password.',
            'new_password.min' => 'The new password must be at least 6 characters long.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                // Return the first specific error so the frontend displays it immediately
                'message' => $validator->errors()->first(), 
                'errors' => $validator->errors()
            ], 422);
        }

        // 2. Get Current User
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'User not found or session expired.'
            ], 404);
        }

        // 3. Verify Current Password
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'status' => 'error',
                'message' => 'The current password provided is incorrect.'
            ], 400);
        }

        // 4. Update Password
        $user->password = Hash::make($request->new_password);
        $user->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Password changed successfully!'
        ], 200);
    }

    /**
     * Log the user out (Invalidate the token).
     */
    public function logout()
    {
        return response()->json(['message' => 'Successfully logged out']);
    }

    /**
     * Refresh a token.
     */
    public function refresh(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'User not authenticated'], 401);
        }

        $jwtService = new JwtService();
        $token = $jwtService->generateToken($user);

        return $this->createNewToken($token, $user);
    }

    /**
     * Get the authenticated User.
     */
    public function me(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'User not authenticated'], 401);
        }

        return response()->json($user);
    }

    /**
     * Get the token array structure.
     */
    protected function createNewToken($token, $user)
    {
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => 24 * 60 * 60,
            'user' => $user
        ]);
    }
}