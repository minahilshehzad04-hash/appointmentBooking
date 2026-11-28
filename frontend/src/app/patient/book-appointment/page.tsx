
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { formatDateOnly } from "@/lib/formatDateOnly";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/common/Button";
import Loading from "@/components/common/Loading";
import { CalendarDays, Clock, Stethoscope } from "lucide-react";

interface TimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
}

interface Doctor {
  id: number;
  user?: { name?: string };
  specialization?: string;
  consultation_fee?: number | string;
}

function BookAppointmentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const slotId = searchParams.get("slot_id");
  const doctorId = searchParams.get("doctor_id");

  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        if (!slotId || !doctorId) {
          setError("Appointment slot information is missing.");
          return;
        }

        const config = {
          headers: { Authorization: `Bearer ${token}` },
        };

        const [doctorsResponse, slotsResponse] = await Promise.all([
          api.get("/patient/doctors", config),
          api.get(`/patient/doctors/${doctorId}/availability`, config),
        ]);

        const doctorsData =
          doctorsResponse.data.data ?? doctorsResponse.data;
        const doctorList = Array.isArray(doctorsData)
          ? doctorsData
          : doctorsData.doctors ?? [];

        const selectedDoctor = doctorList.find(
          (item: Doctor) => String(item.id) === doctorId
        );

        const slotsData = slotsResponse.data.data ?? slotsResponse.data;
        const slotList = Array.isArray(slotsData)
          ? slotsData
          : slotsData.time_slots ?? slotsData.slots ?? [];

        const selectedSlot = slotList.find(
          (item: TimeSlot) => String(item.id) === slotId
        );

        if (!selectedDoctor || !selectedSlot) {
          setError("Doctor or appointment slot could not be found.");
          return;
        }

        if (selectedSlot.status !== "available") {
          setError("This appointment slot is no longer available.");
          return;
        }

        setDoctor(selectedDoctor);
        setSlot(selectedSlot);
      } catch (err) {
        console.error("Failed to fetch appointment details:", err);
        setError("Unable to load appointment details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [slotId, doctorId, router]);

  const handleBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!reason.trim()) {
      setError("Please enter the reason for your appointment.");
      return;
    }

    try {
      setSubmitting(true);

      const token = sessionStorage.getItem("token");

      await api.post(
        "/patient/appointments",
        {
          time_slot_id: Number(slotId),
          reason: reason.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess("Appointment request submitted successfully!");

      setTimeout(() => {
        router.push("/patient/appointments");
      }, 1200);
    } catch (err: any) {
      console.error("Booking failed:", err);

      const message =
        err.response?.data?.message ||
        "Unable to book this appointment. The slot may no longer be available.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <Loading />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="w-full space-y-6">
        <PageHeader title="Book Appointment" description="Review your appointment details and submit your request." />

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {doctor && slot && (
          <>
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                  <Stethoscope size={28} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    Dr. {doctor.user?.name ?? "Doctor"}
                  </h2>
                  <p className="text-sm text-teal-700">
                    {doctor.specialization ?? "General"}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <CalendarDays className="mb-2 text-teal-700" size={20} />
                  <p className="text-xs text-slate-500">Appointment Date</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatDateOnly(slot.date, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <Clock className="mb-2 text-teal-700" size={20} />
                  <p className="text-xs text-slate-500">Appointment Time</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="text-xs text-slate-500">Consultation Fee</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    PKR {doctor.consultation_fee ?? "Not provided"}
                  </p>
                </div>
              </div>
            </Card>

            <Card>
              <form onSubmit={handleBooking} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Reason for Appointment
                  </label>

                  <textarea
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Briefly describe why you need this appointment..."
                    rows={5}
                    required
                    className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <Button type="submit" loading={submitting}>
                  Confirm Appointment Request
                </Button>
              </form>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function BookAppointmentPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout role="patient">
          <Loading text="Loading appointment details..." />
        </DashboardLayout>
      }
    >
      <BookAppointmentContent />
    </Suspense>
  );
}
