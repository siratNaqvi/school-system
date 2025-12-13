<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Auth\ForgotPasswordController; // Added Import
use App\Http\Controllers\Admin\AcademicController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\DashboardController; 
use App\Http\Controllers\Admin\FeeController;
use App\Http\Controllers\Admin\StaffController; 

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// 1. Authentication Routes (Public)
Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);
    
    // --- Forgot Password Routes ---
    Route::post('forgot-password', [ForgotPasswordController::class, 'sendResetCode']);
    Route::post('reset-password', [ForgotPasswordController::class, 'resetPassword']);
});

// 2. Protected Authentication Routes (Require Token)
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'auth'], function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('me', [AuthController::class, 'me']);

    Route::post('change-password', [AuthController::class, 'changePassword']);
});

// 3. Admin Dashboard Routes (Require Token)
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'admin'], function () {
    
    // --- Dashboard ---
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/activities', [DashboardController::class, 'getAllActivities']);

    // --- Academic Module (Classes) ---
    Route::get('/classes', [AcademicController::class, 'index']);          
    Route::post('/classes', [AcademicController::class, 'storeClass']);    
    Route::put('/classes/{id}', [AcademicController::class, 'updateClass']); 
    Route::delete('/classes/{id}', [AcademicController::class, 'destroyClass']); 

    // --- Academic Module (Sections) ---
    Route::get('/sections', [AcademicController::class, 'getSections']);   
    Route::post('/sections', [AcademicController::class, 'storeSection']); 
    Route::put('/sections/{id}', [AcademicController::class, 'updateSection']); 
    Route::delete('/sections/{id}', [AcademicController::class, 'destroySection']); 
    
    // --- Helpers ---
    Route::get('/teachers', [AcademicController::class, 'getTeachers']);   

    // --- Student Module ---
    Route::get('/students', [StudentController::class, 'index']);          // List
    Route::post('/students', [StudentController::class, 'store']);         // Create
    Route::get('/students/{id}', [StudentController::class, 'show']);      // View Single
    Route::put('/students/{id}', [StudentController::class, 'update']);    // Edit
    Route::delete('/students/{id}', [StudentController::class, 'destroy']); // Delete

    // --- Staff Module ---
    Route::post('/staff', [StaffController::class, 'store']);              // Create Staff
});

// 4. Admin Fee Management Routes (Require Token)
Route::prefix('admin/fees')->group(function () {
    Route::get('structure', [FeeController::class, 'indexStructuralFee']);
    Route::post('structure', [FeeController::class, 'storeFeeStructure']);
    Route::get('structure/export', [FeeController::class, 'exportStructuralFeeCSV']);
    Route::post('challan/generate', [FeeController::class, 'generateChallan']);
    Route::get('summary', [FeeController::class, 'summaryReport']);
    Route::get('challan/{id}/download', [FeeController::class, 'downloadChallan']);
});