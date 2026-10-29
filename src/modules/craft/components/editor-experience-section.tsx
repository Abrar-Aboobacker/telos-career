"use client";

import React from "react";
import { Briefcase, ChevronDown,ChevronUp, Plus, Sparkles, Trash2 } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

import type { ExperienceItem } from "../validators/resume.validator";

interface EditorExperienceProps {
  experience: ExperienceItem[];
  onChange: (updated: ExperienceItem[]) => void;
  onOpenRefiner: (expIdx: number, bulletIdx: number, text: string) => void;
}

export function EditorExperienceSection({
  experience,
  onChange,
  onOpenRefiner,
}: EditorExperienceProps) {
  const moveItem = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= experience.length) return;
    const items = [...experience];
    const [moved] = items.splice(index, 1);
    items.splice(targetIdx, 0, moved);
    onChange(items);
  };

  const updateField = (index: number, field: keyof ExperienceItem, value: unknown) => {
    const items = [...experience];
    items[index] = { ...items[index], [field]: value };
    onChange(items);
  };

  const updateBullet = (expIdx: number, bIdx: number, text: string) => {
    const items = [...experience];
    items[expIdx].bullets[bIdx] = text;
    onChange(items);
  };

  const addBullet = (expIdx: number) => {
    const items = [...experience];
    items[expIdx].bullets.push(
      "Accomplished [goal] as measured by [metric], by implementing [action]"
    );
    onChange(items);
  };

  const removeBullet = (expIdx: number, bIdx: number) => {
    const items = [...experience];
    items[expIdx].bullets.splice(bIdx, 1);
    onChange(items);
  };

  return (
    <div className="p-4 rounded-lg bg-card border border-border space-y-4 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          <Briefcase className="h-3.5 w-3.5 text-foreground" />
          <span>Professional Experience</span>
        </div>
      </div>

      {experience.map((exp, expIdx) => (
        <div key={expIdx} className="p-3.5 rounded-md bg-muted/30 border border-border space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 gap-2 flex-1">
              <Input
                value={exp.role}
                placeholder="Role Title"
                onChange={(e) => updateField(expIdx, "role", e.target.value)}
                className="h-7 text-xs font-semibold bg-background border-border text-foreground"
              />
              <Input
                value={exp.company}
                placeholder="Company Name"
                onChange={(e) => updateField(expIdx, "company", e.target.value)}
                className="h-7 text-xs bg-background border-border text-foreground"
              />
              <Input
                value={exp.duration}
                placeholder="2022 - Present"
                onChange={(e) => updateField(expIdx, "duration", e.target.value)}
                className="h-7 text-xs font-mono bg-background border-border text-foreground"
              />
            </div>

            {/* Reorder controls */}
            <div className="flex items-center gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={expIdx === 0}
                onClick={() => moveItem(expIdx, -1)}
                title="Move Experience Up"
                className="h-7 w-6 p-0 text-muted-foreground hover:text-foreground"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={expIdx === experience.length - 1}
                onClick={() => moveItem(expIdx, 1)}
                title="Move Experience Down"
                className="h-7 w-6 p-0 text-muted-foreground hover:text-foreground"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono text-muted-foreground uppercase">
              Bullet Points (Click ✨ to Quantify with AI)
            </label>
            {exp.bullets.map((bullet, bIdx) => (
              <div key={bIdx} className="flex items-start gap-1.5 group">
                <span className="text-muted-foreground mt-1.5 text-xs">•</span>
                <textarea
                  rows={2}
                  value={bullet}
                  onChange={(e) => updateBullet(expIdx, bIdx, e.target.value)}
                  className="flex-1 text-xs p-2 rounded bg-background border border-border text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <div className="flex flex-col gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenRefiner(expIdx, bIdx, bullet)}
                    title="Refine with Google XYZ Formula"
                    className="h-7 w-7 p-0 text-foreground bg-muted hover:bg-muted/80 border border-border"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeBullet(expIdx, bIdx)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addBullet(expIdx)}
              className="h-7 text-[11px] border-dashed border-border text-muted-foreground hover:text-foreground hover:bg-muted w-full"
            >
              <Plus className="mr-1 h-3 w-3" /> Add Bullet Point
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
