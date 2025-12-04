<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Admin\AcademicController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\DashboardController;

// Auth Routes
Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);
});

Route::group(['middleware' => 'auth.jwt', 'prefix' => 'auth'], function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('me', [AuthController::class, 'me']);
});

// Admin Routes
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'admin'], function () {
    
    // Academics
    Route::get('/classes', [AcademicController::class, 'index']);
    Route::post('/classes', [AcademicController::class, 'storeClass']);
    Route::put('/classes/{id}', [AcademicController::class, 'updateClass']);
    Route::delete('/classes/{id}', [AcademicController::class, 'destroyClass']);
    
    Route::get('/sections', [AcademicController::class, 'getSections']);
    Route::post('/sections', [AcademicController::class, 'storeSection']);
    Route::put('/sections/{id}', [AcademicController::class, 'updateSection']);
    Route::delete('/sections/{id}', [AcademicController::class, 'destroySection']);
    Route::get('/teachers', [AcademicController::class, 'getTeachers']);

    // Student Routes (CRUD)
    Route::get('/students', [StudentController::class, 'index']); // List
    Route::post('/students', [StudentController::class, 'store']); // Create
    Route::get('/students/{id}', [StudentController::class, 'show']); // View Single
    Route::put('/students/{id}', [StudentController::class, 'update']); // Edit
    Route::delete('/students/{id}', [StudentController::class, 'destroy']); // Delete
});


// ------------------------------
// 3) Dashboard Route
// ------------------------------
// Returns dashboard data (KPIs, attendance, revenue, unpaid students)
Route::get('/dashboard', [DashboardController::class, 'index']);