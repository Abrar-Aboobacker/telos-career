"use client";

import React, { useState } from "react";
import { ParsedResume } from "../validators/resume.validator";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Sparkles, Plus, Trash2, User, Briefcase, GraduationCap, Wrench } from "lucide-react";
import { BulletRefinerModal } from "./bullet-refiner-modal";

interface EditorPaneProps {
  data: ParsedResume;
  onChange: (updated: ParsedResume) => void;
  targetRole: string;
}

export function EditorPane({ data, onChange, targetRole }: EditorPaneProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeBullet, setActiveBullet] = useState<{ expIdx: number; bulletIdx: number; text: string } | null>(null);

  const updatePersonalInfo = (field: keyof typeof data.personalInfo, value: string) => {
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value },
    });
  };

  const updateExperienceBullet = (expIdx: number, bulletIdx: number, value: string) => {
    const newExp = [...data.experience];
    newExp[expIdx].bullets[bulletIdx] = value;
    onChange({ ...data, experience: newExp });
  };

  const addExperienceBullet = (expIdx: number) => {
    const newExp = [...data.experience];
    newExp[expIdx].bullets.push("Accomplished [goal] as measured by [metric], by implementing [technical action]");
    onChange({ ...data, experience: newExp });
  };

  const removeExperienceBullet = (expIdx: number, bulletIdx: number) => {
    const newExp = [...data.experience];
    newExp[expIdx].bullets.splice(bulletIdx, 1);
    onChange({ ...data, experience: newExp });
  };

  const openRefiner = (expIdx: number, bulletIdx: number, text: string) => {
    setActiveBullet({ expIdx, bulletIdx, text });
    setModalOpen(true);
  };

  const handleApplyRefinedBullet = (refinedText: string) => {
    if (activeBullet) {
      updateExperienceBullet(activeBullet.expIdx, activeBullet.bulletIdx, refinedText);
    }
  };

  return (
    <div className="h-full overflow-y-auto pr-2 space-y-6">
      {/* Personal Info */}
      <div className="p-4 rounded-lg bg-card border border-border space-y-3.5 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          <User className="h-3.5 w-3.5 text-foreground" />
          <span>Contact & Identity</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-muted-foreground">Full Name</label>
            <Input
              value={data.personalInfo.name}
              onChange={(e) => updatePersonalInfo("name", e.target.value)}
              className="h-8 text-xs bg-background"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted-foreground">Email</label>
            <Input
              value={data.personalInfo.email}
              onChange={(e) => updatePersonalInfo("email", e.target.value)}
              className="h-8 text-xs bg-background"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted-foreground">Phone</label>
            <Input
              value={data.personalInfo.phone || ""}
              onChange={(e) => updatePersonalInfo("phone", e.target.value)}
              className="h-8 text-xs bg-background"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted-foreground">LinkedIn</label>
            <Input
              value={data.personalInfo.linkedin || ""}
              onChange={(e) => updatePersonalInfo("linkedin", e.target.value)}
              className="h-8 text-xs bg-background"
            />
          </div>
        </div>
      </div>

      {/* Experience */}
      <div className="p-4 rounded-lg bg-card border border-border space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          <Briefcase className="h-3.5 w-3.5 text-foreground" />
          <span>Professional Experience</span>
        </div>

        {data.experience.map((exp, expIdx) => (
          <div key={expIdx} className="p-3 rounded-md bg-background border border-border/80 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Input
                value={exp.role}
                placeholder="Role Title"
                onChange={(e) => {
                  const newExp = [...data.experience];
                  newExp[expIdx].role = e.target.value;
                  onChange({ ...data, experience: newExp });
                }}
                className="h-7 text-xs font-semibold"
              />
              <Input
                value={exp.company}
                placeholder="Company Name"
                onChange={(e) => {
                  const newExp = [...data.experience];
                  newExp[expIdx].company = e.target.value;
                  onChange({ ...data, experience: newExp });
                }}
                className="h-7 text-xs"
              />
              <Input
                value={exp.duration}
                placeholder="2022 - Present"
                onChange={(e) => {
                  const newExp = [...data.experience];
                  newExp[expIdx].duration = e.target.value;
                  onChange({ ...data, experience: newExp });
                }}
                className="h-7 text-xs font-mono"
              />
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
                    onChange={(e) => updateExperienceBullet(expIdx, bIdx, e.target.value)}
                    className="flex-1 text-xs p-2 rounded bg-card border border-border resize-none focus:outline-none focus:border-foreground"
                  />
                  <div className="flex flex-col gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openRefiner(expIdx, bIdx, bullet)}
                      title="Refine with Google XYZ AI"
                      className="h-7 w-7 p-0 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/20"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExperienceBullet(expIdx, bIdx)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"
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
                onClick={() => addExperienceBullet(expIdx)}
                className="h-7 text-[11px] border-dashed border-border text-muted-foreground hover:text-foreground w-full"
              >
                <Plus className="mr-1 h-3 w-3" /> Add Bullet Point
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div className="p-4 rounded-lg bg-card border border-border space-y-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          <Wrench className="h-3.5 w-3.5 text-foreground" />
          <span>Technical Skills</span>
        </div>
        <textarea
          rows={3}
          value={data.skills.join(", ")}
          onChange={(e) => {
            const list = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
            onChange({ ...data, skills: list });
          }}
          placeholder="TypeScript, Next.js, Node.js, MongoDB..."
          className="w-full text-xs p-2 rounded bg-background border border-border resize-none focus:outline-none"
        />
      </div>

      {/* Education */}
      <div className="p-4 rounded-lg bg-card border border-border space-y-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          <GraduationCap className="h-3.5 w-3.5 text-foreground" />
          <span>Education</span>
        </div>
        {data.education.map((edu, idx) => (
          <div key={idx} className="grid grid-cols-3 gap-2">
            <Input
              value={edu.institution}
              onChange={(e) => {
                const newEdu = [...data.education];
                newEdu[idx].institution = e.target.value;
                onChange({ ...data, education: newEdu });
              }}
              className="h-7 text-xs"
              placeholder="Institution"
            />
            <Input
              value={edu.degree}
              onChange={(e) => {
                const newEdu = [...data.education];
                newEdu[idx].degree = e.target.value;
                onChange({ ...data, education: newEdu });
              }}
              className="h-7 text-xs"
              placeholder="Degree"
            />
            <Input
              value={edu.year}
              onChange={(e) => {
                const newEdu = [...data.education];
                newEdu[idx].year = e.target.value;
                onChange({ ...data, education: newEdu });
              }}
              className="h-7 text-xs font-mono"
              placeholder="Year"
            />
          </div>
        ))}
      </div>

      {/* Refiner Modal */}
      {activeBullet && (
        <BulletRefinerModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          originalBullet={activeBullet.text}
          targetRole={targetRole}
          contextSkills={data.skills}
          onApply={handleApplyRefinedBullet}
        />
      )}
    </div>
  );
}

export default EditorPane;
