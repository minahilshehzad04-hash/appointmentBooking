import { Bell, CalendarDays, Check, Stethoscope } from "lucide-react";
import Card from "@/components/ui/Card";
import type { Notification } from "@/types";

interface NotificationCardProps {
  notification: Notification;
  markingRead?: boolean;
  onMarkRead: (id: number) => void;
}

function getNotificationIcon(type: string) {
  const normalizedType = type.toLowerCase();
  if (normalizedType.includes("appointment")) return CalendarDays;
  if (normalizedType.includes("doctor")) return Stethoscope;
  return Bell;
}

export default function NotificationCard({
  notification,
  markingRead = false,
  onMarkRead,
}: NotificationCardProps) {
  const Icon = getNotificationIcon(notification.type || "");
  const createdAt = notification.created_at
    ? new Date(notification.created_at).toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";

  return (
    <Card
      className={
        notification.is_read
          ? ""
          : "border-teal-100 bg-gradient-to-r from-teal-50/70 to-white"
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={`shrink-0 rounded-2xl p-3 ${
            notification.is_read
              ? "bg-slate-100 text-slate-500"
              : "bg-teal-100 text-teal-700"
          }`}
        >
          <Icon size={20} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-800">
              {notification.title || "MediBook notification"}
            </h2>
            {!notification.is_read && (
              <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800">
                New
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {notification.message || "You have a new notification."}
          </p>
          {createdAt && (
            <p className="mt-2 text-xs text-slate-400">{createdAt}</p>
          )}
        </div>

        {!notification.is_read && (
          <button
            type="button"
            onClick={() => onMarkRead(notification.id)}
            disabled={markingRead}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
          >
            <Check size={16} />
            <span className="hidden sm:inline">
              {markingRead ? "Saving..." : "Mark read"}
            </span>
          </button>
        )}
      </div>
    </Card>
  );
}
