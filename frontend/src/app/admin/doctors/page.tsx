
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Input from "@/components/common/Input";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import Loading from "@/components/common/Loading";
import Button from "@/components/common/Button";
import Modal from "@/components/ui/Modal";
import {
  Search,
  Stethoscope,
  Eye,
  CheckCircle,
  Clock3,
  XCircle,
  Plus,
} from "lucide-react";

type ApprovalStatus = "pending" | "approved" | "rejected";

interface Doctor {
  id: number;
  qualification: string | null;
  specialization: string | null;
  experience_years: number;
  license_number: string | null;
  consultation_fee: number;
  clinic_address: string | null;
  bio?: string;
  approval_status: ApprovalStatus;
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
  };
}

export default function AdminDoctorsPage() {
  const router = useRouter();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    doctor: Doctor;
    status: "approved" | "rejected";
  } | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [availabilityDoctor, setAvailabilityDoctor] = useState<Doctor | null>(null);
  const [savingSlot, setSavingSlot] = useState(false);
  const [slotError, setSlotError] = useState("");
  const [slotForm, setSlotForm] = useState({ date: "", start_time: "", end_time: "" });
  const [newDoctor, setNewDoctor] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
    qualification: "",
    specialization: "",
    experience_years: "0",
    consultation_fee: "0",
    license_number: "",
    clinic_address: "",
    bio: "",
  });

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("token");
      const storedUser = sessionStorage.getItem("user");

      if (!token || !storedUser) {
        router.replace("/login");
        return;
      }

      const user = JSON.parse(storedUser);

      if (user.role !== "admin") {
        router.replace("/login");
        return;
      }

      const response = await api.get("/admin/doctors", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const doctorsPayload = response.data?.doctors ?? response.data?.data ?? response.data;
      const doctorRows = Array.isArray(doctorsPayload)
        ? doctorsPayload
        : Array.isArray(doctorsPayload?.data)
          ? doctorsPayload.data
          : [];

      setDoctors(doctorRows);
    } catch (err: any) {
      console.error("Fetch doctors error:", err);
      setError(
        err.response?.data?.message || "Unable to load doctors."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const createDoctor = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreating(true);
    setCreateError("");

    try {
      const token = sessionStorage.getItem("token");
      await api.post("/admin/doctors", newDoctor, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShowCreateForm(false);
      setNewDoctor({
        name: "", email: "", phone: "", password: "", password_confirmation: "",
        qualification: "", specialization: "", experience_years: "0",
        consultation_fee: "0", license_number: "", clinic_address: "", bio: "",
      });
      setSuccess("Doctor account created and sent for approval.");
      await fetchDoctors();
    } catch (err: unknown) {
      setCreateError(getApiErrorMessage(err, "Unable to create doctor account."));
    } finally {
      setCreating(false);
    }
  };

  const createTimeSlot = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!availabilityDoctor) return;

    setSavingSlot(true);
    setSlotError("");
    try {
      const token = sessionStorage.getItem("token");
      await api.post(`/admin/doctors/${availabilityDoctor.id}/availability`, slotForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAvailabilityDoctor(null);
      setSlotForm({ date: "", start_time: "", end_time: "" });
      setSuccess(`Time slot added for Dr. ${availabilityDoctor.user?.name ?? "doctor"}.`);
    } catch (err: unknown) {
      setSlotError(getApiErrorMessage(err, "Unable to add this time slot."));
    } finally {
      setSavingSlot(false);
    }
  };

  const updateStatus = async (
    doctorId: number,
    status: "approved" | "rejected"
  ) => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setUpdatingId(doctorId);
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/admin/doctors/${doctorId}/status`,
        { approval_status: status },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess(`Doctor ${status} successfully.`);
      setSelectedDoctor(null);
      setConfirmAction(null);
      await fetchDoctors();
    } catch (err: any) {
      console.error("Update doctor status error:", err);
      setError(
        err.response?.data?.message ||
          `Unable to ${status} this doctor.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const requestStatusChange = (doctor: Doctor, status: "approved" | "rejected") => {
    setSelectedDoctor(null);
    setConfirmAction({ doctor, status });
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const name = doctor.user?.name?.toLowerCase() ?? "";
    const email = doctor.user?.email?.toLowerCase() ?? "";
    const specialization = doctor.specialization?.toLowerCase() ?? "";
    const query = search.toLowerCase();

    const matchesSearch =
      name.includes(query) ||
      email.includes(query) ||
      specialization.includes(query);

    const matchesStatus =
      filter === "all" || doctor.approval_status === filter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <Loading text="Loading doctors..." fullScreen />;
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <PageHeader
          title="Doctor Management"
          description="Review and manage doctor registrations."
          action={<Button type="button" className="!w-auto !px-4 !py-2.5 text-sm" onClick={() => { setCreateError(""); setShowCreateForm(true); }}><Plus size={17} /> Add doctor</Button>}
        />

        {error && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total Doctors" value={doctors.length} icon={Stethoscope} />
          <StatCard label="Pending Approval" value={doctors.filter((d) => d.approval_status === "pending").length} icon={Clock3} tone="amber" />
          <StatCard label="Approved Doctors" value={doctors.filter((d) => d.approval_status === "approved").length} icon={CheckCircle} tone="green" />
        </div>

        <Card title="Registered Doctors">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or specialization..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600"
            >
              <option value="all">All Doctors</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {filteredDoctors.length === 0 ? (
            <div className="py-12 text-center">
              <Stethoscope
                size={42}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-medium text-slate-600">
                No doctors found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="px-3 py-3">Doctor</th>
                    <th className="px-3 py-3">Specialization</th>
                    <th className="px-3 py-3">Experience</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDoctors.map((doctor) => (
                    <tr
                      key={doctor.id}
                      className="border-b border-slate-50"
                    >
                      <td className="px-3 py-4">
                        <p className="font-semibold text-slate-800">
                          Dr. {doctor.user?.name ?? "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {doctor.user?.email}
                        </p>
                      </td>

                      <td className="px-3 py-4">
                        {doctor.specialization}
                      </td>

                      <td className="px-3 py-4">
                        {doctor.experience_years} years
                      </td>

                      <td className="px-3 py-4">
                        <Badge status={doctor.approval_status} />
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setSelectedDoctor(doctor)}
                            title="View details"
                            className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                          >
                            <Eye size={17} />
                          </button>

                          {doctor.approval_status === "pending" && (
                            <>
                              <button
                                onClick={() =>
                                  requestStatusChange(doctor, "approved")
                                }
                                disabled={updatingId === doctor.id}
                                title="Approve doctor"
                                className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100 disabled:opacity-50"
                              >
                                <CheckCircle size={17} />
                              </button>

                              <button
                                onClick={() =>
                                  requestStatusChange(doctor, "rejected")
                                }
                                disabled={updatingId === doctor.id}
                                title="Reject doctor"
                                className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100 disabled:opacity-50"
                              >
                                <XCircle size={17} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Modal isOpen={showCreateForm} onClose={() => setShowCreateForm(false)} title="Add a doctor" className="!max-w-2xl">
          <form onSubmit={createDoctor} className="space-y-4">
            {createError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{createError}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" value={newDoctor.name} onChange={(event) => setNewDoctor({ ...newDoctor, name: event.target.value })} required />
              <Input label="Email address" type="email" autoComplete="email" value={newDoctor.email} onChange={(event) => setNewDoctor({ ...newDoctor, email: event.target.value })} required />
              <Input label="Phone number" type="tel" inputMode="numeric" maxLength={11} placeholder="03XXXXXXXXX (optional)" value={newDoctor.phone} onChange={(event) => setNewDoctor({ ...newDoctor, phone: event.target.value.replace(/\D/g, "").slice(0, 11) })} />
              <Input label="Medical license number" value={newDoctor.license_number} onChange={(event) => setNewDoctor({ ...newDoctor, license_number: event.target.value })} required />
              <Input label="Temporary password" type="password" autoComplete="new-password" minLength={8} value={newDoctor.password} onChange={(event) => setNewDoctor({ ...newDoctor, password: event.target.value })} required />
              <Input label="Confirm password" type="password" autoComplete="new-password" minLength={8} value={newDoctor.password_confirmation} onChange={(event) => setNewDoctor({ ...newDoctor, password_confirmation: event.target.value })} required />
              <Input label="Qualification" value={newDoctor.qualification} onChange={(event) => setNewDoctor({ ...newDoctor, qualification: event.target.value })} required />
              <Input label="Specialization" value={newDoctor.specialization} onChange={(event) => setNewDoctor({ ...newDoctor, specialization: event.target.value })} required />
              <Input label="Years of experience" type="number" min={0} max={60} value={newDoctor.experience_years} onChange={(event) => setNewDoctor({ ...newDoctor, experience_years: event.target.value })} required />
              <Input label="Consultation fee (PKR)" type="number" min={0} step="0.01" value={newDoctor.consultation_fee} onChange={(event) => setNewDoctor({ ...newDoctor, consultation_fee: event.target.value })} required />
              <div className="sm:col-span-2">
                <Input label="Clinic address (optional)" value={newDoctor.clinic_address} onChange={(event) => setNewDoctor({ ...newDoctor, clinic_address: event.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Professional bio (optional)</label>
                <textarea value={newDoctor.bio} onChange={(event) => setNewDoctor({ ...newDoctor, bio: event.target.value })} maxLength={2000} rows={3} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600" />
              </div>
            </div>
            <p className="text-xs text-slate-500">New doctor accounts require admin approval before they can receive appointment requests.</p>
            <Button type="submit" loading={creating}>Create doctor</Button>
          </form>
        </Modal>

        {selectedDoctor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">
                  Doctor Details
                </h2>
                <button
                  onClick={() => setSelectedDoctor(null)}
                  className="text-slate-500 hover:text-slate-800"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <p><strong>Name:</strong> Dr. {selectedDoctor.user?.name}</p>
                <p><strong>Email:</strong> {selectedDoctor.user?.email}</p>
                <p><strong>Phone:</strong> {selectedDoctor.user?.phone ?? "N/A"}</p>
                <p><strong>Qualification:</strong> {selectedDoctor.qualification}</p>
                <p><strong>Specialization:</strong> {selectedDoctor.specialization}</p>
                <p><strong>Experience:</strong> {selectedDoctor.experience_years} years</p>
                <p><strong>License:</strong> {selectedDoctor.license_number}</p>
                <p><strong>Consultation Fee:</strong> PKR {selectedDoctor.consultation_fee}</p>
                <p><strong>Clinic:</strong> {selectedDoctor.clinic_address}</p>
                <p><strong>Bio:</strong> {selectedDoctor.bio || "N/A"}</p>
                <p>
                  <strong>Status:</strong>{" "}
                  <Badge status={selectedDoctor.approval_status} />
                </p>
              </div>

              {selectedDoctor.approval_status === "pending" && (
                <div className="mt-6 flex gap-3">
                  <Button
                    loading={updatingId === selectedDoctor.id}
                    onClick={() => requestStatusChange(selectedDoctor, "approved")}
                  >
                    Approve
                  </Button>

                  <button
                    disabled={updatingId === selectedDoctor.id}
                    onClick={() => requestStatusChange(selectedDoctor, "rejected")}
                    className="w-full rounded-xl bg-red-50 px-5 py-3 font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              )}

              {selectedDoctor.approval_status === "approved" && (
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-6 w-auto"
                  onClick={() => {
                    setSlotError("");
                    setAvailabilityDoctor(selectedDoctor);
                    setSelectedDoctor(null);
                  }}
                >
                  <Plus size={17} /> Add time slot
                </Button>
              )}
            </div>
          </div>
        )}

        <Modal
          isOpen={Boolean(availabilityDoctor)}
          onClose={() => setAvailabilityDoctor(null)}
          title={`Add time slot${availabilityDoctor ? ` for Dr. ${availabilityDoctor.user?.name ?? "doctor"}` : ""}`}
        >
          <form onSubmit={createTimeSlot} className="space-y-4">
            {slotError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{slotError}</p>}
            <Input
              label="Date"
              type="date"
              min={(() => {
                const today = new Date();
                return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
              })()}
              value={slotForm.date}
              onChange={(event) => setSlotForm({ ...slotForm, date: event.target.value })}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Starts at" type="time" value={slotForm.start_time} onChange={(event) => setSlotForm({ ...slotForm, start_time: event.target.value })} required />
              <Input label="Ends at" type="time" value={slotForm.end_time} onChange={(event) => setSlotForm({ ...slotForm, end_time: event.target.value })} required />
            </div>
            <Button type="submit" loading={savingSlot}>Add time slot</Button>
          </form>
        </Modal>

        <Modal
          isOpen={Boolean(confirmAction)}
          onClose={() => setConfirmAction(null)}
          title={confirmAction?.status === "approved" ? "Approve doctor?" : "Reject doctor?"}
        >
          <p className="text-sm leading-6 text-slate-600">
            {confirmAction?.status === "approved" ? "Approve" : "Reject"} Dr. {confirmAction?.doctor.user?.name ?? "this doctor"}?
            {confirmAction?.status === "approved"
              ? " They’ll be able to manage availability and receive appointment requests."
              : " They won’t be able to use doctor services."}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              disabled={Boolean(updatingId)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => confirmAction && updateStatus(confirmAction.doctor.id, confirmAction.status)}
              disabled={!confirmAction || updatingId === confirmAction.doctor.id}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${confirmAction?.status === "rejected" ? "bg-red-600 hover:bg-red-700" : "bg-teal-700 hover:bg-teal-800"}`}
            >
              {confirmAction && updatingId === confirmAction.doctor.id
                ? "Saving..."
                : confirmAction?.status === "approved" ? "Approve doctor" : "Reject doctor"}
            </button>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
