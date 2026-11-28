<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DoctorApprovalController extends Controller
{
    // Get all doctors
    public function index()
    {
        $doctors = Doctor::with('user')
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Doctors retrieved successfully',
            'doctors' => $doctors,
        ]);
    }

    // Get only pending doctors
    public function pending()
    {
        $doctors = Doctor::with('user')
            ->where('approval_status', 'pending')
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Pending doctors retrieved successfully',
            'doctors' => $doctors,
        ]);
    }

    // Approve or reject a doctor
    public function updateStatus(Request $request, Doctor $doctor)
    {
        $validated = $request->validate([
            'approval_status' => [
                'required',
                Rule::in(['approved', 'rejected']),
            ],
        ]);

        if (
            $validated['approval_status'] === 'approved'
            && (!$doctor->qualification || !$doctor->specialization || !$doctor->license_number)
        ) {
            return response()->json([
                'message' => 'The doctor must complete their professional profile before approval.',
            ], 422);
        }

        $doctor->update([
            'approval_status' => $validated['approval_status'],
        ]);

        return response()->json([
            'message' => 'Doctor status updated successfully',
            'doctor' => $doctor->load('user'),
        ]);
    }
}
