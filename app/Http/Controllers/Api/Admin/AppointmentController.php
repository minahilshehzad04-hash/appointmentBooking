<?php
namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    // View all appointments with optional status filter
    public function index(Request $request)
    {
        $validated = $request->validate([
            'status' => 'sometimes|in:pending,accepted,rejected,cancelled',
        ]);

        $query = Appointment::with([
            'patient:id,name,email,phone',
            'doctor.user:id,name,email,phone',
            'timeSlot',
        ])->latest();

        if (isset($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        return response()->json([
            'message' => 'Appointments retrieved successfully.',
            'appointments' => $query->paginate(15),
        ]);
    }

    // View one appointment
    public function show(Appointment $appointment)
    {
        $appointment->load([
            'patient:id,name,email,phone',
            'doctor.user:id,name,email,phone',
            'timeSlot',
        ]);

        return response()->json([
            'message' => 'Appointment details retrieved successfully.',
            'appointment' => $appointment,
        ]);
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'status' => 'required|in:accepted,rejected',
        ]);

        return DB::transaction(function () use ($appointment, $validated) {
            $lockedAppointment = Appointment::whereKey($appointment->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedAppointment->status !== 'pending') {
                return response()->json([
                    'message' => 'Only pending appointments can be processed.',
                ], 422);
            }

            $timeSlot = $lockedAppointment->timeSlot()
                ->lockForUpdate()
                ->firstOrFail();

            $lockedAppointment->status = $validated['status'];
            $lockedAppointment->save();

            if ($validated['status'] === 'rejected') {
                $timeSlot->update(['status' => 'available']);
            }

            $lockedAppointment->load(['patient', 'doctor.user', 'timeSlot']);
            $slotDate = $timeSlot->date->format('j F Y');
            $slotTime = substr($timeSlot->start_time, 0, 5);
            $lockedAppointment->patient->userNotifications()->create([
                'title' => 'Appointment ' . $validated['status'],
                'message' => "Your appointment for {$slotDate} at {$slotTime} was {$validated['status']} by the admin.",
                'type' => 'appointment',
            ]);
            $lockedAppointment->doctor->user->userNotifications()->create([
                'title' => 'Appointment ' . $validated['status'],
                'message' => "An appointment for {$slotDate} at {$slotTime} was {$validated['status']} by the admin.",
                'type' => 'appointment',
            ]);

            return response()->json([
                'message' => 'Appointment ' . $validated['status'] . ' successfully.',
                'appointment' => $lockedAppointment,
            ]);
        });
    }
}
