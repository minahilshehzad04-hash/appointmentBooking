
import { ReactNode } from "react";
import Logo from "@/components/common/Logo";
import { HeartPulse } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-slate-50 md:grid-cols-2">
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <Logo />
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            {title}
          </h1>

          <p className="mt-2 text-slate-500">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>
      </section>

      <section className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-teal-700 to-teal-950 p-12 text-white md:flex">
        <div className="max-w-lg">
          <div className="mb-8 inline-flex rounded-2xl bg-white/15 p-5">
            <HeartPulse size={45} />
          </div>

          <h2 className="text-4xl font-bold leading-tight">
            Your health journey starts here.
          </h2>

          <p className="mt-5 text-lg leading-8 text-teal-100">
            Manage appointments, connect with trusted healthcare
            professionals, and make your healthcare experience easier
            with MediBook.
          </p>

          <div className="mt-10 rounded-2xl border border-white/20 bg-white/10 p-6">
            <p className="text-lg font-semibold">
              One platform. Three roles.
            </p>

            <div className="mt-5 space-y-3 text-sm text-teal-50">
              <p>✓ Patients can book appointments.</p>
              <p>✓ Doctors can manage schedules.</p>
              <p>✓ Admins can manage the platform.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
