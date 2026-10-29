import type { Document, Model, Types } from "mongoose";
import mongoose, { Schema } from "mongoose";

export interface ICoverLetter extends Document {
  userId: Types.ObjectId;
  companyName: string;
  targetRole?: string;
  jobDescription?: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const CoverLetterSchema = new Schema<ICoverLetter>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      trim: true,
    },
    jobDescription: {
      type: String,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CoverLetter: Model<ICoverLetter> =
  (mongoose.models.CoverLetter as Model<ICoverLetter> | undefined) ||
  mongoose.model<ICoverLetter>("CoverLetter", CoverLetterSchema);

export default CoverLetter;
