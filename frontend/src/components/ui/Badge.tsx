export type BadgeStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled"
  | "approved"
  | "available"
  | "booked";

interface BadgeProps {
  status: BadgeStatus;
  children?: React.ReactNode;
}

const styles: Record<BadgeStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  accepted: "bg-blue-50 text-blue-700",
  rejected: "bg-red-50 text-red-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-slate-100 text-slate-600",
  approved: "bg-green-50 text-green-700",
  available: "bg-green-50 text-green-700",
  booked: "bg-purple-50 text-purple-700",
};

export default function Badge({ status, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {children || status}
    </span>
  );
}
