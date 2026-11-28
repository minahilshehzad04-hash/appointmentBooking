"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import RoleSelector from "@/components/auth/RoleSelector";
import AuthCard from "@/components/auth/AuthCard";

type Role = "patient" | "doctor";

export default function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("patient");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });

  const validateField = (field: string, value: string, values = form) => {
    const trimmed = value.trim();
    if (["name", "email", "phone", "password", "password_confirmation"].includes(field) && !trimmed) {
      return "This field is required.";
    }
    if (field === "name" && trimmed.length < 2) return "Enter at least 2 characters.";
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "Enter a valid email address.";
    if (field === "phone" && !/^03\d{9}$/.test(trimmed)) return "Enter a valid Pakistani number, e.g. 03001234567.";
    if (field === "password" && value.length < 8) return "Use at least 8 characters.";
    if (field === "password_confirmation" && value !== values.password) return "Passwords do not match.";
    return "";
  };

  const updateField = (field: string, value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (fieldErrors[field]) {
      setFieldErrors((previous) => ({ ...previous, [field]: validateField(field, value, next) }));
    }
    if (field === "password" && fieldErrors.password_confirmation) {
      setFieldErrors((previous) => ({
        ...previous,
        password_confirmation: validateField("password_confirmation", next.password_confirmation, next),
      }));
    }
  };

  const validateForm = () => {
    const fields = ["name", "email", "phone", "password", "password_confirmation"];
    const nextErrors = Object.fromEntries(fields.map((field) => [field, validateField(field, form[field as keyof typeof form] as string)]));
    setFieldErrors(nextErrors);
    return Object.values(nextErrors).every((value) => !value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!validateForm()) return;
    setLoading(true);

    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        password_confirmation: form.password_confirmation,
        role,
      };

      const response = await api.post("/register", payload);

      setMessage(
        role === "doctor"
          ? "Account created. Sign in to complete your professional profile for admin review."
          : response.data.message || "Registration successful. You can now log in."
      );
      window.setTimeout(() => router.push("/login"), 1500);
    } catch (err: any) {
      const errors = err.response?.data?.errors;

      if (errors) {
        const mappedErrors = Object.fromEntries(
          Object.entries(errors).map(([field, messages]) => [field, (messages as string[])[0]])
        );
        setFieldErrors((previous) => ({ ...previous, ...mappedErrors }));
        const unassigned = Object.entries(errors)
          .filter(([field]) => !["name", "email", "phone", "password", "password_confirmation"].includes(field))
          .flatMap(([, messages]) => messages as string[]);
        if (unassigned.length) setError(unassigned.join(" "));
      } else {
        setError(err.response?.data?.message || "Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      description="Join MediBook to manage your healthcare appointments."
    >
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <RoleSelector value={role} onChange={setRole} />
    
          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}
    
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
    
          <Input
            label="Full name"
            className="!py-2"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, name: validateField("name", e.target.value) }))}
            error={fieldErrors.name}
            placeholder="Enter your full name"
            required
          />
    
          <Input
            label="Email address"
            className="!py-2"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, email: validateField("email", e.target.value) }))}
            error={fieldErrors.email}
            placeholder="you@example.com"
            required
          />
    
          <Input
            label="Phone number"
            className="!py-2"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={11}
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, "").slice(0, 11))}
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, phone: validateField("phone", e.target.value) }))}
            error={fieldErrors.phone}
            placeholder="03XXXXXXXXX"
            required
          />
    
          <Input
            label="Password"
            className="!py-2"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, password: validateField("password", e.target.value) }))}
            error={fieldErrors.password}
            required
          />
    
          <Input
            label="Confirm password"
            className="!py-2"
            type="password"
            autoComplete="new-password"
            value={form.password_confirmation}
            onChange={(e) =>
              updateField("password_confirmation", e.target.value)
            }
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, password_confirmation: validateField("password_confirmation", e.target.value) }))}
            error={fieldErrors.password_confirmation}
            required
          />
    
          <Button type="submit" loading={loading} className="!py-2.5">
            Create Account
          </Button>
    
          <p className="text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-teal-700">
              Sign in
            </Link>
          </p>
        </form>
    </AuthCard>
  );
}
