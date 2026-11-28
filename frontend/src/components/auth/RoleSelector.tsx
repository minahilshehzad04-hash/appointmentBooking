
import { UserRound, Stethoscope } from "lucide-react";

type Role = "patient" | "doctor";

interface RoleSelectorProps {
  value: Role;
  onChange: (role: Role) => void;
}

export default function RoleSelector({
  value,
  onChange,
}: RoleSelectorProps) {
  const roles = [
    {
      value: "patient" as const,
      title: "Patient",
      description: "Book appointments",
      icon: UserRound,
    },
    {
      value: "doctor" as const,
      title: "Doctor",
      description: "Provide consultations",
      icon: Stethoscope,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {roles.map((role) => {
        const Icon = role.icon;
        const selected = value === role.value;

        return (
          <button
            key={role.value}
            type="button"
            onClick={() => onChange(role.value)}
            className={`rounded-xl border px-2 py-1 text-center shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              selected
                ? "border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50 text-teal-800 ring-2 ring-teal-100"
                : "border-slate-200/80 bg-white text-slate-600 hover:border-teal-100"
            }`}
          >
            <Icon className="mx-auto" size={19} />
            <span className="font-semibold">{role.title}</span>
            <p className="text-[11px]">{role.description}</p>
          </button>
        );
      })}
    </div>
  );
}




