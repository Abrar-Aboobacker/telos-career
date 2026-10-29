"use client";

import React, { useState } from "react";

import type { ParsedResume } from "../validators/resume.validator";
import { BulletRefinerModal } from "./bullet-refiner-modal";
import { EditorEducationSection } from "./editor-education-section";
import { EditorExperienceSection } from "./editor-experience-section";
import { EditorPersonalInfo } from "./editor-personal-info";
import { EditorProjectsSection } from "./editor-projects-section";
import { EditorSkillsSection } from "./editor-skills-section";
import { ResumeUploadZone } from "./resume-upload-zone";

interface EditorPaneProps {
  data: ParsedResume;
  onChange: (updated: ParsedResume) => void;
  targetRole: string;
}

export function EditorPane({ data, onChange, targetRole }: EditorPaneProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeBullet, setActiveBullet] = useState<{
    expIdx: number;
    bulletIdx: number;
    text: string;
  } | null>(null);

  const openRefiner = (expIdx: number, bulletIdx: number, text: string) => {
    setActiveBullet({ expIdx, bulletIdx, text });
    setModalOpen(true);
  };

  const handleApplyRefinedBullet = (refinedText: string) => {
    if (activeBullet) {
      const newExp = [...data.experience];
      newExp[activeBullet.expIdx].bullets[activeBullet.bulletIdx] = refinedText;
      onChange({ ...data, experience: newExp });
    }
  };

  return (
    <div className="h-full overflow-y-auto pr-2 space-y-4">
      {/* Upload & Ingestion */}
      <ResumeUploadZone onParsed={onChange} targetRole={targetRole} />

      {/* Personal Info */}
      <EditorPersonalInfo
        data={data.personalInfo}
        onChange={(personalInfo) => onChange({ ...data, personalInfo })}
      />

      {/* Experience with Reordering and Google XYZ trigger */}
      <EditorExperienceSection
        experience={data.experience}
        onChange={(experience) => onChange({ ...data, experience })}
        onOpenRefiner={openRefiner}
      />

      {/* Projects */}
      <EditorProjectsSection
        projects={data.projects || []}
        onChange={(projects) => onChange({ ...data, projects })}
      />

      {/* Skills */}
      <EditorSkillsSection
        skills={data.skills}
        onChange={(skills) => onChange({ ...data, skills })}
      />

      {/* Education */}
      <EditorEducationSection
        education={data.education}
        onChange={(education) => onChange({ ...data, education })}
      />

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
