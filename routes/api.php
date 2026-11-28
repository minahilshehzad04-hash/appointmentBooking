<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Admin\DoctorApprovalController;
use App\Http\Controllers\Api\Doctor\AvailabilityController;
use App\Http\Controllers\Api\Patient\DoctorController;
use App\Http\Controllers\Api\Patient\AppointmentController;
use App\Http\Controllers\Api\Doctor\AppointmentController as DoctorAppointmentController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\Doctor\ProfileController;
use App\Http\Controllers\Api\Patient\ProfileController as PatientProfileController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\AppointmentController as AdminAppointmentController;
use App\Http\Controllers\Api\Admin\PatientController as AdminPatientController;
use App\Http\Controllers\Api\Admin\DoctorController as AdminDoctorController;
use App\Http\Controllers\Api\Admin\AccountController as AdminAccountController;
use App\Http\Controllers\Api\Admin\AvailabilityController as AdminAvailabilityController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Common authenticated routes
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Notification routes (Admin, Doctor, Patient)
    Route::get('/notifications', [
        NotificationController::class,
        'index'
    ]);

    Route::get('/notifications/unread', [
        NotificationController::class,
        'unread'
    ]);

    Route::patch('/notifications/{id}/read', [
        NotificationController::class,
        'markAsRead'
    ]);

    Route::patch('/notifications/read-all', [
        NotificationController::class,
        'markAllAsRead'
    ]);

    // Admin-only routes
    Route::middleware('role:admin')
    ->prefix('admin')
    ->group(function () {

        // Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // Doctor management
        Route::post('/doctors', [AdminAccountController::class, 'storeDoctor']);
        Route::post('/doctors/{doctor}/availability', [AdminAvailabilityController::class, 'store']);
        Route::get('/doctors', [AdminDoctorController::class, 'index']);
        Route::get('/doctors/pending', [DoctorApprovalController::class, 'pending']);
        Route::get('/doctors/{doctor}', [AdminDoctorController::class, 'show']);
        Route::patch('/doctors/{doctor}/status', [DoctorApprovalController::class, 'updateStatus']);

        // Appointment management
        Route::get('/appointments', [AdminAppointmentController::class, 'index']);
        Route::get('/appointments/{appointment}', [AdminAppointmentController::class, 'show']);
        Route::patch('/appointments/{appointment}/status', [AdminAppointmentController::class, 'updateStatus']);

        // Patient management
        Route::post('/patients', [AdminAccountController::class, 'storePatient']);
        Route::get('/patients', [AdminPatientController::class, 'index']);
        Route::get('/patients/{id}', [AdminPatientController::class, 'show']);
    });

    // Patient-only routes
    Route::middleware('role:patient')
        ->prefix('patient')
        ->group(function () {

            Route::get('/doctors', [
                DoctorController::class,
                'index'
            ]);

            Route::get('/doctors/{doctor}/availability', [
                DoctorController::class,
                'availability'
            ]);

            Route::post('/appointments', [
                AppointmentController::class,
                'store'
            ]);

            Route::get('/appointments', [
                AppointmentController::class,
                'index'
            ]);

            Route::patch('/appointments/{appointment}/cancel', [
                AppointmentController::class,
                'cancel'
            ]);
            Route::get('/profile', [PatientProfileController::class, 'show']);
            Route::put('/profile', [PatientProfileController::class, 'update']);
        });

    // Doctor profile can be completed while awaiting admin approval.
    Route::middleware('role:doctor')
        ->prefix('doctor')
        ->group(function () {
            Route::get('/profile', [ProfileController::class, 'show']);
            Route::put('/profile', [ProfileController::class, 'update']);
        });

    // Approved doctor routes
    Route::middleware('doctor.approved')
        ->prefix('doctor')
        ->group(function () {
            // Availability
            Route::get('/availability', [
                AvailabilityController::class,
                'index'
            ]);

            Route::post('/availability', [
                AvailabilityController::class,
                'store'
            ]);

            Route::delete('/availability/{timeSlot}', [
                AvailabilityController::class,
                'destroy'
            ]);

            // Appointment management
            Route::get('/appointments', [
                DoctorAppointmentController::class,
                'index'
            ]);

            Route::get('/appointments/{appointment}', [
                DoctorAppointmentController::class,
                'show'
            ]);

            Route::patch('/appointments/{appointment}/status', [
                DoctorAppointmentController::class,
                'updateStatus'
            ]);

        });
});
