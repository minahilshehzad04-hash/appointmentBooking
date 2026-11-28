
"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Loading from "@/components/common/Loading";
import {
  Search,
  MapPin,
  Stethoscope,
  BriefcaseMedical,
  Sparkles,
  ArrowRight,
  Heart,
  Wallet,
} from "lucide-react";
import Link from "next/link";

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

export default function PatientDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await api.get("/patient/doctors", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = response.data.data ?? response.data;
        setDoctors(Array.isArray(data) ? data : data.doctors ?? []);
      } catch (err) {
        console.error("Failed to load doctors:", err);
        setError("Unable to load doctors. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const specializations = useMemo(
    () =>
      Array.from(
        new Set(
          doctors
            .map((doctor) => doctor.specialization)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const name = doctor.user?.name ?? "";
      const matchesSearch =
        `${name} ${doctor.specialization ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesSpecialization =
        specialization === "all" ||
        doctor.specialization === specialization;

      return matchesSearch && matchesSpecialization;
    });
  }, [doctors, search, specialization]);

  if (loading) {
    return (
      <DashboardLayout role="patient">
        <Loading />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="patient">
      <div className="space-y-7">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-50 via-cyan-50 to-rose-50 px-6 py-7 sm:px-8 sm:py-9">
          <div className="relative z-10 max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-xs font-semibold text-teal-800 shadow-sm">
              <Sparkles size={14} /> Care that feels personal
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
              Find your <span className="text-teal-700">care partner</span>
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
              Meet trusted specialists and find someone who feels right for you.
            </p>
          </div>
          <div className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full bg-white/45 blur-2xl" />
          <div className="pointer-events-none absolute bottom-[-4rem] right-24 h-40 w-40 rounded-full bg-rose-200/30 blur-2xl" />
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <Card className="rounded-3xl border-white/80 p-4 shadow-md shadow-slate-200/60 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search doctor or specialization..."
                className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/70 py-3.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-50"
              />
            </div>

            <select
              value={specialization}
              onChange={(event) => setSpecialization(event.target.value)}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5 text-sm outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-50"
            >
              <option value="all">All specializations</option>
              {specializations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </Card>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Your specialists</h2>
            <p className="mt-1 text-sm text-slate-500">A little expert care goes a long way.</p>
          </div>
          <span className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-slate-100">
            {filteredDoctors.length} {filteredDoctors.length === 1 ? "doctor" : "doctors"}
          </span>
        </div>

        {filteredDoctors.length === 0 ? (
          <Card className="rounded-3xl border-dashed py-4">
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-400">
                <Heart size={28} />
              </div>
              <p className="font-semibold text-slate-700">No doctors found just yet</p>
              <p className="mt-1 text-sm text-slate-500">Try a different name or specialty.</p>
            </div>
          </Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            {filteredDoctors.map((doctor) => (
              <Card key={doctor.id} className="group relative overflow-hidden border-teal-100/80 p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/10">
                <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-teal-50 to-rose-50 opacity-80 transition-transform duration-500 group-hover:scale-125" />
                <div className="relative flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-100 text-teal-700 shadow-inner">
                    <Stethoscope size={27} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800 sm:text-lg">
                      Dr. {doctor.user?.name ?? "Doctor"}
                    </h3>
                    <p className="mt-1 inline-flex rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                      {doctor.specialization ?? "General"}
                    </p>
                  </div>
                </div>

                <div className="relative mt-6 rounded-2xl bg-slate-50/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Qualification</p>
                  <p className="mt-1 font-medium text-slate-700">{doctor.qualification ?? "Not provided"}</p>
                </div>

                <div className="relative mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 rounded-2xl bg-amber-50/80 p-3 text-slate-700">
                    <BriefcaseMedical size={17} className="shrink-0 text-amber-600" />
                    <span>{doctor.experience_years ?? 0} years experience</span>
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl bg-rose-50/80 p-3 text-slate-700">
                    <Wallet size={17} className="shrink-0 text-rose-500" />
                    <span className="truncate">{doctor.consultation_fee != null ? `PKR ${doctor.consultation_fee}` : "Fee not listed"}</span>
                  </div>

                  <p className="col-span-2 flex items-start gap-2 px-1 text-slate-500">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-teal-700" />
                    <span>{doctor.clinic_address ?? "Address not provided"}</span>
                  </p>
                </div>

                {doctor.bio && (
                  <p className="relative mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                    {doctor.bio}
                  </p>
                )}

                <Link
                  href={`/patient/doctors/${doctor.id}`}
                  className="relative mt-5 flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-4 py-3.5 text-center text-sm font-semibold text-white shadow-sm shadow-teal-900/15 transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-100"
                >
                  View availability <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
