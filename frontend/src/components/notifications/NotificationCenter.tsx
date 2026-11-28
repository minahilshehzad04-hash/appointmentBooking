"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Loading from "@/components/common/Loading";
import NotificationCard from "@/components/notifications/NotificationCard";
import type { Notification } from "@/types";

type Role = "admin" | "doctor" | "patient";

interface NotificationCenterProps {
  role: Role;
}

export default function NotificationCenter({ role }: NotificationCenterProps) {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const response = await api.get("/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = response.data?.notifications ?? response.data?.data ?? [];
      const rows = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];
      setNotifications(rows);
      setError("");
    } catch (requestError: any) {
      if (requestError.response?.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        requestError.response?.data?.message ||
          "Unable to load notifications right now."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.is_read).length,
    [notifications]
  );

  const markAsRead = async (id: number) => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setMarkingId(id);
      setError("");
      await api.patch(
        `/notifications/${id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, is_read: true }
            : notification
        )
      );
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to mark this notification as read."
      );
    } finally {
      setMarkingId(null);
    }
  };

  const markAllAsRead = async () => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setMarkingAll(true);
      setError("");
      await api.patch(
        "/notifications/read-all",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, is_read: true }))
      );
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to mark notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <Loading text="Loading notifications..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Notifications</h1>
            <p className="mt-1 text-sm text-slate-500">
              Stay up to date with your MediBook account.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={markingAll}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <CheckCheck size={17} />
              {markingAll ? "Marking..." : "Mark all as read"}
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="All notifications" value={notifications.length} icon={Bell} />
          <StatCard label="Unread" value={unreadCount} icon={Bell} tone="amber" />
        </div>

        {error && (
          <div role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {notifications.length === 0 ? (
          <Card>
            <div className="py-10 text-center">
              <Bell className="mx-auto mb-3 text-slate-300" size={36} />
              <h2 className="font-semibold text-slate-700">You’re all caught up</h2>
              <p className="mt-1 text-sm text-slate-500">
                New notifications will appear here.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                markingRead={markingId === notification.id}
                onMarkRead={markAsRead}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
