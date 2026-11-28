
import Link from "next/link";
import { HeartPulse } from "lucide-react";

interface LogoProps {
  light?: boolean;
}

export default function Logo({ light = false }: LogoProps) {
  return (
    <Link href="/" className="inline-flex items-center gap-2">
      <span className="rounded-xl bg-teal-700 p-2 text-white">
        <HeartPulse size={25} />
      </span>

      <span
        className={`text-2xl font-bold ${
          light ? "text-white" : "text-slate-800"
        }`}
      >
        Medi<span className="text-teal-600">Book</span>
      </span>
    </Link>
  );
}
