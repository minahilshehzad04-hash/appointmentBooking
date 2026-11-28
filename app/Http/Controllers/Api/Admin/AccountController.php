<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;

class AccountController extends Controller
{
    public function storePatient(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'phone' => ['nullable', 'regex:/^03\d{9}$/'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $patient = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => $validated['password'],
            'role' => 'patient',
        ]);

        return response()->json([
            'message' => 'Patient account created successfully.',
            'patient' => $patient,
        ], 201);
    }

    public function storeDoctor(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'phone' => ['nullable', 'regex:/^03\d{9}$/'],
            'password' => ['required', 'confirmed', Password::min(8)],
            'qualification' => 'required|string|max:255',
            'specialization' => 'required|string|max:255',
            'experience_years' => 'required|integer|min:0|max:60',
            'consultation_fee' => 'required|numeric|min:0',
            'license_number' => 'required|string|max:255|unique:doctors,license_number',
            'clinic_address' => 'nullable|string|max:500',
            'bio' => 'nullable|string|max:2000',
        ]);

        $doctor = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => $validated['password'],
                'role' => 'doctor',
            ]);

            $user->doctor()->create([
                'qualification' => $validated['qualification'],
                'specialization' => $validated['specialization'],
                'experience_years' => $validated['experience_years'],
                'consultation_fee' => $validated['consultation_fee'],
                'license_number' => $validated['license_number'],
                'clinic_address' => $validated['clinic_address'] ?? null,
                'bio' => $validated['bio'] ?? null,
                'approval_status' => 'pending',
            ]);

            return $user->load('doctor');
        });

        return response()->json([
            'message' => 'Doctor account created successfully and is pending approval.',
            'doctor' => $doctor,
        ], 201);
    }
}
