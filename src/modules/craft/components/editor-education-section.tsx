"use client";

import React from "react";
import { Input } from "@/shared/components/ui/input";
import { GraduationCap } from "lucide-react";
import { EducationItem } from "../validators/resume.validator";

interface EditorEducationProps {
  education: EducationItem[];
  onChange: (updated: EducationItem[]) => void;
}

export function EditorEducationSection({ education, onChange }: EditorEducationProps) {
  const updateEducation = (
    index: number,
    field: keyof EducationItem,
    value: string
  ) => {
    const list = [...education];
    list[index] = { ...list[index], [field]: value };
    onChange(list);
  };

  return (
    <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-3 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
        <GraduationCap className="h-3.5 w-3.5 text-zinc-100" />
        <span>Education</span>
      </div>
      {education.map((edu, idx) => (
        <div key={idx} className="grid grid-cols-3 gap-2">
          <Input
            value={edu.institution}
            onChange={(e) => updateEducation(idx, "institution", e.target.value)}
            className="h-7 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
            placeholder="Institution"
          />
          <Input
            value={edu.degree}
            onChange={(e) => updateEducation(idx, "degree", e.target.value)}
            className="h-7 text-xs bg-zinc-950 border-zinc-800 text-zinc-100"
            placeholder="Degree"
          />
          <Input
            value={edu.year}
            onChange={(e) => updateEducation(idx, "year", e.target.value)}
            className="h-7 text-xs font-mono bg-zinc-950 border-zinc-800 text-zinc-100"
            placeholder="Year"
          />
        </div>
      ))}
    </div>
  );
}
