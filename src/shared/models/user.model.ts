import type { Document, Model} from "mongoose";
import mongoose, { Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  targetRole?: string;
  persona?: "student" | "professional";
  experienceLevel?: "fresher" | "1-3yrs" | "3-5yrs" | "5+yrs";
  onboardingCompleted?: boolean;
  discoveryAnswers?: Record<string, string>;
  refreshTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    targetRole: {
      type: String,
      trim: true,
    },
    persona: {
      type: String,
      enum: ["student", "professional"],
    },
    experienceLevel: {
      type: String,
      enum: ["fresher", "1-3yrs", "3-5yrs", "5+yrs"],
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    discoveryAnswers: {
      type: Map,
      of: String,
    },
    refreshTokenHash: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser> | undefined) ||
  mongoose.model<IUser>("User", UserSchema);

export default User;
