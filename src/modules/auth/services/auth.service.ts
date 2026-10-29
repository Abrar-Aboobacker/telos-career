import bcrypt from "bcryptjs";

import {
  clearAuthCookies,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "@/shared/lib/tokens";

import { UserRepository } from "../repositories/user.repository";
import type { LoginInput,RegisterInput } from "../validators/auth.validator";

export class AuthService {
  static async register(input: RegisterInput) {
    const existing = await UserRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await UserRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: "user",
      targetRole: input.targetRole,
    });

    const userId = user._id.toString();
    const accessToken = await signAccessToken({ userId, email: user.email, role: user.role });
    const refreshToken = await signRefreshToken({ userId });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await UserRepository.updateRefreshTokenHash(userId, refreshTokenHash);
    await setAuthCookies(accessToken, refreshToken);

    return {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
      targetRole: user.targetRole,
    };
  }

  static async login(input: LoginInput) {
    const user = await UserRepository.findByEmail(input.email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new Error("Invalid email or password");
    }

    const userId = user._id.toString();
    const accessToken = await signAccessToken({ userId, email: user.email, role: user.role });
    const refreshToken = await signRefreshToken({ userId });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await UserRepository.updateRefreshTokenHash(userId, refreshTokenHash);
    await setAuthCookies(accessToken, refreshToken);

    return {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
      targetRole: user.targetRole,
    };
  }

  static async refresh(rawRefreshToken: string | undefined) {
    if (!rawRefreshToken) {
      throw new Error("Refresh token is missing");
    }

    const payload = await verifyRefreshToken(rawRefreshToken);
    if (!payload?.userId) {
      await clearAuthCookies();
      throw new Error("Invalid or expired refresh token");
    }

    const user = await UserRepository.findById(payload.userId);
    if (!user || !user.refreshTokenHash) {
      await clearAuthCookies();
      throw new Error("Session revoked or not found");
    }

    const isMatch = await bcrypt.compare(rawRefreshToken, user.refreshTokenHash);
    if (!isMatch) {
      await UserRepository.updateRefreshTokenHash(user._id.toString(), null);
      await clearAuthCookies();
      throw new Error("Refresh token mismatch");
    }

    const userId = user._id.toString();
    const newAccessToken = await signAccessToken({ userId, email: user.email, role: user.role });
    const newRefreshToken = await signRefreshToken({ userId });

    const newHash = await bcrypt.hash(newRefreshToken, 10);
    await UserRepository.updateRefreshTokenHash(userId, newHash);
    await setAuthCookies(newAccessToken, newRefreshToken);

    return { success: true };
  }

  static async logout(rawRefreshToken: string | undefined) {
    if (rawRefreshToken) {
      const payload = await verifyRefreshToken(rawRefreshToken);
      if (payload?.userId) {
        await UserRepository.updateRefreshTokenHash(payload.userId, null);
      }
    }
    await clearAuthCookies();
  }
}
