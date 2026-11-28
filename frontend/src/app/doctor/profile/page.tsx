
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import Loading from "@/components/common/Loading";
import { Save, UserRound, Stethoscope } from "lucide-react";

interface DoctorProfile {
  name: string;
  email: string;
  phone: string;
  qualification: string;
  specialization: string;
  experience_years: number | string;
  consultation_fee: number | string;
  license_number: string;
  clinic_address: string;
  bio: string;
}

const initialProfile: DoctorProfile = {
  name: "",
  email: "",
  phone: "",
  qualification: "",
  specialization: "",
  experience_years: "",
  consultation_fee: "",
  license_number: "",
  clinic_address: "",
  bio: "",
};

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState<DoctorProfile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await api.get("/doctor/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = response.data.data ?? response.data;
        const doctor = data.doctor ?? data;
        const user = doctor.user ?? data.user ?? data;

        setProfile({
          name: user.name ?? "",
          email: user.email ?? "",
          phone: user.phone ?? "",
          qualification: doctor.qualification ?? "",
          specialization: doctor.specialization ?? "",
          experience_years: doctor.experience_years ?? "",
          consultation_fee: doctor.consultation_fee ?? "",
          license_number: doctor.license_number ?? "",
          clinic_address: doctor.clinic_address ?? "",
          bio: doctor.bio ?? "",
        });
      } catch (err) {
        console.error("Failed to load doctor profile:", err);
        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      setSaving(true);

      const token = sessionStorage.getItem("token");

      const response = await api.put(
        "/doctor/profile",
        {
          name: profile.name,
          phone: profile.phone,
          qualification: profile.qualification,
          specialization: profile.specialization,
          experience_years: Number(profile.experience_years),
          consultation_fee: Number(profile.consultation_fee),
          license_number: profile.license_number,
          clinic_address: profile.clinic_address,
          bio: profile.bio,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response.data.data ?? response.data;
      const doctor = data.doctor ?? data;
      const user = doctor.user ?? data.user ?? data;

      setProfile((previous) => ({
        ...previous,
        name: user.name ?? previous.name,
        phone: user.phone ?? previous.phone,
        qualification: doctor.qualification ?? previous.qualification,
        specialization: doctor.specialization ?? previous.specialization,
        experience_years:
          doctor.experience_years ?? previous.experience_years,
        consultation_fee:
          doctor.consultation_fee ?? previous.consultation_fee,
        license_number: doctor.license_number ?? previous.license_number,
        clinic_address: doctor.clinic_address ?? previous.clinic_address,
        bio: doctor.bio ?? previous.bio,
      }));

      setMessage("Your profile has been updated successfully.");
    } catch (err: any) {
      console.error("Profile update failed:", err);

      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        setError(
          Object.values(validationErrors).flat().join(" ")
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to update your profile."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="doctor">
        <Loading />
      </DashboardLayout>
    );
  }

  const fields = [
    { label: "Full Name", name: "name", type: "text" },
    { label: "Phone Number", name: "phone", type: "tel" },
    { label: "Qualification", name: "qualification", type: "text" },
    { label: "Specialization", name: "specialization", type: "text" },
    {
      label: "Years of Experience",
      name: "experience_years",
      type: "number",
    },
    {
      label: "Consultation Fee (PKR)",
      name: "consultation_fee",
      type: "number",
    },
    { label: "Medical License Number", name: "license_number", type: "text" },
  ] as const;

  return (
    <DashboardLayout role="doctor">
      <div className="w-full space-y-6">
        <PageHeader title="My Profile" description="Manage your personal and professional information." />

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                <UserRound size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">
                  Personal Information
                </h2>
                <p className="text-sm text-slate-500">
                  Your account details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Email cannot be changed here.
                </p>
              </div>

              {fields.slice(0, 2).map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    name={field.name}
                    value={profile[field.name]}
                    onChange={handleChange}
                    required={field.name === "name"}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                <Stethoscope size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">
                  Professional Information
                </h2>
                <p className="text-sm text-slate-500">
                  Your medical qualifications and practice details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {fields.slice(2).map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    name={field.name}
                    min={
                      field.name === "experience_years" ||
                      field.name === "consultation_fee"
                        ? "0"
                        : undefined
                    }
                    value={profile[field.name]}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              ))}

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Clinic Address
                </label>
                <input
                  type="text"
                  name="clinic_address"
                  value={profile.clinic_address}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Professional Bio
                </label>
                <textarea
                  name="bio"
                  value={profile.bio}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Write a short introduction about your experience and practice..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
