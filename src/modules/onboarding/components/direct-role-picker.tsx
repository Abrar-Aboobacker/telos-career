"use client";

import React, { useState } from "react";

import { Button } from "@/shared/components/ui/button";

interface DirectRolePickerProps {
  onConfirmRole: (role: string) => void;
  onSwitchToQuiz: () => void;
}

const POPULAR_STUDENT_ROLES = [
  "Full-Stack Web & AI Developer",
  "Backend Systems Engineer",
  "Frontend React Architect",
  "Cloud DevOps Engineer",
  "Data & AI Systems Engineer",
];

export function DirectRolePicker({
  onConfirmRole,
  onSwitchToQuiz,
}: DirectRolePickerProps) {
  const [manualRole, setManualRole] = useState("");

  return (
    <div className="w-full max-w-lg mx-auto space-y-5">
      <div className="text-center space-y-1.5">
        <h2 className="text-xl font-bold text-foreground">Select Your Target Tech Role</h2>
        <p className="text-xs text-muted-foreground">
          Since you already know your path, enter or pick your desired position.
        </p>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          placeholder="e.g. Full-Stack AI Engineer"
          value={manualRole}
          onChange={(e) => setManualRole(e.target.value)}
          className="w-full h-10 px-3.5 rounded-lg border border-border bg-background text-foreground text-sm font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />

        <div className="flex flex-wrap gap-1.5 pt-1">
          {POPULAR_STUDENT_ROLES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setManualRole(r)}
              className="text-[11px] font-mono px-2.5 py-1 rounded-md border border-border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button variant="ghost" size="sm" onClick={onSwitchToQuiz} className="text-xs">
          Take Career Quiz Instead
        </Button>
        <Button
          size="sm"
          disabled={!manualRole.trim()}
          onClick={() => onConfirmRole(manualRole.trim())}
          className="text-xs font-mono font-medium"
        >
          Confirm Role
        </Button>
      </div>
    </div>
  );
}
