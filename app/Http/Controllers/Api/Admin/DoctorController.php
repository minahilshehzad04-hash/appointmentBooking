<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    // View all doctors with optional filters
    public function index(Request $request)
    {
        $validated = $request->validate([
            'approval_status' => 'sometimes|in:pending,approved,rejected',
            'search' => 'sometimes|string|max:255',
        ]);

        $query = Doctor::with('user:id,name,email,phone')
            ->latest();

        if (isset($validated['approval_status'])) {
            $query->where(
                'approval_status',
                $validated['approval_status']
            );
        }

        if (!empty($validated['search'])) {
            $search = $validated['search'];

            $query->whereHas('user', function ($userQuery) use ($search) {
                $userQuery->where('name', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%");
            })->orWhere('specialization', 'ilike', "%{$search}%");
        }

        return response()->json([
            'message' => 'Doctors retrieved successfully.',
            'doctors' => $query->paginate(15),
        ]);
    }

    // View individual doctor details
    public function show(Doctor $doctor)
    {
        $doctor->load([
            'user:id,name,email,phone',
            'timeSlots',
        ]);

        return response()->json([
            'message' => 'Doctor details retrieved successfully.',
            'doctor' => $doctor,
        ]);
    }
}
