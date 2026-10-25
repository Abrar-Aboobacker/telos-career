# Architecture & Modularity Standards
1. **200-Line Ceiling**: Every file must stay under 200 lines.
   - Pages (`src/app/**/page.tsx`) act as thin layout shells (<80 lines) that compose feature components from `src/components/`.
   - Route handlers (`src/app/api/**/route.ts`) only parse requests and return responses; put heavy logic in `src/lib/services/`.
2. **Directory Map**:
   - `src/lib/db.ts`: Singleton cached Mongoose connection.
   - `src/lib/models/`: Mongoose schemas (`user.model.ts`, `resume.model.ts`, `interview.model.ts`, `roadmap.model.ts`).
   - `src/lib/validators/`: Zod schemas (`*.validator.ts`).
   - `src/lib/auth/`: `jose` token helpers & cookie utilities.
   - `src/lib/services/`: Heavy business logic called by route handlers (e.g. `resume.service.ts`, `roadmap.service.ts`, `interview.service.ts`).
   - `src/lib/api-client.ts`: Client-side fetch wrapper with 401 → refresh → replay logic.
   - `src/components/dashboard/`: Modular feature UI.
3. **Type Safety**: Zero `any` types. Export inferred Zod types (`z.infer<typeof schema>`) for DTOs.