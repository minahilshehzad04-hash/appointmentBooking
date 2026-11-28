
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, Save } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/common/PageHeader";
import Card from "@/components/ui/Card";
import Loading from "@/components/common/Loading";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import api from "@/lib/api";

interface PatientProfile {
  name: string;
  email: string;
  phone: string;
}

export default function PatientProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<PatientProfile>({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const user = sessionStorage.getItem("user");

    if (!token || !user) {
      router.push("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(user);

      if (parsedUser.role !== "patient") {
        router.push("/login");
        return;
      }
    } catch {
      router.push("/login");
      return;
    }

    fetchProfile();
  }, [router]);

  const fetchProfile = async () => {
    let cachedUser: Partial<PatientProfile> = {};

    try {
      cachedUser = JSON.parse(sessionStorage.getItem("user") || "{}");
      setProfile((current) => ({
        name: cachedUser.name || current.name,
        email: cachedUser.email || current.email,
        phone: cachedUser.phone || current.phone,
      }));
    } catch {
      // The API response below remains the source of truth if cached data is invalid.
    }

    try {
      const token = sessionStorage.getItem("token");

      const response = await api.get("/patient/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data.data ?? response.data;
      const patient = data.patient ?? data.user ?? data;

      setProfile({
        name: patient.name ?? patient.user?.name ?? cachedUser.name ?? "",
        email: patient.email ?? patient.user?.email ?? cachedUser.email ?? "",
        phone: patient.phone ?? patient.user?.phone ?? cachedUser.phone ?? "",
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof PatientProfile, value: string) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await api.put(
        "/patient/profile",
        {
          name: profile.name,
          phone: profile.phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data.data ?? response.data;
      const patient = data.patient ?? data;
      setProfile({
        name: patient.name ?? profile.name,
        email: patient.email ?? profile.email,
        phone: patient.phone ?? "",
      });
      sessionStorage.setItem("user", JSON.stringify({
        ...JSON.parse(sessionStorage.getItem("user") || "{}"),
        name: patient.name ?? profile.name,
        email: patient.email ?? profile.email,
        phone: patient.phone ?? "",
      }));
      setMessage("Profile updated successfully!");
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <DashboardLayout role="patient">
      <div className="w-full space-y-6">
        <PageHeader title="My Profile" description="Manage your personal information." />

        <Card>
          <div className="mb-6 flex items-center gap-4">
            <div className="rounded-full bg-teal-100 p-4 text-teal-700">
              <User size={32} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Personal Information
              </h2>
              <p className="text-sm text-slate-500">
                Update your account details below.
              </p>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Full Name"
              value={profile.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Enter your full name"
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={profile.email}
              disabled
              className="cursor-not-allowed bg-slate-100"
            />

            <Input
              label="Phone Number"
              type="tel"
              value={profile.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="Enter your phone number"
            />

            <div className="flex justify-end pt-3">
              <Button type="submit" loading={saving} className="sm:w-auto">
                <Save size={18} />
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}
