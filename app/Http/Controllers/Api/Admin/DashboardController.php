<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Appointment;

class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'message' => 'Admin dashboard data retrieved successfully.',

            'statistics' => [
                'total_patients' => User::where('role', 'patient')->count(),

                'total_doctors' => Doctor::count(),

                'pending_doctors' => Doctor::where(
                    'approval_status',
                    'pending'
                )->count(),

                'approved_doctors' => Doctor::where(
                    'approval_status',
                    'approved'
                )->count(),

                'total_appointments' => Appointment::count(),

                'pending_appointments' => Appointment::where(
                    'status',
                    'pending'
                )->count(),

                'accepted_appointments' => Appointment::where(
                    'status',
                    'accepted'
                )->count(),

                'rejected_appointments' => Appointment::where(
                    'status',
                    'rejected'
                )->count(),

                'cancelled_appointments' => Appointment::where(
                    'status',
                    'cancelled'
                )->count(),
            ],
        ]);
    }
}
