import type { ReactNode } from "react";
import { CalendarDays, ClipboardList, Clock, UserRound } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge, { type BadgeStatus } from "@/components/ui/Badge";

interface AppointmentCardProps {
  personName: string;
  personSubtitle?: string;
  date: string;
  startTime: string;
  endTime?: string;
  reason?: string;
  status: BadgeStatus;
  actions?: ReactNode;
}

export default function AppointmentCard({
  personName,
  personSubtitle,
  date,
  startTime,
  endTime,
  reason,
  status,
  actions,
}: AppointmentCardProps) {
  return (
    <Card>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex min-w-[200px] flex-1 items-center gap-3">
            <span className="shrink-0 rounded-xl bg-teal-50 p-2.5 text-teal-700">
              <UserRound size={19} />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-bold text-slate-800">{personName}</h2>
              {personSubtitle && (
                <p className="truncate text-sm text-teal-700">{personSubtitle}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
            <CalendarDays className="text-teal-700" size={17} />
            <span>{date}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
            <Clock className="text-teal-700" size={17} />
            <span>{endTime ? `${startTime} – ${endTime}` : startTime}</span>
          </div>

          <div className="flex min-w-[150px] flex-1 items-center gap-2 text-sm text-slate-700">
            <ClipboardList className="shrink-0 text-teal-700" size={17} />
            <span className="truncate" title={reason || "Not provided"}>
              {reason || "Not provided"}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 pt-3 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
          <Badge status={status} />
          {actions}
        </div>
      </div>
    </Card>
  );
}
