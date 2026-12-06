import { z } from "zod";

export const interviewDifficultySchema = z.enum(["entry", "mid", "senior"]);
export type InterviewDifficulty = z.infer<typeof interviewDifficultySchema>;

export const startInterviewSchema = z.object({
  jobRole: z.string().trim().min(1, "Target job role is required"),
  difficulty: interviewDifficultySchema,
  resumeSummary: z.string().optional(),
});
export type StartInterviewInput = z.infer<typeof startInterviewSchema>;

export const turnPayloadSchema = z.object({
  interviewId: z.string().trim().min(1, "Interview ID is required"),
  candidateResponse: z.string().trim().min(1, "Candidate response cannot be empty"),
});
export type TurnPayloadInput = z.infer<typeof turnPayloadSchema>;

export const interviewTurnItemSchema = z.object({
  role: z.enum(["ai", "candidate"]),
  content: z.string().min(1, "Turn content is required"),
  timestamp: z.date().optional(),
});
export type InterviewTurnItem = z.infer<typeof interviewTurnItemSchema>;

export default startInterviewSchema;

