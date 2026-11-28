<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureDoctorApproved
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || $user->role !== 'doctor') {
            return response()->json([
                'message' => 'Only doctors can access this resource.',
            ], 403);
        }

        $doctor = $user->doctor;

        if (!$doctor || $doctor->approval_status !== 'approved') {
            return response()->json([
                'message' => 'Your doctor account is awaiting admin approval.',
            ], 403);
        }

        return $next($request);
    }
}
