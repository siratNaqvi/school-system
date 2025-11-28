<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Services\JwtService;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $header = $request->header('Authorization');
        
        if (!$header || !str_starts_with($header, 'Bearer ')) {
            return response()->json(['error' => 'Token not provided'], 401);
        }

        $token = substr($header, 7);
        $jwtService = new JwtService();
        $payload = $jwtService->validateToken($token);

        if (!$payload) {
            return response()->json(['error' => 'Invalid Token'], 401);
        }

        $user = User::find($payload->sub);
        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        // Log the user in for this request
        Auth::login($user);

        return $next($request);
    }
}