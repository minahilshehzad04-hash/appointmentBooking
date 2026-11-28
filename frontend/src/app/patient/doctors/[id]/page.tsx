"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { formatDateOnly } from "@/lib/formatDateOnly";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Loading from "@/components/common/Loading";
import {
  CalendarDays,
  Clock,
  MapPin,
  Stethoscope,
  BriefcaseMedical,
} from "lucide-react";

interface Doctor {
  id: number;
  user?: {
    name?: string;
    email?: string;
  };
  qualification?: string;
  specialization?: string;
  experience_years?: number;
  consultation_fee?: string | number;
  clinic_address?: string;
  bio?: string;
}

interface TimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
}

function DoctorAvailabilityContent() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          router.push("/login");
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

        setDoctor(selectedDoctor ?? null);

        const slotsData = slotsResponse.data.data ?? slotsResponse.data;

        setSlots(
          Array.isArray(slotsData)
            ? slotsData
            : slotsData.time_slots ?? slotsData.slots ?? []
        );
      } catch (err) {
        console.error("Failed to load doctor availability:", err);
        setError("Unable to load doctor details or availability.");
      } finally {
        setLoading(false);
      }
    };

    if (doctorId) fetchData();
  }, [doctorId, router]);

  const groupedSlots = slots.reduce<Record<string, TimeSlot[]>>(
    (groups, slot) => {
      if (slot.status !== "available") return groups;

      const date = slot.date?.slice(0, 10);
      if (!date) return groups;

      if (!groups[date]) {
        groups[date] = [];
      }

      groups[date].push(slot);
      return groups;
    },
    {}
  );

  const formatTime = (time: string) => time?.slice(0, 5);
  if (loading) {
    return (
      <DashboardLayout role="patient">
        <Loading />
      </DashboardLayout>
    );
  }

  if (!doctor) {
    return (
      <DashboardLayout role="patient">
        <Card>
          <p className="text-center text-slate-600">
            {error || "Doctor not found."}
          </p>
          <button
            onClick={() => router.push("/patient/doctors")}
            className="mt-4 text-teal-700"
          >
            Back to doctors
          </button>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <Card className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <Stethoscope size={24} />
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-800">
                Dr. {doctor.user?.name ?? "Doctor"}
              </h1>

              <p className="mt-1 font-medium text-teal-700">
                {doctor.specialization ?? "General"}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-600">
                <p className="min-w-[220px]">
                  <BriefcaseMedical className="mr-2 inline" size={16} />
                  {doctor.experience_years ?? 0} years experience
                </p>

                <p className="min-w-[220px]">
                  <span className="font-semibold">Qualification:</span>{" "}
                  {doctor.qualification ?? "Not provided"}
                </p>

                <p className="min-w-[220px]">
                  <span className="font-semibold">Consultation fee:</span>{" "}
                  PKR {doctor.consultation_fee ?? "Not provided"}
                </p>

                <p className="min-w-[220px]">
                  <MapPin className="mr-2 inline" size={16} />
                  {doctor.clinic_address ?? "Address not provided"}
                </p>
              </div>

              {doctor.bio && (
                <p className="mt-4 text-sm leading-6 text-slate-500">
                  {doctor.bio}
                </p>
              )}
            </div>
          </div>
        </Card>

        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Available Appointment Slots
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a date and time for your appointment.
          </p>
        </div>

        {Object.keys(groupedSlots).length === 0 ? (
          <Card>
            <div className="py-8 text-center">
              <CalendarDays
                size={35}
                className="mx-auto mb-3 text-slate-400"
              />
              <p className="font-semibold text-slate-700">
                No available slots
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Please check again later.
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.entries(groupedSlots)
              .sort(([a], [b]) => a.localeCompare(b))
              .flatMap(([date, dateSlots]) =>
                dateSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() =>
                      router.push(
                        `/patient/book-appointment?slot_id=${slot.id}&doctor_id=${doctorId}`
                      )
                    }
                    className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                      <CalendarDays size={17} className="text-teal-700" />
                      {formatDateOnly(date, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-teal-800">
                      <Clock size={17} className="shrink-0 text-teal-700" />
                      <span className="font-bold">{formatTime(slot.start_time)}</span>
                      <span className="text-sm text-slate-500">to {formatTime(slot.end_time)}</span>
                    </span>
                    <span className="mt-3 block text-xs font-medium text-teal-700 group-hover:text-teal-800">
                      Select this time
                    </span>
                  </button>
                ))
              )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function DoctorAvailabilityPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout role="patient">
          <Loading />
        </DashboardLayout>
      }
    >
      <DoctorAvailabilityContent />
    </Suspense>
  );
}
