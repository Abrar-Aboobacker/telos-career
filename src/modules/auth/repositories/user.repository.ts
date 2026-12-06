import connectDB from "@/shared/database/db";
import type { IUser } from "@/shared/models/user.model";
import User from "@/shared/models/user.model";

export class UserRepository {
  static async findByEmail(email: string): Promise<IUser | null> {
    await connectDB();
    return User.findOne({ email: email.toLowerCase() });
  }

  static async findById(id: string): Promise<IUser | null> {
    await connectDB();
    return User.findById(id);
  }

  static async findProfileById(id: string): Promise<Pick<IUser, "_id" | "name" | "email" | "role" | "targetRole" | "createdAt" | "updatedAt"> | null> {
    await connectDB();
    return User.findById(id).select("-passwordHash -refreshTokenHash").lean();
  }

  static async create(userData: {
    name: string;
    email: string;
    passwordHash: string;
    role?: "user" | "admin";
    targetRole?: string;
  }): Promise<IUser> {
    await connectDB();
    return User.create({
      ...userData,
      email: userData.email.toLowerCase(),
      role: userData.role || "user",
    });
  }

  static async updateRefreshTokenHash(userId: string, hash: string | null): Promise<void> {
    await connectDB();
    if (hash) {
      await User.findByIdAndUpdate(userId, { refreshTokenHash: hash });
    } else {
      await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
    }
  }
}
