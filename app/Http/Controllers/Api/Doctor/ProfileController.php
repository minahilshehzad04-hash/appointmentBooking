<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    // View doctor's professional profile
    public function show(Request $request)
    {
        $doctor = $request->user()->doctor()
            ->with('user:id,name,email,phone')
            ->first();

        if (!$doctor) {
            return response()->json([
                'message' => 'Complete your professional profile.',
                'doctor' => [
                    'qualification' => null,
                    'specialization' => null,
                    'experience_years' => null,
                    'license_number' => null,
                    'consultation_fee' => null,
                    'clinic_address' => null,
                    'bio' => null,
                    'approval_status' => 'pending',
                    'user' => $request->user()->only('id', 'name', 'email', 'phone'),
                ],
            ]);
        }

        return response()->json([
            'message' => 'Doctor profile retrieved successfully.',
            'doctor' => $doctor,
        ]);
    }

    // Update doctor's professional profile
    public function update(Request $request)
    {
        $doctor = $request->user()->doctor;
        $required = $doctor ? 'sometimes|required' : 'required';
        $licenseUnique = $doctor
            ? 'unique:doctors,license_number,' . $doctor->id
            : 'unique:doctors,license_number';

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
            'qualification' => $required . '|string|max:255',

            'specialization' => $required . '|string|max:255',

            'license_number' => $required . '|string|max:255|' . $licenseUnique,

            'experience_years' => $required . '|integer|min:0|max:60',

            'consultation_fee' => $required . '|numeric|min:0',

            'clinic_address' => 'sometimes|nullable|string|max:500',

            'bio' => 'sometimes|nullable|string|max:2000',
        ]);

        $user = $request->user();
        $user->update(array_intersect_key($validated, array_flip(['name', 'phone'])));
        $doctorFields = array_diff_key($validated, array_flip(['name', 'phone']));

        if ($doctor) {
            $doctor->update($doctorFields);
        } else {
            $doctor = $request->user()->doctor()->create([
                ...$doctorFields,
                'approval_status' => 'pending',
            ]);
        }

        return response()->json([
            'message' => 'Doctor profile updated successfully.',
            'doctor' => $doctor->fresh()->load(
                'user:id,name,email,phone'
            ),
        ]);
    }
}
