"use client";

import { useEffect, useState } from "react";

export type UserRole = "admin" | "doctor" | "patient";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export default function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser) as AuthUser);
      } catch {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
      }
    }

    setLoading(false);
  }, []);

  const logout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setUser(null);
  };

  return {
    user,
    loading,
    isAuthenticated: !!user,
    logout,
  };
}