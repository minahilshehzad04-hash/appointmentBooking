
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Users,
  Eye,
  Mail,
  Phone,
  CalendarDays,
  Plus,
} from "lucide-react";

import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Loading from "@/components/common/Loading";
import Modal from "@/components/ui/Modal";

interface Patient {
  id: number;
  name: string;
  email: string;
  phone?: string;
  created_at?: string;
}

export default function AdminPatientsPage() {
  const router = useRouter();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createError, setCreateError] = useState("");
  const [newPatient, setNewPatient] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });

  const fetchPatients = useCallback(async () => {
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

      const response = await api.get("/admin/patients", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const patientsPayload = response.data?.patients ?? response.data?.data ?? response.data;
      const patientRows = Array.isArray(patientsPayload)
        ? patientsPayload
        : Array.isArray(patientsPayload?.data)
          ? patientsPayload.data
          : [];

      setPatients(patientRows);
    } catch (err: any) {
      console.error("Patients API error:", err);
      setError(
        err.response?.data?.message || "Unable to load patients."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const createPatient = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreating(true);
    setCreateError("");

    try {
      const token = sessionStorage.getItem("token");
      await api.post("/admin/patients", newPatient, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShowCreateForm(false);
      setNewPatient({ name: "", email: "", phone: "", password: "", password_confirmation: "" });
      setSuccess("Patient account created successfully.");
      await fetchPatients();
    } catch (err: unknown) {
      setCreateError(getApiErrorMessage(err, "Unable to create patient account."));
    } finally {
      setCreating(false);
    }
  };

  const filteredPatients = patients.filter((patient) => {
    const query = search.toLowerCase();

    return (
      patient.name.toLowerCase().includes(query) ||
      patient.email.toLowerCase().includes(query) ||
      (patient.phone ?? "").toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <Loading text="Loading patients..." fullScreen />;
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <PageHeader
          title="Patient Management"
          description="View and manage registered patients."
          action={<Button type="button" className="!w-auto !px-4 !py-2.5 text-sm" onClick={() => { setCreateError(""); setShowCreateForm(true); }}><Plus size={17} /> Add patient</Button>}
        />

        {success && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{success}</div>}

        {error && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label="Total Patients" value={patients.length} icon={Users} />
          <StatCard label="Filtered Results" value={filteredPatients.length} icon={Search} tone="blue" />
        </div>

        {/* Patient Table */}
        <Card title="Registered Patients">
          <div className="relative mb-5">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or phone..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-600"
            />
          </div>

          {filteredPatients.length === 0 ? (
            <div className="py-12 text-center">
              <Users
                size={42}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-medium text-slate-600">
                No patients found.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Try another search term.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="px-3 py-3">Patient</th>
                    <th className="px-3 py-3">Phone</th>
                    <th className="px-3 py-3">Registered</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPatients.map((patient) => (
                    <tr
                      key={patient.id}
                      className="border-b border-slate-50 hover:bg-slate-50"
                    >
                      <td className="px-3 py-4">
                        <p className="font-semibold text-slate-800">
                          {patient.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {patient.email}
                        </p>
                      </td>

                      <td className="px-3 py-4">
                        {patient.phone || "Not provided"}
                      </td>

                      <td className="px-3 py-4">
                        {patient.created_at
                          ? new Date(patient.created_at).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="px-3 py-4">
                        <button
                          onClick={() => setSelectedPatient(patient)}
                          className="flex items-center gap-2 rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Modal isOpen={showCreateForm} onClose={() => setShowCreateForm(false)} title="Add a patient">
          <form onSubmit={createPatient} className="space-y-4">
            {createError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{createError}</p>}
            <Input label="Full name" value={newPatient.name} onChange={(event) => setNewPatient({ ...newPatient, name: event.target.value })} required />
            <Input label="Email address" type="email" autoComplete="email" value={newPatient.email} onChange={(event) => setNewPatient({ ...newPatient, email: event.target.value })} required />
            <Input label="Phone number" type="tel" inputMode="numeric" maxLength={11} placeholder="03XXXXXXXXX (optional)" value={newPatient.phone} onChange={(event) => setNewPatient({ ...newPatient, phone: event.target.value.replace(/\D/g, "").slice(0, 11) })} />
            <Input label="Temporary password" type="password" autoComplete="new-password" minLength={8} value={newPatient.password} onChange={(event) => setNewPatient({ ...newPatient, password: event.target.value })} required />
            <Input label="Confirm password" type="password" autoComplete="new-password" minLength={8} value={newPatient.password_confirmation} onChange={(event) => setNewPatient({ ...newPatient, password_confirmation: event.target.value })} required />
            <Button type="submit" loading={creating}>Create patient</Button>
          </form>
        </Modal>

        {/* Patient Details Modal */}
        {selectedPatient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">
                  Patient Details
                </h2>

                <button
                  onClick={() => setSelectedPatient(null)}
                  className="text-xl text-slate-500 hover:text-slate-800"
                  aria-label="Close details"
                >
                  ×
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="text-xs text-slate-400">Full Name</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedPatient.name}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="text-teal-700" size={19} />
                  <div>
                    <p className="text-xs text-slate-400">Email</p>
                    <p className="font-medium text-slate-800">
                      {selectedPatient.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="text-teal-700" size={19} />
                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="font-medium text-slate-800">
                      {selectedPatient.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays className="text-teal-700" size={19} />
                  <div>
                    <p className="text-xs text-slate-400">Registration Date</p>
                    <p className="font-medium text-slate-800">
                      {selectedPatient.created_at
                        ? new Date(selectedPatient.created_at).toLocaleDateString()
                        : "Not available"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedPatient(null)}
                className="mt-7 w-full rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
