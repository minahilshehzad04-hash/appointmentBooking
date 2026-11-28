
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Stethoscope,
  CalendarDays,
  Clock3,
  ArrowRight,
  UserCheck,
} from "lucide-react";

import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import Loading from "@/components/common/Loading";

interface DashboardStats {
  total_patients: number;
  total_doctors: number;
  pending_doctors: number;
  total_appointments: number;
}

interface Appointment {
  id: number;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  patient?: {
    name: string;
  };
  doctor?: {
    user?: {
      name: string;
    };
  };
  time_slot?: {
    date: string;
    start_time: string;
  };
}

export default function AdminDashboard() {
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats>({
    total_patients: 0,
    total_doctors: 0,
    pending_doctors: 0,
    total_appointments: 0,
  });

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "admin") {
        router.replace("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      Promise.all([
        api.get("/admin/dashboard", { headers }),
        api.get("/admin/appointments", { headers }),
      ])
        .then(([dashboardResponse, appointmentsResponse]) => {
          const dashboardPayload =
            dashboardResponse.data.data ?? dashboardResponse.data;
          const dashboardData =
            dashboardPayload.statistics ?? dashboardPayload;

          const appointmentPayload =
            appointmentsResponse.data?.appointments ??
            appointmentsResponse.data?.data ??
            appointmentsResponse.data;
          const appointmentData = Array.isArray(appointmentPayload)
            ? appointmentPayload
            : Array.isArray(appointmentPayload?.data)
              ? appointmentPayload.data
              : [];

          setStats({
            total_patients: dashboardData.total_patients ?? 0,
            total_doctors: dashboardData.total_doctors ?? 0,
            pending_doctors: dashboardData.pending_doctors ?? 0,
            total_appointments: dashboardData.total_appointments ?? 0,
          });

          setAppointments(appointmentData);
        })
        .catch((error) => {
          console.error("Admin dashboard error:", error);
        })
        .finally(() => setLoading(false));
    } catch {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      router.replace("/login");
    }
  }, [router]);

  if (loading) {
    return <Loading text="Loading admin dashboard..." fullScreen />;
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-7">
        <PageHeader title="Admin Dashboard" description="Welcome back! Here's what's happening in MediBook." />

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Patients" value={stats.total_patients} icon={Users} />
          <StatCard label="Total Doctors" value={stats.total_doctors} icon={Stethoscope} tone="blue" />
          <StatCard label="Pending Doctors" value={stats.pending_doctors} icon={Clock3} tone="amber" />
          <StatCard label="Appointments" value={stats.total_appointments} icon={CalendarDays} tone="green" />
        </div>
        {/* Quick Actions */}
        <div>
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            Quick Management
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/admin/doctors">
              <Card className="transition hover:border-teal-300 hover:shadow-md">
                <Stethoscope className="mb-3 text-teal-700" size={28} />
                <h3 className="font-bold text-slate-800">
                  Manage Doctors
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Review and approve doctor registrations.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                  View Doctors <ArrowRight size={16} />
                </span>
              </Card>
            </Link>

            <Link href="/admin/patients">
              <Card className="transition hover:border-teal-300 hover:shadow-md">
                <Users className="mb-3 text-blue-600" size={28} />
                <h3 className="font-bold text-slate-800">
                  Manage Patients
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  View registered patient accounts.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                  View Patients <ArrowRight size={16} />
                </span>
              </Card>
            </Link>

            <Link href="/admin/appointments">
              <Card className="transition hover:border-teal-300 hover:shadow-md">
                <CalendarDays className="mb-3 text-green-600" size={28} />
                <h3 className="font-bold text-slate-800">
                  Manage Appointments
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Monitor all patient appointments.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                  View Appointments <ArrowRight size={16} />
                </span>
              </Card>
            </Link>
          </div>
        </div>

        {/* Recent Appointments */}
        <Card title="Recent Appointments">
          {appointments.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarDays
                size={40}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="text-slate-500">
                No appointments available.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="px-3 py-3">Patient</th>
                    <th className="px-3 py-3">Doctor</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.slice(0, 5).map((appointment) => (
                    <tr
                      key={appointment.id}
                      className="border-b border-slate-50"
                    >
                      <td className="px-3 py-4">
                        {appointment.patient?.name ?? "Patient"}
                      </td>

                      <td className="px-3 py-4">
                        Dr. {appointment.doctor?.user?.name ?? "Doctor"}
                      </td>

                      <td className="px-3 py-4">
                        {appointment.time_slot?.date ?? "N/A"}
                      </td>

                      <td className="px-3 py-4">
                        <Badge status={appointment.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
