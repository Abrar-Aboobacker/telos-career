import { z } from "zod";

export const weeklySprintSchema = z.object({
  week: z.number().int().min(1).max(4),
  focus: z.string().min(1, "Sprint focus area is required"),
  deliverable: z.string().min(1, "Concrete deliverable is required"),
  keyConcepts: z
    .array(z.string().min(1))
    .min(1, "At least one key concept is required"),
  estimatedHours: z
    .number()
    .positive("Estimated hours must be greater than zero"),
});

export type WeeklySprint = z.infer<typeof weeklySprintSchema>;

export const roadmapOutputSchema = z.object({
  weeklySprints: z
    .array(weeklySprintSchema)
    .length(4, "Roadmap must contain strictly 4 weekly sprints"),
});

export type RoadmapOutput = z.infer<typeof roadmapOutputSchema>;

export default roadmapOutputSchema;

