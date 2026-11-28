
import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function Input({
  label,
  error,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        {...props}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-white px-4 py-3
        text-sm outline-none transition focus:border-teal-600
        focus:ring-2 focus:ring-teal-100
        ${error ? "border-red-400" : "border-slate-200"}
        ${className}`}
      />

      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
