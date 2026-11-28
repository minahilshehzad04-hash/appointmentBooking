<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;

class PatientController extends Controller
{
    // View all registered patients
    public function index()
    {
        $patients = User::where('role', 'patient')
            ->select('id', 'name', 'email', 'phone', 'created_at')
            ->latest()
            ->paginate(15);

        return response()->json([
            'message' => 'Patients retrieved successfully.',
            'patients' => $patients,
        ]);
    }

    // View individual patient with appointment history
    public function show($id)
    {
        $patient = User::where('role', 'patient')
            ->with([
                'patientAppointments.doctor.user:id,name,email',
                'patientAppointments.timeSlot',
            ])
            ->findOrFail($id);

        return response()->json([
            'message' => 'Patient details retrieved successfully.',
            'patient' => $patient,
        ]);
    }
}
