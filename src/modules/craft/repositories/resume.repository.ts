import connectDB from "@/shared/database/db";
import type { IResume } from "@/shared/models/resume.model";
import Resume from "@/shared/models/resume.model";

import type { ParsedResume } from "../validators/resume.validator";

export class ResumeRepository {
  static async getByUserId(userId: string): Promise<IResume | null> {
    await connectDB();
    return Resume.findOne({ userId }).sort({ updatedAt: -1 }).lean();
  }

  static async upsertResume(
    userId: string,
    params: {
      title: string;
      targetRole: string;
      rawText: string;
      parsedData: ParsedResume;
    }
  ): Promise<IResume> {
    await connectDB();
    return Resume.findOneAndUpdate(
      { userId },
      {
        userId,
        title: params.title,
        targetRole: params.targetRole,
        rawText: params.rawText,
        parsedData: {
          skills: params.parsedData.skills || [],
          experience: params.parsedData.experience || [],
          projects: params.parsedData.projects || [],
          education: params.parsedData.education || [],
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
  }
}
