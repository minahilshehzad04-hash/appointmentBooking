"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  UserRound,
  Clock,
  Settings,
  Bell,
  Stethoscope,
} from "lucide-react";

type Role = "admin" | "doctor" | "patient";

interface SidebarProps {
  role: Role;
  onNavigate?: () => void;
}

const navigation = {
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Doctors", href: "/admin/doctors", icon: Stethoscope },
    { label: "Patients", href: "/admin/patients", icon: Users },
    { label: "Appointments", href: "/admin/appointments", icon: CalendarDays },
    { label: "Notifications", href: "/admin/notifications", icon: Bell },
  ],
  doctor: [
    { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
    { label: "Appointments", href: "/doctor/appointments", icon: CalendarDays },
    { label: "Notifications", href: "/doctor/notifications", icon: Bell },
    { label: "Availability", href: "/doctor/availability", icon: Clock },
    { label: "Profile", href: "/doctor/profile", icon: UserRound },
  ],
  patient: [
    { label: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard },
    { label: "Find Doctors", href: "/patient/doctors", icon: Stethoscope },
    { label: "Appointments", href: "/patient/appointments", icon: CalendarDays },
    { label: "Notifications", href: "/patient/notifications", icon: Bell },
    { label: "Profile", href: "/patient/profile", icon: UserRound },
  ],
};

function SidebarContent({ role, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white p-4">
      <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
        {role} menu
      </p>

      <nav className="space-y-1">
        {navigation[role].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-teal-700"
              }`}
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <Settings size={18} className="text-slate-500" />
          <span className="text-sm text-slate-600">MediBook</span>
        </div>
      </div>
    </aside>
  );
}

export default function Sidebar(props: SidebarProps) {
  return (
    <Suspense
      fallback={
        <aside
          aria-hidden="true"
          className="h-full w-64 border-r border-slate-200 bg-white"
        />
      }
    >
      <SidebarContent {...props} />
    </Suspense>
  );
}
