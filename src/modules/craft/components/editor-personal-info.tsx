"use client";

import React from "react";
import { Input } from "@/shared/components/ui/input";
import { User } from "lucide-react";
import { PersonalInfo } from "../validators/resume.validator";

interface EditorPersonalInfoProps {
  data: PersonalInfo;
  onChange: (updated: PersonalInfo) => void;
}

export function EditorPersonalInfo({ data, onChange }: EditorPersonalInfoProps) {
  const updateField = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-3.5 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
        <User className="h-3.5 w-3.5 text-zinc-100" />
        <span>Contact & Identity</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-[11px] text-zinc-400 font-mono">Full Name</label>
          <Input
            value={data.name}
            onChange={(e) => updateField("name", e.target.value)}
            className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 font-mono">Email</label>
          <Input
            value={data.email}
            onChange={(e) => updateField("email", e.target.value)}
            className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 font-mono">Phone</label>
          <Input
            value={data.phone || ""}
            onChange={(e) => updateField("phone", e.target.value)}
            className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
          />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 font-mono">LinkedIn</label>
          <Input
            value={data.linkedin || ""}
            onChange={(e) => updateField("linkedin", e.target.value)}
            className="h-8 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
          />
        </div>
      </div>
    </div>
  );
}
