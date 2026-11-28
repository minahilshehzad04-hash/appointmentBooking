"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock3, Plus, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { formatDateOnly } from "@/lib/formatDateOnly";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import Loading from "@/components/common/Loading";

interface TimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: "available" | "booked";
}

export default function DoctorAvailabilityPage() {
  const router = useRouter();
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [approvalPending, setApprovalPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAvailability = useCallback(async () => {
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    let role: string;
    try {
      role = JSON.parse(storedUser).role;
    } catch {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      router.replace("/login");
      return;
    }

    if (role !== "doctor") {
      router.replace("/login");
      return;
    }

    try {
      const { data } = await api.get<{ time_slots: TimeSlot[] }>("/doctor/availability", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSlots(Array.isArray(data.time_slots) ? data.time_slots : []);
      setApprovalPending(false);
      setError("");
    } catch (requestError: any) {
      if (requestError.response?.status === 403) {
        setApprovalPending(true);
        setError("Your profile is waiting for admin approval. Availability management will unlock once it’s approved.");
      } else if (requestError.response?.status === 404) {
        setError("Complete your professional profile before adding availability.");
      } else {
        setError(requestError.response?.data?.message || "Unable to load availability.");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability, router]);

  const addSlot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = sessionStorage.getItem("token");
      await api.post("/doctor/availability", {
        date,
        start_time: startTime,
        end_time: endTime,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDate("");
      setStartTime("");
      setEndTime("");
      setMessage("Availability added successfully.");
      await fetchAvailability();
    } catch (requestError: any) {
      setError(requestError.response?.data?.message || "Unable to add this time slot.");
    } finally {
      setSaving(false);
    }
  };

  const deleteSlot = async (slotId: number) => {
    if (!window.confirm("Remove this available time slot?")) return;

    try {
      const token = sessionStorage.getItem("token");
      await api.delete(`/doctor/availability/${slotId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Availability removed.");
      await fetchAvailability();
    } catch (requestError: any) {
      setError(requestError.response?.data?.message || "Unable to remove this time slot.");
    }
  };

  if (loading) {
    return <DashboardLayout role="doctor"><Loading text="Loading availability..." /></DashboardLayout>;
  }

  return (
    <DashboardLayout role="doctor">
      <div className="w-full space-y-6">
        <PageHeader title="Availability" description="Set the times patients can request an appointment with you." />

        {approvalPending ? (
          <Card className="border-amber-200 bg-amber-50/70">
            <div className="py-5 text-center">
              <CalendarDays size={34} className="mx-auto mb-3 text-amber-600" />
              <h2 className="font-bold text-slate-800">Waiting for approval</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">{error}</p>
              <Link href="/doctor/profile" className="mt-4 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm ring-1 ring-slate-200 hover:bg-teal-50">
                Review professional profile
              </Link>
            </div>
          </Card>
        ) : (
          <>
            {error && <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}{error.includes("profile") && <> <Link href="/doctor/profile" className="font-semibold underline">Open profile</Link></>}</div>}
            {message && <div role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-700">{message}</div>}

            <Card title="Add a time slot" description="Choose a date and the start and end time for your consultation window.">
              <form onSubmit={addSlot} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
                <Input label="Date" type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} required />
                <Input label="Starts at" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required />
                <Input label="Ends at" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required />
                <Button type="submit" loading={saving} className="lg:mb-0.5"><Plus size={18} /> Add slot</Button>
              </form>
            </Card>

            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-800">Your time slots</h2>
              <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">{slots.length} total</span>
            </div>

            {slots.length === 0 ? (
              <Card className="border-dashed">
                <div className="py-8 text-center">
                  <CalendarDays size={32} className="mx-auto mb-3 text-slate-400" />
                  <p className="font-semibold text-slate-700">No availability added yet</p>
                  <p className="mt-1 text-sm text-slate-500">Add a time slot above to let patients request appointments.</p>
                </div>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {slots.map((slot) => (
                  <Card key={slot.id} className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700"><Clock3 size={19} /></span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">{formatDateOnly(slot.date, { day: "numeric", month: "short", year: "numeric" })}</p>
                        <p className="text-sm text-slate-500">{slot.start_time.slice(0, 5)}–{slot.end_time.slice(0, 5)}</p>
                      </div>
                    </div>
                    {slot.status === "available" ? (
                      <button type="button" onClick={() => deleteSlot(slot.id)} aria-label="Remove time slot" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600">
                        <Trash2 size={17} />
                      </button>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold capitalize text-amber-700">{slot.status}</span>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
