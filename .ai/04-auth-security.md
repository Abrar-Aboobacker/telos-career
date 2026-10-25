# Auth & Edge Security Spec
- **Library**: Use `jose` (`SignJWT`, `jwtVerify`) instead of `jsonwebtoken` for Next.js Edge Middleware compatibility. Use `bcryptjs` for hashing[cite: 36].
- **Tokens**:
  - `accessToken`: 15m expiry, signed with `JWT_ACCESS_SECRET`.
  - `refreshToken`: 7d expiry, signed with `JWT_REFRESH_SECRET`, bcrypt-hashed into `user.refreshTokenHash`[cite: 27, 29].
- **Cookies**: Set via `next/headers` `cookies()` -> `httpOnly: true`, `sameSite: 'strict'`, `secure: process.env.NODE_ENV === 'production'`, `path: '/'`[cite: 36].
- **Client Fetch (`src/lib/api-client.ts`)**: On `401`, call `POST /api/auth/refresh` once and replay the original request; if refresh fails, redirect to `/login`[cite: 31, 33].