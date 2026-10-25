# TelosCareer Global Rules
- **Stack**: Next.js (App Router), TypeScript (`strict: true`), Tailwind CSS, Shadcn UI, MongoDB Atlas (Mongoose), Zod, `jose` (Auth), `@google/genai`.
- **Hard Limit**: NO `.ts` or `.tsx` file may exceed 200 lines. Extract sub-components, hooks, and helpers into modular directories immediately.
- **No Hallucinated Imports**: Only use installed packages. Use `@/` path aliases.
- **Response Style**: Output concise code only. Skip conversational filler, tutorials, and markdown restatements of unchanged code.
- **Context Routing**: Read `.ai/00-context-map.md` to see which domain `.md` file to reference before generating code.
- **API Error Shape**: All route handlers return `{ error: string }` on failure. Status codes: `400` validation, `401` unauthenticated, `403` forbidden, `404` not found, `500` server error.
- **AI Model**: Use `@google/genai` with model `gemini-2.0-flash`. Prefer streaming (`generateContentStream`) for chat/interview turns; use non-streaming (`generateContent`) for one-shot analysis (resume scoring, roadmap generation).
- **Env Vars**: Prefix all secrets with `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `GEMINI_API_KEY`. Never access `process.env` outside `src/lib/` — create typed getters there.