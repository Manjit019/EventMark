import {  useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { cn } from "../../utils/cn";
import { Icon } from "@iconify/react";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  roles?: string[];
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    to: "/",
    icon: <Icon icon="solar:widget-2-linear" width={20} />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Events",
    to: "/events",
    icon: <Icon icon="solar:calendar-linear" width={20} />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Participants",
    to: "/participants",
    icon: <Icon icon="solar:users-group-rounded-linear" width={20} />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Scan QR",
    to: "/attendance/scan",
    icon: <Icon icon="solar:qr-code-linear" width={20} />,
  },
  {
    label: "Attendance",
    to: "/attendance",
    icon: <Icon icon="solar:clipboard-check-linear" width={20} />,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Users",
    to: "/users",
    icon: <Icon icon="solar:user-linear" width={20} />,
    roles: ["SUPER_ADMIN"],
  },
];

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", String(collapsed));
  }, [collapsed]);

  const visibleItems = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role)),
  );

  async function handleLogout() {
    await logout();
    navigate("/login");
  }



  return (
    <>
      {/* Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between border-b border-gray-100 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <Icon
            icon="solar:qr-code-bold-duotone"
            width={24}
            className="text-brand-600"
          />
          <span className="text-sm font-semibold text-brand-500">
            EventMark
          </span>
        </div>
       
        {/* User Profile & Logout */}
        <div className="border-t border-gray-100 p-3">
          {/* <div
            className={cn(
              "mb-2 flex items-center rounded-md py-2",
              collapsed ? "justify-center px-0" : "gap-3 px-2",
            )}
            title={collapsed ? user?.name : undefined}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-xs font-semibold text-brand-700">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {user?.name}
                </p>
                <p className="truncate text-[10px] text-gray-400 bg-brand-100/30 w-fit px-1.5 py-0.5 rounded-xl">
                  {user?.role.replace("_", " ")}
                </p>
              </div>
            
          </div> */}

          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center py-2.5 text-sm text-gray-500 transition-colors hover:bg-red-100  bg-red-50 p-2.5 rounded-full cursor-pointer" ,
            )}
          >
            <Icon
              icon="solar:logout-2-linear"
              width={20}
              className="shrink-0 rotate-180"
              color="red"
            />
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-gray-100 bg-white transition-all duration-300 ease-in-out",
          collapsed ? "w-18" : "w-56",
          "hidden lg:flex",
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "hidden h-14 items-center border-b border-gray-100 lg:flex",
            collapsed ? "justify-center px-2" : "gap-2.5 px-5",
          )}
        >
          <Icon
            icon="solar:qr-code-bold-duotone"
            width={25}
            className="shrink-0 text-brand-600"
          />

          {!collapsed && (
            <span className="whitespace-nowrap text-sm font-semibold text-brand-500">
              EventMark
            </span>
          )}
        </div>

        {/* Collapse Toggle */}
        <div
          className={cn(
            "hidden lg:flex border-b border-gray-100 py-2",
            collapsed ? "justify-center px-2" : "justify-end px-3",
          )}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon
              icon={
                collapsed
                  ? "solar:alt-arrow-right-linear"
                  : "solar:alt-arrow-left-linear"
              }
              width={19}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              // onClick={closeMobile}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  "group flex items-center rounded-md py-2.5 text-sm transition-all duration-200",
                  collapsed ? "justify-center px-0" : "gap-3 px-3",
                  isActive
                    ? "bg-brand-50 text-brand-700 font-medium"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                )
              }
            >
              <span className="flex shrink-0 items-center justify-center">
                {item.icon}
              </span>

              {!collapsed && (
                <span className="truncate whitespace-nowrap">{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-gray-100 p-3">
          <div
            className={cn(
              "mb-2 flex items-center rounded-md py-2",
              collapsed ? "justify-center px-0" : "gap-3 px-2",
            )}
            title={collapsed ? user?.name : undefined}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-xs font-semibold text-brand-700">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {user?.name}
                </p>
                <p className="truncate text-[10px] text-gray-400 bg-brand-100/30 w-fit px-1.5 py-0.5 rounded-xl">
                  {user?.role.replace("_", " ")}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            title={collapsed ? "Sign out" : undefined}
            className={cn(
              "flex w-full items-center rounded-md py-2.5 text-sm text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700",
              collapsed ? "justify-center px-0" : "gap-3 px-3",
            )}
          >
            <Icon
              icon="solar:logout-2-linear"
              width={20}
              className="shrink-0"
            />

            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
