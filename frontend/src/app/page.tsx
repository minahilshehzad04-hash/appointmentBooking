
import Link from "next/link";
import Card from "@/components/ui/Card";
import {
  CalendarDays,
  Clock3,
  ShieldCheck,
  Stethoscope,
  ArrowRight,
  HeartPulse,
  UserRound,
} from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Easy Appointment Booking",
    description: "Find doctors and book appointments at a convenient time.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Doctors",
    description: "Connect with doctors after their credentials are approved.",
  },
  {
    icon: Clock3,
    title: "Flexible Scheduling",
    description: "Explore available time slots and manage your appointments.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <nav className="flex items-center justify-between border-b border-slate-100 px-6 py-5 md:px-16">
        <Link href="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-teal-700 p-2 text-white">
            <HeartPulse size={25} />
          </div>
          <span className="text-2xl font-bold text-slate-800">
            Medi<span className="text-teal-700">Book</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="grid items-center gap-12 px-6 py-20 md:grid-cols-2 md:px-16 md:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800">
            <ShieldCheck size={17} />
            Healthcare made simpler
          </span>

          <h1 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-6xl">
            Your Health,
            <br />
            Our <span className="text-teal-700">Priority.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-500">
            Find trusted doctors, explore available schedules, and book your
            medical appointments — all in one place.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-7 py-4 font-semibold text-white shadow-lg shadow-teal-700/20 hover:bg-teal-800"
            >
              Book an Appointment
              <ArrowRight size={19} />
            </Link>

            <Link
              href="/login"
              className="rounded-xl border border-slate-200 px-7 py-4 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign In
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <ShieldCheck className="text-teal-700" size={18} />
              Secure platform
            </span>
            <span className="flex items-center gap-2">
              <Clock3 className="text-teal-700" size={18} />
              Convenient scheduling
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-5 rounded-[3rem] bg-teal-50" />

          <div className="relative rounded-[2.5rem] bg-gradient-to-br from-teal-700 to-teal-950 p-8 text-white shadow-2xl md:p-12">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-teal-100">Welcome to</p>
                <h2 className="mt-1 text-3xl font-bold">MediBook</h2>
              </div>
              <div className="rounded-2xl bg-white/15 p-4">
                <Stethoscope size={35} />
              </div>
            </div>

            <div className="mt-12 rounded-2xl bg-white p-6 text-slate-800">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-teal-100 p-3 text-teal-800">
                  <UserRound size={25} />
                </div>
                <div>
                  <p className="font-bold">Your healthcare journey</p>
                  <p className="text-sm text-slate-500">
                    Starts with one appointment
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  "Find your preferred doctor",
                  "Choose an available time slot",
                  "Receive appointment confirmation",
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-slate-600">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-8 text-center text-sm text-teal-100">
              Better access to healthcare, made simple.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-6 py-20 md:px-16">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="font-semibold text-teal-700">WHY MEDIBOOK?</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
              Healthcare at your fingertips
            </h2>
            <p className="mt-4 text-slate-500">
              Everything you need to manage your medical appointments.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Card
                  key={feature.title}
                  className="p-8 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="inline-flex rounded-xl bg-teal-50 p-4 text-teal-700">
                    <Icon size={28} />
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-slate-800">
                    {feature.title}
                  </h3>
                  <p className="mt-3 leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 px-6 py-8 text-center text-sm text-slate-500">
        © 2026 MediBook. All rights reserved.
      </footer>
    </main>
  );
}

