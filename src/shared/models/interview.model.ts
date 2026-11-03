import type { Document, Model, Types } from "mongoose";
import mongoose, { Schema } from "mongoose";

export interface IInterviewTurn {
  role: "ai" | "candidate";
  content: string;
  timestamp: Date;
}

export interface IStarRubric {
  situation: number;
  task: number;
  action: number;
  result: number;
}

export interface IMockInterview extends Document {
  userId: Types.ObjectId;
  jobRole: string;
  difficulty?: "entry" | "mid" | "senior";
  status: "active" | "completed";
  turns: IInterviewTurn[];
  overallScore?: number;
  starRubric?: IStarRubric;
  feedbackSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TurnSchema = new Schema<IInterviewTurn>(
  {
    role: {
      type: String,
      enum: ["ai", "candidate"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const StarRubricSchema = new Schema<IStarRubric>(
  {
    situation: { type: Number, min: 0, max: 100 },
    task: { type: Number, min: 0, max: 100 },
    action: { type: Number, min: 0, max: 100 },
    result: { type: Number, min: 0, max: 100 },
  },
  { _id: false }
);

const MockInterviewSchema = new Schema<IMockInterview>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    jobRole: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["entry", "mid", "senior"],
      default: "senior",
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
    turns: {
      type: [TurnSchema],
      default: [],
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    starRubric: {
      type: StarRubricSchema,
    },
    feedbackSummary: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const MockInterview: Model<IMockInterview> =
  (mongoose.models.MockInterview as Model<IMockInterview> | undefined) ||
  mongoose.model<IMockInterview>("MockInterview", MockInterviewSchema);

export default MockInterview;
