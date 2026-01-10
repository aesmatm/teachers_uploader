<?php

use App\Http\Controllers\UnifiedAuthController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\GradeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SubjectController;
use Illuminate\Support\Facades\Route;

// ============================================
// PUBLIC ROUTES - Unified Login
// ============================================
Route::post('/auth/login', [UnifiedAuthController::class, 'login']);

// Keep old route for backward compatibility
Route::post('/auth/teacher/login', [AuthController::class, 'login']);

// ============================================
// PROTECTED ROUTES - Teacher
// ============================================
Route::middleware('auth:sanctum')->group(function () {
    // Data routes
    Route::get('/grades', [GradeController::class, 'index']);
    Route::get('/grades/{grade}/subjects', [GradeController::class, 'subjects']);
    Route::get('/subjects/{subject}/teachers', [SubjectController::class, 'teachers']);

    // File routes
    Route::post('/files/upload', [FileController::class, 'upload']);
    Route::get('/teachers/{teacher}/files', [FileController::class, 'index']);
    Route::get('/teachers/{teacher}/files/stats', [FileController::class, 'stats']);
    Route::delete('/files/{file}', [FileController::class, 'destroy']);

    // Profile routes
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar']);
    Route::post('/profile/password', [ProfileController::class, 'updatePassword']);
});

// File view/download routes (token can be in query string or header)
Route::get('/files/{file}/view', [FileController::class, 'view']);
Route::get('/files/{file}/download', [FileController::class, 'download']);

// ============================================
// VIEWER ROUTES (READ-ONLY, LAN ONLY)
// ============================================
use App\Http\Controllers\ViewerController;
use App\Http\Controllers\ViewerTokenController;

// Token issuance (public, but LAN-only)
Route::prefix('viewer')->middleware(['viewer.lan_only'])->group(function () {
    Route::post('/tokens/issue', [ViewerTokenController::class, 'issue']);
});

// Protected viewer routes (require token)
Route::prefix('viewer')->middleware(['viewer.lan_only', 'viewer.token'])->group(function () {
    Route::get('/classroom/info', [ViewerController::class, 'classroomInfo']);
    Route::get('/grades', [ViewerController::class, 'grades']);
    Route::get('/grades/{gradeId}/subjects', [ViewerController::class, 'gradeSubjects']);
    Route::get('/subjects', [ViewerController::class, 'subjects']);
    Route::get('/subjects/{subjectId}/teachers', [ViewerController::class, 'subjectTeachers']);
    Route::get('/subjects/{subjectId}/teachers/{teacherId}/grades', [ViewerController::class, 'subjectTeacherGrades']);
    Route::get('/files', [ViewerController::class, 'files']);
    Route::get('/files/{file}/stream', [ViewerController::class, 'streamFile']);
    Route::post('/teaching-mode/event', [ViewerController::class, 'logTeachingModeEvent']);
});

// ============================================
// ADMIN ROUTES
// ============================================

use App\Http\Controllers\Admin\AdminAuthController;
use App\Http\Controllers\Admin\AdminStatsController;
use App\Http\Controllers\Admin\AuditController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\MappingController;
use App\Http\Controllers\Admin\AdminFileController;
use App\Http\Controllers\Admin\LookupController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\ClassroomController;
use App\Http\Controllers\Admin\ViewerTokenController as AdminViewerTokenController;

// Admin file download route (token can be in query string or header)
Route::get('/admin/files/{file}/download', [AdminFileController::class, 'download']);

