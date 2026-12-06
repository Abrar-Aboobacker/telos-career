import { z } from "zod";

export const coverLetterInputSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(1, "Company name is required"),
  jobDescription: z
    .string()
    .trim()
    .min(20, "Job description should be at least 20 characters long"),
  targetRole: z
    .string()
    .trim()
    .optional(),
  resumeData: z
    .record(z.string(), z.unknown())
    .optional(),
});

export type CoverLetterInput = z.infer<typeof coverLetterInputSchema>;
