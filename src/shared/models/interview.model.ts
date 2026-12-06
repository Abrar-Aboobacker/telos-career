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

export interface IAnnotatedTurn {
  turnIndex: number;
  feedback: string;
  impactTag: "strong" | "needs_work" | "neutral";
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
  strengths?: string[];
  growthAreas?: string[];
  annotatedTurns?: IAnnotatedTurn[];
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

const AnnotatedTurnSchema = new Schema<IAnnotatedTurn>(
  {
    turnIndex: { type: Number, required: true },
    feedback: { type: String, required: true },
    impactTag: {
      type: String,
      enum: ["strong", "needs_work", "neutral"],
      required: true,
    },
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
    strengths: {
      type: [String],
      default: [],
    },
    growthAreas: {
      type: [String],
      default: [],
    },
    annotatedTurns: {
      type: [AnnotatedTurnSchema],
      default: [],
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
