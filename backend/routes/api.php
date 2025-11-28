<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Admin\AcademicController;

Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);
});

Route::group(['middleware' => 'auth.jwt', 'prefix' => 'auth'], function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('me', [AuthController::class, 'me']);
});

Route::group(['middleware' => 'auth.jwt', 'prefix' => 'admin'], function () {
    Route::get('/classes', [AcademicController::class, 'index']);
    Route::post('/classes', [AcademicController::class, 'storeClass']);
    Route::post('/sections', [AcademicController::class, 'storeSection']);
});