
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import Loading from "@/components/common/Loading";
import Modal from "@/components/ui/Modal";
import { Search, CalendarDays, Eye, Clock3, CircleCheck, BadgeCheck, CheckCircle, XCircle } from "lucide-react";

interface Appointment {
  id: number;
  patient?: {
    name?: string;
    email?: string;
  };
  doctor?: {
    user?: {
      name?: string;
      email?: string;
    };
    specialization?: string;
  };
  time_slot?: {
    date?: string;
    start_time?: string;
    end_time?: string;
  };
  reason?: string;
  status: string;
  created_at?: string;
}

export default function AdminAppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await api.get("/admin/appointments", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const appointmentsPayload = response.data?.appointments ?? response.data?.data ?? response.data;
        const appointmentRows = Array.isArray(appointmentsPayload)
          ? appointmentsPayload
          : Array.isArray(appointmentsPayload?.data)
            ? appointmentsPayload.data
            : [];

        setAppointments(appointmentRows);
      } catch (err) {
        console.error("Failed to load appointments:", err);
        setError("Unable to load appointments. Please check the API response.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const updateStatus = async (appointment: Appointment, nextStatus: "accepted" | "rejected") => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setUpdatingId(appointment.id);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(
        `/admin/appointments/${appointment.id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updatedAppointment = response.data?.appointment;
      if (updatedAppointment) {
        setAppointments((current) => current.map((item) => item.id === appointment.id ? updatedAppointment : item));
        setSelected((current) => current?.id === appointment.id ? updatedAppointment : current);
      }
      setSuccess(`Appointment ${nextStatus} successfully.`);
    } catch (requestError: unknown) {
      const message = (requestError as { response?: { data?: { message?: string } } } | null)
        ?.response?.data?.message;
      setError(message || `Unable to ${nextStatus} this appointment.`);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const patientName = appointment.patient?.name ?? "";
      const doctorName = appointment.doctor?.user?.name ?? "";

      const matchesSearch =
        `${patientName} ${doctorName}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        status === "all" || appointment.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [appointments, search, status]);

  const formatDate = (date?: string) => {
    if (!date) return "Not available";
    return new Date(date).toLocaleDateString();
  };

  const formatTime = (time?: string) => {
    if (!time) return "Not available";
    return time.slice(0, 5);
  };

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <Loading />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <PageHeader title="Appointment Management" description="View and monitor all patient appointments." />

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}
        {success && <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">{success}</div>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total", value: appointments.length, icon: CalendarDays, tone: "teal" as const },
            {
              label: "Pending",
              value: appointments.filter((a) => a.status === "pending").length,
              icon: Clock3,
              tone: "amber" as const,
            },
            {
              label: "Accepted",
              value: appointments.filter((a) => a.status === "accepted").length,
              icon: CircleCheck,
              tone: "teal" as const,
            },
            {
              label: "Completed",
              value: appointments.filter((a) => a.status === "completed").length,
              icon: BadgeCheck,
              tone: "blue" as const,
            },
          ].map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>

        <Card>
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-3.5 text-slate-400"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient or doctor..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">All Appointments</h2>
            <span className="text-sm text-slate-500">
              {filteredAppointments.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="px-3 py-3">Patient</th>
                  <th className="px-3 py-3">Doctor</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Time</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((appointment) => (
                  <tr
                    key={appointment.id}
                    className="border-b border-slate-50 hover:bg-slate-50"
                  >
                    <td className="px-3 py-4 font-medium text-slate-800">
                      {appointment.patient?.name ?? "Unknown"}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {appointment.doctor?.user?.name ?? "Unknown"}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {formatDate(appointment.time_slot?.date)}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {formatTime(appointment.time_slot?.start_time)}
                    </td>
                    <td className="px-3 py-4">
                      <Badge
                        status={appointment.status as Parameters<typeof Badge>[0]["status"]}
                      />
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelected(appointment)}
                          className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900"
                        >
                          <Eye size={16} /> View
                        </button>
                        {appointment.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment, "accepted")}
                              disabled={updatingId === appointment.id}
                              className="inline-flex items-center gap-1 rounded-lg bg-green-50 px-2.5 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
                            >
                              <CheckCircle size={15} /> Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment, "rejected")}
                              disabled={updatingId === appointment.id}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <XCircle size={15} /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredAppointments.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-500">
                No appointments found.
              </div>
            )}
          </div>
        </Card>

        <Modal
          isOpen={!!selected}
          onClose={() => setSelected(null)}
          title="Appointment Details"
        >
          {selected && (
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-slate-500">Appointment ID</p>
                <p className="font-semibold">#{selected.id}</p>
              </div>

              <div>
                <p className="text-slate-500">Patient</p>
                <p className="font-semibold">
                  {selected.patient?.name ?? "Unknown"}
                </p>
                <p className="text-slate-500">
                  {selected.patient?.email ?? ""}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Doctor</p>
                <p className="font-semibold">
                  {selected.doctor?.user?.name ?? "Unknown"}
                </p>
                <p className="text-slate-500">
                  {selected.doctor?.specialization ?? ""}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Date and Time</p>
                <p className="font-semibold">
                  {formatDate(selected.time_slot?.date)} ·{" "}
                  {formatTime(selected.time_slot?.start_time)} –{" "}
                  {formatTime(selected.time_slot?.end_time)}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Reason</p>
                <p className="font-semibold">
                  {selected.reason || "No reason provided"}
                </p>
              </div>

              <div>
                <p className="text-slate-500">Status</p>
                <Badge
                  status={selected.status as Parameters<typeof Badge>[0]["status"]}
                />
              </div>
              {selected.status === "pending" && (
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(selected, "accepted")}
                    disabled={updatingId === selected.id}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    <CheckCircle size={17} /> Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(selected, "rejected")}
                    disabled={updatingId === selected.id}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <XCircle size={17} /> Reject
                  </button>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
