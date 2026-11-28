<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Http\Controllers\Controller;
use App\Models\TimeSlot;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AvailabilityController extends Controller
{
    // Create a new availability slot
    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
        ]);

        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 404);
        }

        // Prevent overlapping time slots
        $overlap = $doctor->timeSlots()
            ->whereDate('date', $validated['date'])
            ->where('start_time', '<', $validated['end_time'])
            ->where('end_time', '>', $validated['start_time'])
            ->exists();

        if ($overlap) {
            throw ValidationException::withMessages([
                'start_time' => [
                    'This time slot overlaps with an existing slot.',
                ],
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

    // View doctor's own availability slots
    public function index(Request $request)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor) {
            return response()->json([
                'message' => 'Doctor profile not found.',
            ], 404);
        }

        $timeSlots = $doctor->timeSlots()
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();

        return response()->json([
            'message' => 'Availability slots retrieved successfully.',
            'time_slots' => $timeSlots,
        ]);
    }

    // Delete an availability slot
    public function destroy(Request $request, TimeSlot $timeSlot)
    {
        $doctor = $request->user()->doctor;

        if (!$doctor || $timeSlot->doctor_id !== $doctor->id) {
            return response()->json([
                'message' => 'Time slot not found.',
            ], 404);
        }

        if ($timeSlot->status !== 'available') {
            return response()->json([
                'message' => 'Only available time slots can be deleted.',
            ], 422);
        }

        $timeSlot->delete();

        return response()->json([
            'message' => 'Availability slot deleted successfully.',
        ]);
    }
}
