
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Loading from "@/components/common/Loading";
import AppointmentCard from "@/components/appointments/AppointmentCard";
import { formatAppointmentDate, formatAppointmentTime } from "@/lib/appointmentFormatting";
import api from "@/lib/api";
import {
  CalendarDays,
  Clock3,
  CircleCheck,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

interface Appointment {
  id: number;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  reason?: string;
  doctor?: {
    user?: {
      name: string;
    };
    specialization?: string;
  };
  time_slot?: {
    date: string;
    start_time: string;
    end_time?: string;
  };
}

export default function PatientDashboard() {
  const router = useRouter();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("Patient");

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "patient") {
        router.replace("/login");
        return;
      }

      setName(user.name);

      api
        .get("/patient/appointments", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          const payload =
            response.data?.appointments ??
            response.data?.data ??
            response.data;
          const rows = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.data)
              ? payload.data
              : [];
          setAppointments(rows);
        })
        .catch((error) => {
          console.error("Appointments error:", error);
        })
        .finally(() => setLoading(false));
    } catch {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      router.replace("/login");
    }
  }, [router]);

  const pending = appointments.filter(
    (appointment) => appointment.status === "pending"
  ).length;

  const accepted = appointments.filter(
    (appointment) => appointment.status === "accepted"
  ).length;

  if (loading) {
    return <Loading text="Loading your dashboard..." fullScreen />;
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-7">
        <PageHeader title={`Welcome, ${name}!`} description="Manage your healthcare appointments from one place." />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total Appointments" value={appointments.length} icon={CalendarDays} />
          <StatCard label="Pending" value={pending} icon={Clock3} tone="amber" />
          <StatCard label="Accepted" value={accepted} icon={CircleCheck} tone="green" />
        </div>

        <Card title="Recent Appointments">
          {appointments.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarDays
                size={40}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="text-slate-500">No appointments found.</p>
              <Link
                href="/patient/doctors"
                className="mt-4 inline-flex items-center gap-2 font-semibold text-teal-700"
              >
                Find a doctor <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.slice(0, 5).map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  personName={`Dr. ${appointment.doctor?.user?.name ?? "Doctor"}`}
                  personSubtitle={appointment.doctor?.specialization ?? "Consultation"}
                  date={formatAppointmentDate(appointment.time_slot?.date)}
                  startTime={formatAppointmentTime(appointment.time_slot?.start_time)}
                  endTime={appointment.time_slot?.end_time ? formatAppointmentTime(appointment.time_slot.end_time) : undefined}
                  reason={appointment.reason}
                  status={appointment.status}
                />
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
