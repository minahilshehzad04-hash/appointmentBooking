"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import AuthCard from "@/components/auth/AuthCard";

interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: "admin" | "doctor" | "patient";
    doctor?: {
      approval_status: "pending" | "approved" | "rejected";
    } | null;
  };
}

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateField = (field: "email" | "password", value: string) => {
    if (!value.trim()) return "This field is required.";
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      return "Enter a valid email address.";
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const nextFieldErrors = {
      email: validateField("email", email),
      password: validateField("password", password),
    };
    setFieldErrors(nextFieldErrors);
    if (Object.values(nextFieldErrors).some(Boolean)) return;
    setLoading(true);

    try {
      const response = await api.post<LoginResponse>("/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));

      const destination = user.role === "doctor"
        ? user.doctor?.approval_status === "approved"
          ? "/doctor/dashboard"
          : "/doctor/profile"
        : user.role === "admin"
          ? "/admin/dashboard"
          : "/patient/dashboard";

      router.push(destination);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Welcome back" description="Sign in to continue to MediBook.">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              const value = e.target.value;
              setEmail(value);
              if (fieldErrors.email) {
                setFieldErrors((previous) => ({ ...previous, email: validateField("email", value) }));
              }
            }}
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, email: validateField("email", e.target.value) }))}
            error={fieldErrors.email}
            required
          />

          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              const value = e.target.value;
              setPassword(value);
              if (fieldErrors.password) {
                setFieldErrors((previous) => ({ ...previous, password: validateField("password", value) }));
              }
            }}
            onBlur={(e) => setFieldErrors((previous) => ({ ...previous, password: validateField("password", e.target.value) }))}
            error={fieldErrors.password}
            required
          />

          <Button type="submit" loading={loading}>
            Sign In
          </Button>

          <p className="pt-1 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link href="/register" className="font-semibold text-teal-700">
              Create account
            </Link>
          </p>
        </form>
    </AuthCard>
  );
}
