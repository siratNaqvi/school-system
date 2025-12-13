<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Admin\AcademicController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FeeController;
use App\Http\Controllers\Admin\StaffController;
use App\Http\Controllers\Admin\StaffAttendanceController;
use App\Http\Controllers\Admin\StaffSalaryController;

// Student Controllers
use App\Http\Controllers\Student\StudentProfileController;
use App\Http\Controllers\Student\StudentFeeController;
use App\Http\Controllers\Student\StudentAttendanceController;
use App\Http\Controllers\Student\StudentDashboardController;

// Staff Controllers
use App\Http\Controllers\Staff\StaffController as StaffAuthController;
use App\Http\Controllers\Staff\StaffSectionController;
use App\Http\Controllers\Staff\StaffStudentController;
use App\Http\Controllers\Staff\StaffDashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// 1. Public Auth Routes
Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);
    
    // --- Forgot Password Routes ---
    Route::post('forgot-password', [ForgotPasswordController::class, 'sendResetCode']);
    Route::post('reset-password', [ForgotPasswordController::class, 'resetPassword']);
});

// 2. Protected Auth Routes (JWT required)
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'auth'], function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me', [AuthController::class, 'me']);

    Route::post('change-password', [AuthController::class, 'changePassword']);
});

// 3. Admin Routes (JWT protected)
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

    // --- Student Module (Admin view) ---
    Route::get('/students', [StudentController::class, 'index']);
    Route::post('/students', [StudentController::class, 'store']);
    Route::get('/students/{id}', [StudentController::class, 'show']);
    Route::put('/students/{id}', [StudentController::class, 'update']);
    Route::delete('/students/{id}', [StudentController::class, 'destroy']);

    // --- Staff Module ---
    Route::get('/staff', [StaffController::class, 'index']);
    Route::post('/staff', [StaffController::class, 'store']);
    Route::put('/staff/{id}', [StaffController::class, 'update']);
    Route::delete('/staff/{id}', [StaffController::class, 'destroy']);
    
    // --- Staff Attendance Module ---
    Route::get('/staff-attendance/list', [StaffAttendanceController::class, 'getStaffList']);
    Route::post('/staff-attendance/mark', [StaffAttendanceController::class, 'markAttendance']);
    Route::post('/staff-attendance/mark-bulk', [StaffAttendanceController::class, 'markBulkAttendance']);
    Route::get('/staff-attendance/records', [StaffAttendanceController::class, 'getAttendanceRecords']);
    Route::get('/staff-attendance/summary', [StaffAttendanceController::class, 'getAttendanceSummary']);
    Route::get('/staff-attendance/history/{staffId}', [StaffAttendanceController::class, 'getStaffAttendanceHistory']);
    Route::delete('/staff-attendance/{id}', [StaffAttendanceController::class, 'deleteAttendance']);
    
    // --- Staff Salary Module ---
    Route::get('/staff-salary', [StaffSalaryController::class, 'index']);
    Route::get('/staff-salary/{id}', [StaffSalaryController::class, 'show']);
    Route::put('/staff-salary/{id}', [StaffSalaryController::class, 'update']);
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

// 5. Student Module Routes (Student Access)
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'student'], function () {
    // --- Dashboard Home (Stats) ---
    Route::get('/dashboard', [StudentDashboardController::class, 'index']);

    // --- Profile ---
    Route::get('/profile', [StudentProfileController::class, 'viewProfile']);
    Route::put('/profile', [StudentProfileController::class, 'updateProfile']);
    Route::get('/classroom', [StudentProfileController::class, 'getClassroom']);
    
    // --- Attendance ---
    Route::get('/attendance', [StudentAttendanceController::class, 'getAttendance']);

    // --- Fees & Challans ---
    Route::get('/fee/status', [StudentFeeController::class, 'feeStatus']);
    Route::get('/fee/challans', [StudentFeeController::class, 'listChallans']);
    Route::get('/fee/challan/{id}/download', [StudentFeeController::class, 'downloadChallan']);
});

// 7. Staff Routes (JWT protected)
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'staff'], function() {

    // --- Staff Profile ---
    Route::get('profile', [StaffAuthController::class, 'profile']);
    Route::put('profile', [StaffAuthController::class, 'updateProfile']);
    Route::get('attendance', [StaffAuthController::class, 'attendance']);
    Route::get('salary', [StaffAuthController::class, 'salary']);

    // --- Section Info ---
    Route::get('my-sections', [StaffSectionController::class, 'mySections']);

    // --- Students ---
    Route::get('students', [StaffStudentController::class, 'studentList']);
    Route::post('students/attendance', [StaffStudentController::class, 'markAttendance']);
    Route::get('students/attendance', [StaffStudentController::class, 'sectionAttendance']);

    // --- Staff Dashboard ---
    Route::get('dashboard', [StaffDashboardController::class, 'index']);
});