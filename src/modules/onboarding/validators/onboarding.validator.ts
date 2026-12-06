import { z } from "zod";

export const careerQuizAnswersSchema = z.object({
  q1: z.string().min(1, "Please answer question 1"),
  q2: z.string().min(1, "Please answer question 2"),
  q3: z.string().min(1, "Please answer question 3"),
  q4: z.string().min(1, "Please answer question 4"),
  q5: z.string().min(1, "Please answer question 5"),
});

export type CareerQuizAnswers = z.infer<typeof careerQuizAnswersSchema>;

export const careerRecommendationSchema = z.object({
  primaryRole: z.string().min(1),
  matchScore: z.number().min(0).max(100),
  rationale: z.string().min(1),
  coreSkills: z.array(z.string()).min(1),
  startingFocus: z.string().min(1),
  alternativeRoles: z.array(
    z.object({
      role: z.string(),
      matchScore: z.number(),
    })
  ),
});

export type CareerRecommendation = z.infer<typeof careerRecommendationSchema>;

export const completeOnboardingSchema = z.object({
  persona: z.enum(["student", "professional"]),
  targetRole: z.string().min(1, "Target role is required"),
  experienceLevel: z.enum(["fresher", "1-3yrs", "3-5yrs", "5+yrs"]).optional(),
  discoveryAnswers: z.record(z.string(), z.string()).optional(),
  resumeId: z.string().optional(),
});

export type CompleteOnboardingInput = z.infer<typeof completeOnboardingSchema>;

