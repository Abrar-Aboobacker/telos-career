import type { Document, Model, Types } from "mongoose";
import mongoose, { Schema } from "mongoose";

export interface IMissingSkill {
  skill: string;
  tier: "baseline" | "differentiator";
  rationale?: string;
  whyCrucial?: string;
  miniProject: string;
  interviewPitch: string;
}

export interface IWeeklySprint {
  week: number;
  focus: string;
  deliverable: string;
  keyConcepts?: string[];
  estimatedHours?: number;
}

export interface IRoadmap extends Document {
  userId: Types.ObjectId;
  targetRole: string;
  matchPercentage: number;
  matchedSkills?: string[];
  missingSkills: IMissingSkill[];
  weeklySprints: IWeeklySprint[];
  createdAt: Date;
  updatedAt: Date;
}

const MissingSkillSchema = new Schema<IMissingSkill>(
  {
    skill: { type: String, required: true },
    tier: {
      type: String,
      enum: ["baseline", "differentiator"],
      required: true,
    },
    rationale: { type: String, default: "" },
    whyCrucial: { type: String, default: "" },
    miniProject: { type: String, required: true },
    interviewPitch: { type: String, required: true },
  },
  { _id: false }
);

const WeeklySprintSchema = new Schema<IWeeklySprint>(
  {
    week: { type: Number, required: true },
    focus: { type: String, required: true },
    deliverable: { type: String, required: true },
    keyConcepts: { type: [String], default: [] },
    estimatedHours: { type: Number },
  },
  { _id: false }
);

const RoadmapSchema = new Schema<IRoadmap>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    matchPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [MissingSkillSchema],
      default: [],
    },
    weeklySprints: {
      type: [WeeklySprintSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Roadmap: Model<IRoadmap> =
  (mongoose.models.Roadmap as Model<IRoadmap> | undefined) ||
  mongoose.model<IRoadmap>("Roadmap", RoadmapSchema);

export default Roadmap;
