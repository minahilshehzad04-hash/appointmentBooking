
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import Loading from "@/components/common/Loading";
import AppointmentCard from "@/components/appointments/AppointmentCard";
import StatCard from "@/components/ui/StatCard";
import type { BadgeStatus } from "@/components/ui/Badge";
import {
  CalendarDays,
  XCircle,
  Clock3,
  CircleCheck,
  CircleX,
  BadgeCheck,
} from "lucide-react";

interface Appointment {
  id: number;
  doctor?: {
    user?: { name?: string };
    specialization?: string;
  };
  time_slot?: {
    date?: string;
    start_time?: string;
    end_time?: string;
  };
  reason?: string;
  status: BadgeStatus;
  doctor_notes?: string;
  created_at?: string;
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAppointments = useCallback(async () => {
    try {
      const token = sessionStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await api.get("/patient/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const appointmentsPayload = response.data?.appointments ?? response.data?.data ?? response.data;
      const appointmentRows = Array.isArray(appointmentsPayload)
        ? appointmentsPayload
        : Array.isArray(appointmentsPayload?.data)
          ? appointmentsPayload.data
          : [];

      setAppointments(appointmentRows);
      setError("");
    } catch (err) {
      console.error("Failed to fetch appointments:", err);
      setError("Unable to load your appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const filteredAppointments = useMemo(() => {
    if (filter === "all") return appointments;

    return appointments.filter(
      (appointment) => appointment.status === filter
    );
  }, [appointments, filter]);

  const cancelAppointment = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);
      setError("");
      setMessage("");

      const token = sessionStorage.getItem("token");

      await api.patch(
        `/patient/appointments/${id}/cancel`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setMessage("Appointment cancelled successfully.");
      await fetchAppointments();
    } catch (err: any) {
      console.error("Cancellation failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to cancel this appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-PK",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  const formatTime = (time?: string) =>
    time ? time.slice(0, 5) : "Not available";

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <Loading />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        <PageHeader title="My Appointments" description="Manage and track your appointment requests." />

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "Pending", value: "pending", icon: Clock3, tone: "amber" as const },
            { label: "Accepted", value: "accepted", icon: CircleCheck, tone: "teal" as const },
            { label: "Rejected", value: "rejected", icon: CircleX, tone: "rose" as const },
            { label: "Completed", value: "completed", icon: BadgeCheck, tone: "blue" as const },
            { label: "Cancelled", value: "cancelled", icon: XCircle, tone: "slate" as const },
          ].map((item) => {
            const Icon = item.icon;
            const count = appointments.filter(
              (appointment) => appointment.status === item.value
            ).length;

            return (
            <StatCard
              key={item.value}
              label={item.label}
              value={count}
              icon={Icon}
              tone={item.tone}
              description="appointments"
              active={filter === item.value}
              onClick={() => setFilter(item.value)}
            />
          );})}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              filter === "all"
                ? "bg-teal-700 text-white"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            All appointments ({appointments.length})
          </button>
        </div>

        {filteredAppointments.length === 0 ? (
          <Card>
            <div className="py-12 text-center">
              <CalendarDays
                size={36}
                className="mx-auto mb-3 text-slate-400"
              />
              <p className="font-semibold text-slate-700">
                No appointments found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Your appointments will appear here.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                personName={`Dr. ${appointment.doctor?.user?.name ?? "Doctor"}`}
                personSubtitle={appointment.doctor?.specialization ?? "General"}
                date={formatDate(appointment.time_slot?.date)}
                startTime={formatTime(appointment.time_slot?.start_time)}
                endTime={formatTime(appointment.time_slot?.end_time)}
                reason={appointment.reason}
                status={appointment.status}
                actions={appointment.status === "pending" ? (
                  <button
                    onClick={() => cancelAppointment(appointment.id)}
                    disabled={cancellingId === appointment.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={16} />
                    {cancellingId === appointment.id ? "Cancelling..." : "Cancel"}
                  </button>
                ) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
