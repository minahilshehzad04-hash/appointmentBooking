import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

export default function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
      <section className="mx-auto w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_16px_-8px_rgba(15,23,42,0.16)] sm:p-6">
        <header className="mb-5 text-center">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{description}</p>
        </header>
        {children}
      </section>
    </main>
  );
}
