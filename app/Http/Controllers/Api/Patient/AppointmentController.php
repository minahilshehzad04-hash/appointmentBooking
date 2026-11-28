<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\TimeSlot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class AppointmentController extends Controller
{
    // Book an appointment
    public function store(Request $request)
    {
        $validated = $request->validate([
            'time_slot_id' => 'required|integer|exists:time_slots,id',
            'reason' => 'nullable|string|max:1000',
        ]);

        $appointment = DB::transaction(function () use ($request, $validated) {

            // Lock the selected time slot
            $timeSlot = TimeSlot::whereKey($validated['time_slot_id'])
                ->lockForUpdate()
                ->first();

            if (!$timeSlot || $timeSlot->status !== 'available') {
                throw ValidationException::withMessages([
                    'time_slot_id' => [
                        'This time slot is no longer available.',
                    ],
                ]);
            }

            // Check doctor approval
            $doctor = $timeSlot->doctor;

            if (!$doctor || $doctor->approval_status !== 'approved') {
                throw ValidationException::withMessages([
                    'time_slot_id' => [
                        'This doctor is not available for booking.',
                    ],
                ]);
            }

            // Prevent booking past slots
            $slotDateTime = Carbon::parse(
                $timeSlot->date->format('Y-m-d') . ' ' . $timeSlot->start_time
            );

            if ($slotDateTime->isPast()) {
                throw ValidationException::withMessages([
                    'time_slot_id' => [
                        'You cannot book a past time slot.',
                    ],
                ]);
            }

            // Create appointment
            $appointment = Appointment::create([
                'patient_id' => $request->user()->id,
                'doctor_id' => $doctor->id,
                'time_slot_id' => $timeSlot->id,
                'reason' => $validated['reason'] ?? null,
                'status' => 'pending',
            ]);

            // Mark slot as booked
            $timeSlot->update([
                'status' => 'booked',
            ]);

            $slotDate = $timeSlot->date->format('j F Y');
            $slotTime = substr($timeSlot->start_time, 0, 5);
            $doctor->user->userNotifications()->create([
                'title' => 'New appointment request',
                'message' => $request->user()->name . " requested an appointment for {$slotDate} at {$slotTime}.",
                'type' => 'appointment',
            ]);
            $request->user()->userNotifications()->create([
                'title' => 'Appointment request sent',
                'message' => "Your appointment request for {$slotDate} at {$slotTime} is waiting for the doctor's approval.",
                'type' => 'appointment',
            ]);

            return $appointment;
        });

        return response()->json([
            'message' => 'Appointment booked successfully. Waiting for doctor approval.',
            'appointment' => $appointment->load([
                'doctor.user',
                'timeSlot',
            ]),
        ], 201);
    }


    // View logged-in patient's appointments
    public function index(Request $request)
    {
        $appointments = Appointment::with([
            'doctor.user:id,name,email',
            'timeSlot',
        ])
            ->where('patient_id', $request->user()->id)
            ->latest()
            ->paginate(15);

        return response()->json([
            'message' => 'Your appointments retrieved successfully.',
            'appointments' => $appointments,
        ]);
    }


    // Cancel patient's own pending appointment
    public function cancel(Request $request, Appointment $appointment)
    {
        return DB::transaction(function () use ($request, $appointment) {

            // Lock appointment before checking ownership
            $lockedAppointment = Appointment::whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Verify ownership
            if ((int) $lockedAppointment->patient_id !== (int) $request->user()->id) {
                return response()->json([
                    'message' => 'You are not authorized to cancel this appointment.',
                ], 403);
            }

            // Only pending appointments can be cancelled
            if ($lockedAppointment->status !== 'pending') {
                return response()->json([
                    'message' => 'Only pending appointments can be cancelled.',
                ], 422);
            }

            // Lock associated time slot
            $timeSlot = $lockedAppointment->timeSlot()
                ->lockForUpdate()
                ->firstOrFail();

            // Update appointment
            $lockedAppointment->status = 'cancelled';
            $lockedAppointment->save();

            // Release time slot
            $timeSlot->status = 'available';
            $timeSlot->save();

            $doctorUser = $lockedAppointment->doctor->user;
            $doctorUser?->userNotifications()->create([
                'title' => 'Appointment cancelled',
                'message' => $request->user()->name . ' cancelled an appointment.',
                'type' => 'appointment',
            ]);

            return response()->json([
                'message' => 'Appointment cancelled successfully.',
                'appointment' => $lockedAppointment->load('timeSlot'),
            ]);
        });
    }
}
