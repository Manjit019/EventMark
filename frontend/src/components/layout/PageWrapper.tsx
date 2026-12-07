import { useState } from "react";
import type { ReactNode } from "react";

import { Sidebar } from "./Sidebar";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { cn } from "../../utils/cn";
import { BottomNav } from "./BottomNav";

export function PageWrapper({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("sidebar-collapsed") === "true";
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <BottomNav />

      <main
        className={cn(
          "min-h-screen pt-14 lg:pt-0 transition-all duration-300 pb-40 md:pb-10",
          collapsed ? "lg:ml-18" : "lg:ml-56",
        )}
      >
        <div className="mx-auto max-w-6xl px-6 py-8">
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
