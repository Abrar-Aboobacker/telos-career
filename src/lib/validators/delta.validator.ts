import { z } from "zod";

export const skillTierSchema = z.enum(["baseline", "differentiator"]);
export type SkillTier = z.infer<typeof skillTierSchema>;

export const missingSkillItemSchema = z.object({
  skill: z.string().min(1, "Skill name cannot be empty"),
  tier: skillTierSchema,
  whyCrucial: z.string().min(1, "Rationale is required"),
  miniProject: z.string().min(1, "Mini project is required"),
  interviewPitch: z.string().min(1, "Interview pitch is required"),
});
export type MissingSkillItem = z.infer<typeof missingSkillItemSchema>;

export const gapAnalysisSchema = z.object({
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(missingSkillItemSchema),
});
export type GapAnalysisOutput = z.infer<typeof gapAnalysisSchema>;

export default gapAnalysisSchema;

