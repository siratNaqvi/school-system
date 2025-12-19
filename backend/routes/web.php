<?php

use Illuminate\Support\Facades\Route;
Route::get('/admin/dashboard-page', [DashboardController::class, 'showDashboardPage']);

// routes/api.php or routes/web.php (inside your admin group)

use App\Http\Controllers\Admin\DashboardController;

Route::post('/admin/password-request/approve', [DashboardController::class, 'approvePasswordRequest'])->name('admin.password.approve');
Route::post('/admin/password-request/deny', [DashboardController::class, 'denyPasswordRequest'])->name('admin.password.deny');




Route::post('/admin/password-request/approve', [DashboardController::class, 'approvePasswordRequest']);
Route::post('/admin/password-request/deny', [DashboardController::class, 'denyPasswordRequest']);
// Ensure your dashboard index route is also defined
Route::get('/admin/dashboard', [DashboardController::class, 'index'])->name('admin.dashboard');
Route::get('/', function () {
    return view('welcome');
});
