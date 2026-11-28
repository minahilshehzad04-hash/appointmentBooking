<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    // Get all approved doctors
    public function index()
    {
        $doctors = Doctor::with('user')
            ->where('approval_status', 'approved')
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Available doctors retrieved successfully.',
            'doctors' => $doctors,
        ]);
    }

    // Get a specific doctor's available slots
    public function availability(Request $request, Doctor $doctor)
    {
        if ($doctor->approval_status !== 'approved') {
            return response()->json([
                'message' => 'Doctor is not available.',
            ], 404);
        }

        $validated = $request->validate([
            'date' => 'nullable|date|after_or_equal:today',
        ]);

        $slots = $doctor->timeSlots()
            ->where('status', 'available')
            ->whereDate('date', '>=', now()->toDateString())
            ->when(
                $validated['date'] ?? null,
                fn ($query, $date) => $query->whereDate('date', $date)
            )
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();

        return response()->json([
            'message' => 'Available time slots retrieved successfully.',
            'doctor' => $doctor->load('user'),
            'time_slots' => $slots,
        ]);
    }
}
