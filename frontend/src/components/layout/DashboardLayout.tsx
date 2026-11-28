"use client";

import type { ReactNode } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";

type Role = "admin" | "doctor" | "patient";

interface DashboardLayoutProps {
  role: Role;
  children: ReactNode;
}

export default function DashboardLayout({
  role,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="flex min-h-[calc(100vh-4rem)]">
        <div className="sticky top-16 hidden h-[calc(100vh-4rem)] md:block">
          <Sidebar role={role} />
        </div>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