// Admin Auth (Public)
Route::prefix('admin')->group(function () {
    Route::post('/auth/login', [AdminAuthController::class, 'login']);

    // Protected Admin Routes
    // Note: We use only 'admin.auth' middleware, not 'auth:sanctum'
    // because 'auth:sanctum' uses 'teachers' provider which doesn't work with AdminUser
    Route::middleware(['admin.auth'])->group(function () {
        Route::post('/auth/logout', [AdminAuthController::class, 'logout']);
        Route::get('/auth/me', [AdminAuthController::class, 'me']);

        // Stats
        Route::get('/stats', [AdminStatsController::class, 'index'])
            ->middleware('admin.permission:admin.dashboard.view');

        // Audit
        Route::get('/audit', [AuditController::class, 'index'])
            ->middleware('admin.permission:admin.audit.read');

        // Admin Users
        Route::get('/users', [AdminUserController::class, 'index'])
            ->middleware('admin.permission:admin.users.read');
        Route::post('/users', [AdminUserController::class, 'store'])
            ->middleware('admin.permission:admin.users.write');
        Route::get('/users/{user}', [AdminUserController::class, 'show'])
            ->middleware('admin.permission:admin.users.read');
        Route::put('/users/{user}', [AdminUserController::class, 'update'])
            ->middleware('admin.permission:admin.users.write');
        Route::post('/users/{user}/disable', [AdminUserController::class, 'disable'])
            ->middleware('admin.permission:admin.users.disable');
        Route::post('/users/{user}/reset-password', [AdminUserController::class, 'resetPassword'])
            ->middleware('admin.permission:admin.users.reset_password');
        Route::put('/users/{user}/roles', [AdminUserController::class, 'updateRoles'])
            ->middleware('admin.permission:admin.users.assign_roles');

        // Roles
        Route::get('/roles', [RoleController::class, 'index'])
            ->middleware('admin.permission:admin.roles.read');
        Route::post('/roles', [RoleController::class, 'store'])
            ->middleware('admin.permission:admin.roles.write');
        Route::get('/roles/{role}', [RoleController::class, 'show'])
            ->middleware('admin.permission:admin.roles.read');
        Route::put('/roles/{role}', [RoleController::class, 'update'])
            ->middleware('admin.permission:admin.roles.write');
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])
            ->middleware('admin.permission:admin.roles.delete');
        Route::get('/roles/{role}/permissions', [RoleController::class, 'getPermissions'])
            ->middleware('admin.permission:admin.roles.read');
        Route::put('/roles/{role}/permissions', [RoleController::class, 'updatePermissions'])
            ->middleware('admin.permission:admin.roles.write');

        // Permissions
        Route::get('/permissions', [PermissionController::class, 'index'])
            ->middleware('admin.permission:admin.permissions.read');
        Route::post('/permissions', [PermissionController::class, 'store'])
            ->middleware('admin.permission:admin.permissions.write');
        Route::get('/permissions/{permission}', [PermissionController::class, 'show'])
            ->middleware('admin.permission:admin.permissions.read');
        Route::put('/permissions/{permission}', [PermissionController::class, 'update'])
            ->middleware('admin.permission:admin.permissions.write');
        Route::delete('/permissions/{permission}', [PermissionController::class, 'destroy'])
            ->middleware('admin.permission:admin.permissions.delete');

        // Teachers Management
        Route::get('/teachers', [TeacherController::class, 'index'])
            ->middleware('admin.permission:admin.teachers.read');
        Route::post('/teachers', [TeacherController::class, 'store'])
            ->middleware('admin.permission:admin.teachers.write');
        Route::get('/teachers/{teacher}', [TeacherController::class, 'show'])
            ->middleware('admin.permission:admin.teachers.read');
        Route::put('/teachers/{teacher}', [TeacherController::class, 'update'])
            ->middleware('admin.permission:admin.teachers.write');
        Route::delete('/teachers/{teacher}', [TeacherController::class, 'destroy'])
            ->middleware('admin.permission:admin.teachers.delete');

        // Lookups
        Route::get('/lookups/teachers', [LookupController::class, 'teachers'])
            ->middleware('admin.permission:admin.mappings.read');
        Route::get('/grades', [LookupController::class, 'grades'])
            ->middleware('admin.permission:admin.mappings.read');
        Route::get('/subjects', [LookupController::class, 'subjects'])
            ->middleware('admin.permission:admin.mappings.read');

        // Mappings
        Route::get('/mappings/teacher-subject-grade', [MappingController::class, 'index'])
            ->middleware('admin.permission:admin.mappings.read');
        Route::post('/mappings/teacher-subject-grade', [MappingController::class, 'store'])
            ->middleware('admin.permission:admin.mappings.write');
        Route::delete('/mappings/teacher-subject-grade/{mapping}', [MappingController::class, 'destroy'])
            ->middleware('admin.permission:admin.mappings.delete');

        // Files
        Route::get('/files', [AdminFileController::class, 'index'])
            ->middleware('admin.permission:files.read.any');
        Route::delete('/files/{file}', [AdminFileController::class, 'destroy'])
            ->middleware('admin.permission:files.delete.any');

        // Classrooms
        Route::get('/classrooms', [ClassroomController::class, 'index'])
            ->middleware('admin.permission:admin.classrooms.read');
        Route::post('/classrooms', [ClassroomController::class, 'store'])
            ->middleware('admin.permission:admin.classrooms.write');
        Route::get('/classrooms/{classroom}', [ClassroomController::class, 'show'])
            ->middleware('admin.permission:admin.classrooms.read');
        Route::put('/classrooms/{classroom}', [ClassroomController::class, 'update'])
            ->middleware('admin.permission:admin.classrooms.write');
        Route::delete('/classrooms/{classroom}', [ClassroomController::class, 'destroy'])
            ->middleware('admin.permission:admin.classrooms.delete');
        
        // Classroom Tokens
        Route::post('/classrooms/{classroom}/tokens', [ClassroomController::class, 'generateToken'])
            ->middleware('admin.permission:admin.classrooms.write');
        Route::delete('/classrooms/{classroom}/tokens/{token}', [ClassroomController::class, 'revokeToken'])
            ->middleware('admin.permission:admin.classrooms.write');
        
        // Classroom Settings
        Route::get('/classrooms/{classroom}/settings', [ClassroomController::class, 'getSettings'])
            ->middleware('admin.permission:admin.classrooms.read');
        Route::put('/classrooms/{classroom}/settings', [ClassroomController::class, 'updateSettings'])
            ->middleware('admin.permission:admin.classrooms.write');
        
        // Classroom Audit Logs
        Route::get('/classrooms/{classroom}/audit-logs', [ClassroomController::class, 'getAuditLogs'])
            ->middleware('admin.permission:admin.classrooms.read');
        
        // Viewer Tokens Management
        Route::get('/viewer-tokens', [AdminViewerTokenController::class, 'index'])
            ->middleware('admin.permission:admin.classrooms.read');
        Route::patch('/viewer-tokens/{id}/deactivate', [AdminViewerTokenController::class, 'deactivate'])
            ->middleware('admin.permission:admin.classrooms.write');
    });
});
