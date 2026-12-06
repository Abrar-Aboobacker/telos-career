import type { Document, Model, Types } from "mongoose";
import mongoose, { Schema } from "mongoose";

export interface IExperience {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface IEducation {
  institution: string;
  degree: string;
  year: string;
}

export interface IProject {
  name: string;
  role?: string;
  duration?: string;
  description: string;
  bullets?: string[];
  technologies?: string[];
  link?: string;
}

export interface IParsedData {
  skills: string[];
  experience: IExperience[];
  projects?: IProject[];
  education: IEducation[];
}

export interface IResume extends Document {
  userId: Types.ObjectId;
  title: string;
  targetRole: string;
  rawText: string;
  parsedData: IParsedData;
  atsScore?: number;
  embeddingVector?: number[];
  createdAt: Date;
  updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    company: { type: String, required: true },
    role: { type: String, required: true },
    duration: { type: String, required: true },
    bullets: { type: [String], default: [] },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    role: { type: String },
    duration: { type: String },
    description: { type: String, default: "" },
    bullets: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    link: { type: String },
  },
  { _id: false }
);

const EducationSchema = new Schema<IEducation>(
  {
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    year: { type: String, required: true },
  },
  { _id: false }
);

const ParsedDataSchema = new Schema<IParsedData>(
  {
    skills: { type: [String], default: [] },
    experience: { type: [ExperienceSchema], default: [] },
    projects: { type: [ProjectSchema], default: [] },
    education: { type: [EducationSchema], default: [] },
  },
  { _id: false }
);

const ResumeSchema = new Schema<IResume>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    rawText: {
      type: String,
      required: true,
    },
    parsedData: {
      type: ParsedDataSchema,
      required: true,
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    embeddingVector: {
      type: [Number],
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Resume: Model<IResume> =
  (mongoose.models.Resume as Model<IResume> | undefined) ||
  mongoose.model<IResume>("Resume", ResumeSchema);

export default Resume;
