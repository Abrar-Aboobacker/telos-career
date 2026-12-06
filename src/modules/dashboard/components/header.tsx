"use client";

import { ThemeToggle } from "@/shared/components/theme-toggle";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export function DashboardHeader({
  title = "Telemetry Overview",
  subtitle = "Continuous assessment, skill gap mapping & interview simulations",
}: HeaderProps) {
  return (
    <header className="h-14 border-b border-border px-6 flex items-center justify-between bg-background/80 backdrop-blur sticky top-0 z-10 transition-colors">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-xs font-semibold text-foreground tracking-tight">
            {title}
          </h1>
          <p className="text-[11px] text-muted-foreground hidden sm:block">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}
