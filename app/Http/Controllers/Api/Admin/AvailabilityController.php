<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AvailabilityController extends Controller
{
    public function store(Request $request, Doctor $doctor)
    {
        if ($doctor->approval_status !== 'approved') {
            return response()->json([
                'message' => 'Time slots can only be added for approved doctors.',
            ], 422);
        }

        $validated = $request->validate([
            'date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
        ]);

        $overlap = $doctor->timeSlots()
            ->whereDate('date', $validated['date'])
            ->where('start_time', '<', $validated['end_time'])
            ->where('end_time', '>', $validated['start_time'])
            ->exists();

        if ($overlap) {
            throw ValidationException::withMessages([
                'start_time' => ['This time slot overlaps with an existing slot.'],
            ]);
        }

        $timeSlot = $doctor->timeSlots()->create([
            'date' => $validated['date'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'status' => 'available',
        ]);

        return response()->json([
            'message' => 'Availability slot created successfully.',
            'time_slot' => $timeSlot,
        ], 201);
    }
}
