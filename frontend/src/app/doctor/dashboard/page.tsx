
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  CheckCircle,
  Users,
  ArrowRight,
} from "lucide-react";

import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Loading from "@/components/common/Loading";
import AppointmentCard from "@/components/appointments/AppointmentCard";
import { formatAppointmentDate, formatAppointmentTime } from "@/lib/appointmentFormatting";

interface DoctorAppointment {
  id: number;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  reason?: string;
  patient?: {
    id: number;
    name: string;
    email: string;
  };
  time_slot?: {
    date: string;
    start_time: string;
    end_time: string;
  };
}

export default function DoctorDashboard() {
  const router = useRouter();

  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [doctorName, setDoctorName] = useState("Doctor");
  const [loading, setLoading] = useState(true);
  const [approvalPending, setApprovalPending] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "doctor") {
        router.replace("/login");
        return;
      }

      setDoctorName(user.name);

      api
        .get("/doctor/appointments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          const appointmentsPayload = response.data?.appointments ?? response.data?.data ?? response.data;
          const appointmentRows = Array.isArray(appointmentsPayload)
            ? appointmentsPayload
            : Array.isArray(appointmentsPayload?.data)
              ? appointmentsPayload.data
              : [];

          setAppointments(appointmentRows);
        })
        .catch((error) => {
          if (error.response?.status === 403) {
            setApprovalPending(true);
            return;
          }

          console.error("Doctor appointments error:", error);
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

  const completed = appointments.filter(
    (appointment) => appointment.status === "completed"
  ).length;

  if (loading) {
    return <Loading text="Loading doctor dashboard..." fullScreen />;
  }

  if (approvalPending) {
    return (
      <DashboardLayout role="doctor">
        <Card className="border-amber-200 bg-amber-50/70">
          <div className="py-8 text-center">
            <h1 className="text-xl font-bold text-slate-800">Your account is awaiting approval</h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
              Your dashboard and appointment tools will be available after an administrator approves your professional profile.
            </p>
            <Link href="/doctor/profile" className="mt-4 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm ring-1 ring-slate-200 hover:bg-teal-50">
              View professional profile
            </Link>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="doctor">
      <div className="space-y-7">
        <PageHeader title={`Welcome, Dr. ${doctorName}!`} description="Manage your appointments and patient consultations." />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Appointments" value={appointments.length} icon={CalendarDays} />
          <StatCard label="Pending Requests" value={pending} icon={Clock3} tone="amber" />
          <StatCard label="Accepted" value={accepted} icon={CheckCircle} tone="green" />
          <StatCard label="Completed" value={completed} icon={Users} tone="blue" />
        </div>
        <Card title="Recent Appointment Requests">
          {appointments.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarDays
                size={40}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="text-slate-500">
                You don't have any appointments yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.slice(0, 5).map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  personName={appointment.patient?.name ?? "Patient"}
                  date={formatAppointmentDate(appointment.time_slot?.date)}
                  startTime={formatAppointmentTime(appointment.time_slot?.start_time)}
                  endTime={formatAppointmentTime(appointment.time_slot?.end_time)}
                  reason={appointment.reason}
                  status={appointment.status}
                />
              ))}
            </div>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <Link
              href="/doctor/appointments"
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              View all appointments <ArrowRight size={16} />
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
