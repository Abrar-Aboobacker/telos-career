import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IMissingSkill {
  skill: string;
  tier: "baseline" | "differentiator";
  rationale: string;
  miniProject: string;
  interviewPitch: string;
}

export interface IWeeklySprint {
  week: number;
  focus: string;
  deliverable: string;
}

export interface IRoadmap extends Document {
  userId: Types.ObjectId;
  targetRole: string;
  matchPercentage: number;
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
    rationale: { type: String, required: true },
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
  mongoose.models.Roadmap || mongoose.model<IRoadmap>("Roadmap", RoadmapSchema);

export default Roadmap;
