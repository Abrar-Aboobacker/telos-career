"use client";

import React from "react";
import { FolderGit2, Plus, Trash2 } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

import type { ProjectItem } from "../validators/resume.validator";

interface EditorProjectsProps {
  projects: ProjectItem[];
  onChange: (updated: ProjectItem[]) => void;
}

export function EditorProjectsSection({ projects, onChange }: EditorProjectsProps) {
  const updateProject = (index: number, field: keyof ProjectItem, value: unknown) => {
    const list = [...projects];
    list[index] = { ...list[index], [field]: value };
    onChange(list);
  };

  const addProject = () => {
    onChange([
      ...projects,
      {
        name: "Enterprise Microservice Platform",
        description: "Built event-driven backend service processing 10k req/sec with Redis caching.",
        bullets: ["Reduced query latency by 45% using optimized aggregation pipelines."],
        technologies: ["Node.js", "Redis", "Docker"],
      },
    ]);
  };

  const removeProject = (index: number) => {
    const list = [...projects];
    list.splice(index, 1);
    onChange(list);
  };

  return (
    <div className="p-4 rounded-lg bg-card border border-border space-y-3.5 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono">
          <FolderGit2 className="h-3.5 w-3.5 text-foreground" />
          <span>Projects</span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addProject}
          className="h-6 text-[10px] border-border text-muted-foreground hover:text-foreground bg-background"
        >
          <Plus className="mr-1 h-3 w-3" /> Add Project
        </Button>
      </div>

      {projects.map((proj, idx) => (
        <div key={idx} className="p-3 rounded-md bg-muted/30 border border-border space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Input
              value={proj.name}
              placeholder="Project Title"
              onChange={(e) => updateProject(idx, "name", e.target.value)}
              className="h-7 text-xs font-semibold bg-background border-border text-foreground flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeProject(idx)}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
          <textarea
            rows={2}
            value={proj.description}
            placeholder="Project architectural overview and key metrics..."
            onChange={(e) => updateProject(idx, "description", e.target.value)}
            className="w-full text-xs p-2 rounded bg-background border border-border text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      ))}
    </div>
  );
}
