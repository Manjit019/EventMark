import { Icon } from "@iconify/react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { cn } from "../../utils/cn";

interface NavItem {
  label: string;
  to: string;
  icon: string;
  activeIcon: string;
  roles?: string[];
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    to: "/",
    icon: "solar:widget-2-linear",
    activeIcon: "solar:widget-2-bold",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Events",
    to: "/events",
    icon: "solar:calendar-linear",
    activeIcon: "solar:calendar-bold",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Participants",
    to: "/participants",
    icon: "solar:users-group-rounded-linear",
    activeIcon: "solar:users-group-rounded-bold",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Scan QR",
    to: "/attendance/scan",
    icon: "solar:qr-code-linear",
    activeIcon: "solar:qr-code-bold",
  },
  {
    label: "Attendance",
    to: "/attendance",
    icon: "solar:clipboard-check-linear",
    activeIcon: "solar:clipboard-check-bold",
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Users",
    to: "/users",
    icon: "solar:user-linear",
    activeIcon: "solar:user-bold",
    roles: ["SUPER_ADMIN"],
  },
];

const OUTER_R = 50;
const GAP = 4;
const PILL_R = OUTER_R - GAP;

export function BottomNav() {
  const { user } = useAuth();

  const visibleItems = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role)),
  );

  return (
    <div
      className={cn(
        "fixed z-40 lg:hidden",
        "left-1/2 -translate-x-1/2",
        "bottom-2",
        "w-fit max-w-[calc(100%-24px)] ",
      )}
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <nav
        style={{ borderRadius: OUTER_R }}
        className={cn(
          "flex items-center",
          "h-15.5",
          "backdrop-blur-3xl bg-white/85",
          "border border-gray-200/70",
          "overflow-hidden",
        )}
      >
        <div
          className="flex items-center w-full h-full"
          style={{ padding: `0 ${GAP}px` }}
        >
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className="relative px-4 flex-1 flex items-center justify-center h-full min-w-0"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div
                      style={{
                        position: "absolute",
                        inset: `${GAP}px 0px`,
                        borderRadius: PILL_R,
                      }}
                    //   className="bg-brand-50"
                    />
                  )}

                  <div className="relative z-10 flex flex-col items-center justify-center gap-1">
                    <Icon
                      icon={isActive ? item.activeIcon : item.icon}
                      width={21}
                      height={21}
                      className={cn(
                        "transition-colors duration-150",
                        isActive ? "text-brand-600" : "text-gray-400",
                      )}
                    />

                    <span
                      className={cn(
                        "text-[8px] font-semibold leading-none truncate max-w-full",
                        "transition-colors duration-150",
                        isActive ? "text-brand-700" : "text-gray-500",
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
