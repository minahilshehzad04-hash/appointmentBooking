
import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  loading?: boolean;
  variant?: "primary" | "secondary";
}

export default function Button({
  children,
  loading = false,
  disabled,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60
      ${variant === "primary" ? "bg-teal-700 text-white hover:bg-teal-800" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}
      ${className}`}
      {...props}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}
