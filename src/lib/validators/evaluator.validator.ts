import { z } from "zod";

export const starRubricSchema = z.object({
  situation: z.number().min(1).max(10),
  task: z.number().min(1).max(10),
  action: z.number().min(1).max(10),
  result: z.number().min(1).max(10),
});
export type StarRubric = z.infer<typeof starRubricSchema>;

export const impactTagSchema = z.enum(["strong", "needs_work", "neutral"]);
export type ImpactTag = z.infer<typeof impactTagSchema>;

export const annotatedTurnSchema = z.object({
  turnIndex: z.number(),
  feedback: z.string().min(1, "Feedback cannot be empty"),
  impactTag: impactTagSchema,
});
export type AnnotatedTurn = z.infer<typeof annotatedTurnSchema>;

export const starEvaluationSchema = z.object({
  overallScore: z.number().min(1).max(100),
  starRubric: starRubricSchema,
  strengths: z.array(z.string().min(1)).min(1),
  growthAreas: z.array(z.string().min(1)).min(1),
  annotatedTurns: z.array(annotatedTurnSchema),
  summary: z.string().min(1, "Summary is required"),
});
export type StarEvaluationOutput = z.infer<typeof starEvaluationSchema>;

export default starEvaluationSchema;

