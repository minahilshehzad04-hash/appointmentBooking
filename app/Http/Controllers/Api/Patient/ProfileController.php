<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    // Show logged-in patient's profile
    public function show(Request $request)
    {
        return response()->json([
            'message' => 'Patient profile retrieved successfully.',
            'patient' => $request->user(),
        ]);
    }

    // Update logged-in patient's profile
    public function update(Request $request)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
        ]);

        $patient = $request->user();

        $patient->update($validated);

        return response()->json([
            'message' => 'Patient profile updated successfully.',
            'patient' => $patient->fresh(),
        ]);
    }
}
