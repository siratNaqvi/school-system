<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use App\Models\User;

class ForgotPasswordController extends Controller
{
    // 1. Generate Token and Send Email
    public function sendResetCode(Request $request)
    {
        $request->validate(['email' => 'required|email|exists:users,email']);

        // Generate a simple 4-digit code
        $token = rand(1000, 9999);

        // Store in password_reset_tokens table (created by default Laravel migrations)
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $request->email],
            [
                'token' => $token, // Storing raw token for simplicity (or Hash::make($token) for security)
                'created_at' => Carbon::now()
            ]
        );

        // Send Email (Using raw message for simplicity, use Mailable in production)
        // Ensure MAIL_MAILER is set in .env (use 'log' driver to test locally)
        try {
            Mail::raw("Your Password Reset Code is: $token", function ($message) use ($request) {
                $message->to($request->email)
                        ->subject('Reset Password Request');
            });

            return response()->json(['status' => 'success', 'message' => 'Reset code sent to your email.']);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error', 
                'message' => $e->getMessage() // This will show the actual technical error
            ], 500);
        }
    }

    // 2. Verify Token and Reset Password
    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
            'token' => 'required',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        // Check if token exists
        $record = DB::table('password_reset_tokens')
                    ->where('email', $request->email)
                    ->where('token', $request->token)
                    ->first();

        if (!$record) {
            return response()->json(['status' => 'error', 'message' => 'Invalid Code.'], 400);
        }

        // Update Password
        $user = User::where('email', $request->email)->first();
        $user->password = Hash::make($request->password);
        $user->save();

        // Delete the token
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json(['status' => 'success', 'message' => 'Password reset successfully. Login now.']);
    }
}