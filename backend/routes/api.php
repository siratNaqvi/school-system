<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| The "api" middleware group is automatically assigned to these routes.
|
*/

// --- PUBLIC ROUTES (No token required) ---
Route::post('register', [AuthController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);

// --- PROTECTED ROUTES (Requires a valid JWT) ---
Route::middleware('auth:api')->group(function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('profile', [AuthController::class, 'profile']);
});

// Example of another protected route
// Route::middleware('auth:api')->get('/products', function() { /* ... */ });