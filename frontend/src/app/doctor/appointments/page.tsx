
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import Loading from "@/components/common/Loading";
import AppointmentCard from "@/components/appointments/AppointmentCard";
import StatCard from "@/components/ui/StatCard";
import {
  CalendarDays,
  Clock3,
  CheckCircle,
  BadgeCheck,
  XCircle,
} from "lucide-react";

interface Appointment {
  id: number;
  patient?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  time_slot?: {
    date?: string;
    start_time?: string;
    end_time?: string;
  };
  reason?: string;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  doctor_notes?: string;
}

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [approvalPending, setApprovalPending] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    appointmentId: number;
    status: "accepted" | "rejected";
  } | null>(null);

  const fetchAppointments = useCallback(async () => {
    try {
      const token = sessionStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await api.get("/doctor/appointments", {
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
    } catch (err: any) {
      if (err.response?.status === 403) {
        setApprovalPending(true);
        setError(err.response?.data?.message || "Your account is waiting for admin approval.");
        return;
      }

      console.error("Failed to fetch appointments:", err);
      setError(err.response?.data?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const updateStatus = async (
    appointmentId: number,
    newStatus: "accepted" | "rejected"
  ) => {
    try {
      setUpdatingId(appointmentId);
      setError("");
      setMessage("");

      const token = sessionStorage.getItem("token");

      await api.patch(
        `/doctor/appointments/${appointmentId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setMessage(`Appointment ${newStatus} successfully.`);
      setConfirmAction(null);
      await fetchAppointments();
    } catch (err: any) {
      console.error("Failed to update appointment:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAppointments = useMemo(() => {
    if (filter === "all") return appointments;

    return appointments.filter(
      (appointment) => appointment.status === filter
    );
  }, [appointments, filter]);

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
      <DashboardLayout role="doctor">
        <Loading />
      </DashboardLayout>
    );
  }

  if (approvalPending) {
    return (
      <DashboardLayout role="doctor">
        <Card className="border-amber-200 bg-amber-50/70">
          <div className="py-8 text-center">
            <h1 className="text-xl font-bold text-slate-800">Appointments unlock after approval</h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">{error}</p>
            <Link href="/doctor/profile" className="mt-4 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm ring-1 ring-slate-200 hover:bg-teal-50">
              View professional profile
            </Link>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  const filters = [
    "all",
    "pending",
    "accepted",
    "rejected",
    "completed",
    "cancelled",
  ];

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-6">
        <PageHeader title="Manage Appointments" description="Review patient requests and manage your appointments." />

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

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "Total", status: "all", icon: CalendarDays, tone: "teal" as const },
            { label: "Pending", status: "pending", icon: Clock3, tone: "amber" as const },
            { label: "Accepted", status: "accepted", icon: CheckCircle, tone: "teal" as const },
            { label: "Rejected", status: "rejected", icon: XCircle, tone: "rose" as const },
            { label: "Completed", status: "completed", icon: BadgeCheck, tone: "blue" as const },
          ].map((item) => {
            const Icon = item.icon;
            const count = item.status === "all"
              ? appointments.length
              : appointments.filter((appointment) => appointment.status === item.status).length;

            return (
            <StatCard
              key={item.status}
              label={item.label}
              value={count}
              icon={Icon}
              tone={item.tone}
              description="appointments"
              active={filter === item.status}
              onClick={() => setFilter(item.status)}
            />
          );})}
        </div>

        <Card>
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                  filter === item
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </Card>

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
                Patient appointment requests will appear here.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                personName={appointment.patient?.name ?? "Unknown Patient"}
                date={formatDate(appointment.time_slot?.date)}
                startTime={formatTime(appointment.time_slot?.start_time)}
                endTime={formatTime(appointment.time_slot?.end_time)}
                reason={appointment.reason}
                status={appointment.status}
                actions={appointment.status === "pending" ? (
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => setConfirmAction({ appointmentId: appointment.id, status: "accepted" })}
                      disabled={updatingId === appointment.id}
                      className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                      <CheckCircle size={15} /> Accept
                    </button>
                    <button
                      onClick={() => setConfirmAction({ appointmentId: appointment.id, status: "rejected" })}
                      disabled={updatingId === appointment.id}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={15} /> Reject
                    </button>
                  </div>
                ) : undefined}
              />
            ))}
          </div>
        )}
      </div>
      <Modal
        isOpen={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.status === "accepted" ? "Accept appointment?" : "Reject appointment?"}
      >
        <p className="text-sm leading-6 text-slate-600">
          {confirmAction?.status === "accepted"
            ? "Confirm that you want to accept this appointment request."
            : "Confirm that you want to reject this appointment request."}
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction(null)}
            disabled={updatingId !== null}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => confirmAction && updateStatus(confirmAction.appointmentId, confirmAction.status)}
            disabled={updatingId !== null || confirmAction === null}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${confirmAction?.status === "rejected" ? "bg-red-600 hover:bg-red-700" : "bg-teal-700 hover:bg-teal-800"}`}
          >
            {updatingId !== null
              ? "Updating..."
              : confirmAction?.status === "accepted"
                ? "Yes, accept"
                : "Yes, reject"}
          </button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
