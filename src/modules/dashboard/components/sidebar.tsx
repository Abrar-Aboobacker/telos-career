"use client";

import {
  Compass,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  Mic,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { apiClient } from "@/shared/lib/api-client";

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
    name: "Skill Gap & Roadmap",
    badge: "Analyzer",
    href: "/dashboard/delta",
    icon: Compass,
  },
  {
    name: "Resume & Cover Letter",
    badge: "Studio",
    href: "/dashboard/craft",
    icon: FileText,
  },
  {
    name: "AI Mock Interview",
    badge: "Voice Sim",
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
    <aside className="w-64 border-r border-border bg-sidebar flex flex-col shrink-0 min-h-screen transition-colors">
      <div className="h-14 px-5 flex items-center border-b border-border gap-2.5">
        <div className="h-6 w-6 rounded bg-primary flex items-center justify-center text-primary-foreground">
          <Layers className="h-3.5 w-3.5" />
        </div>
        <Link href="/dashboard" className="flex items-center gap-1.5">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Telos<span className="text-muted-foreground">Career</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        <div className="px-2 py-1.5 text-[10px] font-semibold text-muted-foreground tracking-wider uppercase">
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
                  ? "bg-secondary text-foreground border border-border"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${isActive ? "text-foreground" : "text-muted-foreground"}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border text-muted-foreground font-mono">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="p-2 rounded-md bg-card border border-border flex items-center justify-between">
          <div className="min-w-0 pr-2">
            <p className="text-xs font-medium text-foreground truncate">
              {user?.name || "Candidate"}
            </p>
            <p className="text-[10px] text-muted-foreground font-mono truncate">
              {user?.targetRole || user?.email || "Engineering Track"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
