<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // Get all notifications for logged-in user
    public function index(Request $request)
    {
        $notifications = $request->user()
            ->userNotifications()
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Notifications retrieved successfully.',
            'notifications' => $notifications
        ]);
    }

    // Get unread notifications
    public function unread(Request $request)
    {
        $notifications = $request->user()
            ->userNotifications()
            ->where('is_read', false)
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Unread notifications retrieved successfully.',
            'notifications' => $notifications
        ]);
    }

    // Mark one notification as read
    public function markAsRead(Request $request, $id)
    {
        $notification = $request->user()
            ->userNotifications()
            ->where('id', $id)
            ->firstOrFail();

        $notification->update([
            'is_read' => true
        ]);

        return response()->json([
            'message' => 'Notification marked as read.',
            'notification' => $notification
        ]);
    }

    // Mark all notifications as read
    public function markAllAsRead(Request $request)
    {
        $request->user()
            ->userNotifications()
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'message' => 'All notifications marked as read.'
        ]);
    }
}
