"use client";

import React from "react";
import { GraduationCap } from "lucide-react";

import { Input } from "@/shared/components/ui/input";

import type { EducationItem } from "../validators/resume.validator";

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
    <div className="p-4 rounded-lg bg-card border border-border space-y-3 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
        <GraduationCap className="h-3.5 w-3.5 text-foreground" />
        <span>Education</span>
      </div>
      {education.map((edu, idx) => (
        <div key={idx} className="grid grid-cols-3 gap-2">
          <Input
            value={edu.institution}
            onChange={(e) => updateEducation(idx, "institution", e.target.value)}
            className="h-7 text-xs bg-background border-border text-foreground"
            placeholder="Institution"
          />
          <Input
            value={edu.degree}
            onChange={(e) => updateEducation(idx, "degree", e.target.value)}
            className="h-7 text-xs bg-background border-border text-foreground"
            placeholder="Degree"
          />
          <Input
            value={edu.year}
            onChange={(e) => updateEducation(idx, "year", e.target.value)}
            className="h-7 text-xs font-mono bg-background border-border text-foreground"
            placeholder="Year"
          />
        </div>
      ))}
    </div>
  );
}
