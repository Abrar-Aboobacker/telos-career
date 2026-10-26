"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import {
  LayoutDashboard,
  Compass,
  FileText,
  Mic,
  LogOut,
  Layers,
} from "lucide-react";

interface SidebarProps {
  user?: {
    name?: string;
    email?: string;
    targetRole?: string;
  };
}

const navItems = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "TelosDelta",
    badge: "Skill Gap",
    href: "/dashboard/delta",
    icon: Compass,
  },
  {
    name: "TelosCraft",
    badge: "ATS Studio",
    href: "/dashboard/craft",
    icon: FileText,
  },
  {
    name: "TelosSim",
    badge: "Mock Interview",
    href: "/dashboard/sim",
    icon: Mic,
  },
];

export function DashboardSidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await apiClient("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-64 border-r border-zinc-800/80 bg-zinc-950 flex flex-col shrink-0 min-h-screen">
      <div className="h-14 px-5 flex items-center border-b border-zinc-800/80 gap-2.5">
        <div className="h-6 w-6 rounded bg-zinc-100 flex items-center justify-center text-zinc-950">
          <Layers className="h-3.5 w-3.5" />
        </div>
        <Link href="/dashboard" className="flex items-center gap-1.5">
          <span className="text-sm font-semibold tracking-tight text-zinc-100">
            Telos<span className="text-zinc-500">Career</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        <div className="px-2 py-1.5 text-[10px] font-semibold text-zinc-500 tracking-wider uppercase">
          Platform
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-medium transition-colors ${
                isActive
                  ? "bg-zinc-800/70 text-zinc-100 border border-zinc-700/60"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${isActive ? "text-zinc-100" : "text-zinc-400"}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-800/80">
        <div className="p-2 rounded-md bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between">
          <div className="min-w-0 pr-2">
            <p className="text-xs font-medium text-zinc-200 truncate">
              {user?.name || "Candidate"}
            </p>
            <p className="text-[10px] text-zinc-500 font-mono truncate">
              {user?.targetRole || user?.email || "Engineering Track"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
