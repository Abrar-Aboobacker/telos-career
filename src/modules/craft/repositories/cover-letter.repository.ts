import connectDB from "@/shared/database/db";
import CoverLetter, { ICoverLetter } from "@/shared/models/cover-letter.model";

export class CoverLetterRepository {
  static async create(params: {
    userId: string;
    companyName: string;
    targetRole?: string;
    jobDescription?: string;
    content: string;
  }): Promise<ICoverLetter> {
    await connectDB();
    const doc = await CoverLetter.create(params);
    return doc.toObject();
  }

  static async getByUserId(userId: string): Promise<ICoverLetter[]> {
    await connectDB();
    return CoverLetter.find({ userId }).sort({ createdAt: -1 }).lean();
  }
}
