/**
 * Standard API response envelope shape
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Authenticated user session payload decoded from JWT / Auth state
 */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  targetRole?: string;
}

/**
 * Token payload structure for jose SignJWT / jwtVerify
 */
export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: "user" | "admin";
  targetRole?: string;
  [key: string]: unknown;
}
