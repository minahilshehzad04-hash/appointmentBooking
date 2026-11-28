<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    // View appointments belonging to the logged-in doctor
    public function index(Request $request)
    {
        $doctor = $request->user()->doctor;

        $appointments = Appointment::with([
            'patient:id,name,email,phone',
            'timeSlot',
        ])
            ->where('doctor_id', $doctor->id)
            ->latest()
            ->paginate(15);

        return response()->json([
            'message' => 'Doctor appointments retrieved successfully.',
            'appointments' => $appointments,
        ]);
    }


    // View a single appointment
    public function show(Request $request, Appointment $appointment)
    {
        $doctor = $request->user()->doctor;

        // Verify appointment ownership
        if ((int) $appointment->doctor_id !== (int) $doctor->id) {
            return response()->json([
                'message' => 'You are not authorized to view this appointment.',
            ], 403);
        }

        $appointment->load([
            'patient:id,name,email,phone',
            'timeSlot',
        ]);

        return response()->json([
            'message' => 'Appointment details retrieved successfully.',
            'appointment' => $appointment,
        ]);
    }


    // Accept or reject an appointment
    public function updateStatus(
        Request $request,
        Appointment $appointment
    ) {
        $validated = $request->validate([
            'status' => 'required|in:accepted,rejected',
        ]);

        $doctor = $request->user()->doctor;

        return DB::transaction(function () use (
            $appointment,
            $validated,
            $doctor
        ) {

            // Lock appointment before checking ownership
            $lockedAppointment = Appointment::whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Verify doctor ownership
            if ((int) $lockedAppointment->doctor_id !== (int) $doctor->id) {
                return response()->json([
                    'message' => 'You are not authorized to manage this appointment.',
                ], 403);
            }

            // Only pending appointments can be processed
            if ($lockedAppointment->status !== 'pending') {
                return response()->json([
                    'message' => 'This appointment has already been processed.',
                ], 422);
            }

            // Lock associated time slot
            $timeSlot = $lockedAppointment->timeSlot()
                ->lockForUpdate()
                ->firstOrFail();

            if ($validated['status'] === 'accepted') {

                $lockedAppointment->status = 'accepted';

            } else {

                $lockedAppointment->status = 'rejected';

                // Release time slot after rejection
                $timeSlot->status = 'available';
                $timeSlot->save();
            }

            $lockedAppointment->save();

            $lockedAppointment->load([
                'patient:id,name,email,phone',
                'timeSlot',
            ]);

            $slotDate = $timeSlot->date->format('j F Y');
            $slotTime = substr($timeSlot->start_time, 0, 5);
            $lockedAppointment->patient->userNotifications()->create([
                'title' => 'Appointment ' . $validated['status'],
                'message' => "Your appointment for {$slotDate} at {$slotTime} was {$validated['status']} by the doctor.",
                'type' => 'appointment',
            ]);

            return response()->json([
                'message' => 'Appointment ' . $validated['status'] . ' successfully.',
                'appointment' => $lockedAppointment,
            ]);
        });
    }
}
