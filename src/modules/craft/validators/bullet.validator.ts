import { z } from "zod";

export const bulletInputSchema = z.object({
  originalBullet: z
    .string()
    .trim()
    .min(5, "Original bullet must be at least 5 characters long"),
  targetRole: z
    .string()
    .trim()
    .default("Full Stack AI Engineer"),
  contextSkills: z
    .array(z.string().trim())
    .default([]),
});

export const xyzBreakdownSchema = z.object({
  accomplished: z.string().describe("X: What was accomplished / the outcome"),
  measured_by: z.string().describe("Y: Metric or qualitative benchmark"),
  action: z.string().describe("Z: The technical action or methodology taken"),
});

export const suggestionItemSchema = z.object({
  type: z.enum(["metric_driven", "technical_leadership", "architecture_scale"]),
  bullet: z.string().describe("The revised bullet point following the Google XYZ formula"),
  xyz_breakdown: xyzBreakdownSchema,
});

export const refinedBulletOutputSchema = z.object({
  analysis: z.string().describe("Brief diagnosis of why the original bullet was weak"),
  suggestions: z.array(suggestionItemSchema).length(3),
});

export type BulletInput = z.infer<typeof bulletInputSchema>;
export type XYZBreakdown = z.infer<typeof xyzBreakdownSchema>;
export type SuggestionItem = z.infer<typeof suggestionItemSchema>;
export type RefinedBulletOutput = z.infer<typeof refinedBulletOutputSchema>;
