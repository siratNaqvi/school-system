<?php

use Illuminate\Support\Facades\Route;

// --- Authentication Controllers ---
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Auth\ForgotPasswordController;

// --- Admin Controllers ---
use App\Http\Controllers\Admin\AcademicController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FeeController;
use App\Http\Controllers\Admin\StaffController;
use App\Http\Controllers\Admin\StaffAttendanceController;
use App\Http\Controllers\Admin\StudentAttendanceController;
use App\Http\Controllers\Admin\StaffSalaryController;

// --- Student Portal Controllers ---
use App\Http\Controllers\Student\StudentProfileController;
use App\Http\Controllers\Student\StudentFeeController;
use App\Http\Controllers\Student\StudentAttendanceController as StudentPortalAttendanceController; // Aliased to avoid conflict
use App\Http\Controllers\Student\StudentDashboardController;

// --- Staff Portal Controllers ---
use App\Http\Controllers\Staff\StaffController as StaffAuthController;
use App\Http\Controllers\Staff\StaffSectionController;
use App\Http\Controllers\Staff\StaffStudentController;
use App\Http\Controllers\Staff\StaffDashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ==========================================
// 1. PUBLIC AUTH ROUTES
// ==========================================
Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);

    // --- Forgot Password Routes ---
    Route::post('forgot-password', [ForgotPasswordController::class, 'sendResetCode']);
    Route::post('reset-password', [ForgotPasswordController::class, 'resetPassword']);
});

// ==========================================
// 2. PROTECTED AUTH ROUTES (JWT Required)
// ==========================================
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'auth'], function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me', [AuthController::class, 'me']);

    // --- Change Password ---
    Route::post('change-password', [AuthController::class, 'changePassword']);
});

// ==========================================
// 3. ADMIN ROUTES (JWT Protected)
// ==========================================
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

    // --- Student Attendance Module ---
    Route::get('/student-attendance/list', [StudentAttendanceController::class, 'getStudentList']);
    Route::post('/student-attendance/mark', [StudentAttendanceController::class, 'markAttendance']);
    Route::post('/student-attendance/mark-bulk', [StudentAttendanceController::class, 'markBulkAttendance']);
    Route::get('/student-attendance/records', [StudentAttendanceController::class, 'getAttendanceRecords']);
    Route::get('/student-attendance/summary', [StudentAttendanceController::class, 'getAttendanceSummary']);
    Route::get('/student-attendance/history/{studentId}', [StudentAttendanceController::class, 'getStudentAttendanceHistory']);
    Route::delete('/student-attendance/{id}', [StudentAttendanceController::class, 'deleteAttendance']);
    Route::get('/student-attendance/export', [StudentAttendanceController::class, 'exportAttendanceCSV']);

    // --- Staff Salary Module ---
    Route::get('/staff-salary', [StaffSalaryController::class, 'index']);
    Route::get('/staff-salary/records', [StaffSalaryController::class, 'getRecords']); // Moved up
    Route::get('/staff-salary/{id}', [StaffSalaryController::class, 'show']);
    Route::post('/staff-salary/generate', [StaffSalaryController::class, 'generate']);
    // Route::get('/staff-salary/records', [StaffSalaryController::class, 'getRecords']); // Moved from here
    Route::post('/staff-salary/update-status', [StaffSalaryController::class, 'updateStatus']);
    Route::put('/staff-salary/record/{id}', [StaffSalaryController::class, 'updateRecord']);
    Route::put('/staff-salary/{id}', [StaffSalaryController::class, 'update']);
});

// ==========================================
// 4. ADMIN FEE MANAGEMENT
// ==========================================
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'admin/fees'], function () {
    Route::get('structure', [FeeController::class, 'indexStructuralFee']);
    Route::post('structure', [FeeController::class, 'storeFeeStructure']);
    Route::put('structure/{id}', [FeeController::class, 'updateFeeStructure']);
    Route::delete('structure/{id}', [FeeController::class, 'destroyFeeStructure']);
    Route::get('challans', [FeeController::class, 'getChallans']);
    Route::post('challan/generate', [FeeController::class, 'generateChallan']);
    Route::post('challan/update-status', [FeeController::class, 'updateStatus']);
    Route::get('summary', [FeeController::class, 'summaryReport']);
    Route::get('challan/{id}/download', [FeeController::class, 'downloadChallan']);
    Route::get('challan/{id}/payments', [FeeController::class, 'getChallanPayments']);
    Route::post('challan/sync-totals', [FeeController::class, 'syncTotals']);
});

// ==========================================
// 5. STUDENT PORTAL ROUTES
// ==========================================
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'student'], function () {
    // --- Dashboard Home (Stats) ---
    Route::get('/dashboard', [StudentDashboardController::class, 'index']);

    // --- Profile ---
    Route::get('/profile', [StudentProfileController::class, 'viewProfile']);
    Route::put('/profile', [StudentProfileController::class, 'updateProfile']);
    Route::get('/classroom', [StudentProfileController::class, 'getClassroom']);

    // --- Attendance ---
    // Note: Using the aliased controller name to avoid conflict with Admin StudentAttendanceController
    Route::get('/attendance', [StudentPortalAttendanceController::class, 'getAttendance']);

    // --- Fees & Challans ---
    Route::get('/fee/status', [StudentFeeController::class, 'feeStatus']);
    Route::get('/fee/challans', [StudentFeeController::class, 'listChallans']);
    Route::get('/fee/challan/{id}/download', [StudentFeeController::class, 'downloadChallan']);
});

// ==========================================
// 6. STAFF PORTAL ROUTES
// ==========================================
Route::group(['middleware' => 'auth.jwt', 'prefix' => 'staff'], function () {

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