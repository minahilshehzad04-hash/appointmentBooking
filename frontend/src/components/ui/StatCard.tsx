import type { LucideIcon } from "lucide-react";
import Card from "@/components/ui/Card";

type StatTone = "teal" | "amber" | "green" | "blue" | "rose" | "slate";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: StatTone;
  description?: string;
  active?: boolean;
  onClick?: () => void;
}

const tones: Record<StatTone, string> = {
  teal: "bg-teal-50 text-teal-700",
  amber: "bg-amber-50 text-amber-600",
  green: "bg-green-50 text-green-600",
  blue: "bg-blue-50 text-blue-700",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-500",
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "teal",
  description,
  active = false,
  onClick,
}: StatCardProps) {
  return (
    <Card
      interactive={Boolean(onClick)}
      onClick={onClick}
      className={active ? "border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50 ring-2 ring-teal-100" : ""}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800">{value}</p>
          {description && <p className="mt-1 text-xs text-slate-400">{description}</p>}
        </div>
        <span className={`shrink-0 rounded-xl p-2.5 ${tones[tone]}`}>
          <Icon size={20} />
        </span>
      </div>
    </Card>
  );
}
