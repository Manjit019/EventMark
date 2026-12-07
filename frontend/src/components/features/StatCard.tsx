import { Icon } from "@iconify/react";
import { cn } from "../../utils/cn";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color?: "blue" | "green" | "amber" | "red";
}

const colors = {
  blue: { bg: "bg-blue-50", icon: "text-blue-500" },
  green: { bg: "bg-green-50", icon: "text-green-500" },
  amber: { bg: "bg-amber-50", icon: "text-amber-500" },
  red: { bg: "bg-red-50", icon: "text-red-500" },
};

export function StatCard({
  label,
  value,
  icon,
  color = "blue",
}: StatCardProps) {
  const c = colors[color];
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4">
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          c.bg,
        )}
      >
        <Icon icon={icon} className={cn("h-5 w-5", c.icon)} />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
