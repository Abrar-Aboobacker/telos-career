# Architecture & Modularity Standards (Feature-Module System)

1. **200-Line Ceiling**: Every file must stay strictly under 200 lines.
   - Pages (`src/app/**/page.tsx`) act strictly as thin layout shells (<60-80 lines) that mount module containers.
   - Route handlers (`src/app/api/**/route.ts`) only parse HTTP requests, validate via Zod, and delegate to the module Service layer (<40-60 lines).
   - Zero business or database logic inside `src/app/`.

2. **Feature-Module Directory Architecture**:
   - `src/modules/<feature>/` (e.g., `auth`, `delta`, `craft`, `sim`, `dashboard`):
     - `repositories/`: Database Query Layer (encapsulates all Mongoose queries, `.lean()`, projections, aggregations).
     - `services/`: Domain business logic and Gemini AI orchestration.
     - `components/`: Pure presentational UI components.
     - `containers/`: Smart client/server containers connecting UI with actions/hooks.
     - `validators/`: Zod input/output validation schemas.
     - `types/`: Domain-specific TypeScript types and DTOs.
   - `src/shared/`:
     - `components/ui/`: Reusable Shadcn UI primitives.
     - `database/`: Cached singleton Mongoose connection (`db.ts`).
     - `models/`: Mongoose schema models (`user.model.ts`, `resume.model.ts`, etc.).
     - `lib/`: Universal helpers (`tokens.ts`, `api-client.ts`, `utils.ts`).
     - `types/`: Global shared interfaces (`ApiResponse<T>`, `SessionUser`).

3. **Database Query Layer (Lean Repository Pattern)**:
   - All Mongoose calls (`find`, `findById`, `create`, `updateOne`, `aggregate`) MUST go through a Repository class/module.
   - Never import Mongoose models directly into Route Handlers or Page views.
   - Always apply `.lean()` on read-only queries for optimal memory and throughput.

4. **Type Safety & Single Source of Truth (Zero Duplication & Single Canonical Location)**:
   - Zero `any` types. Export inferred Zod types (`z.infer<typeof schema>`).
   - Use `@/` path alias pointing to `src/`.
   - **STRICT ANTI-DUPLICATION RULE (SINGLE CANONICAL LOCATION)**:
     - Every utility, service, model, component, or helper MUST exist in **EXACTLY ONE place**.
     - **NEVER create duplicate shim, wrapper, or re-export bridge files** (e.g. creating a file in `src/lib/` and re-exporting it in `src/shared/lib/`, or vice versa).
     - Universal utilities, mathematical helpers, tokens, database connections, models, and shared UI primitives live ONLY in `src/shared/` (e.g. `src/shared/lib/vector-math.ts`).
     - Feature-specific business logic, AI orchestration, repositories, and UI live ONLY in `src/modules/<feature>/`.
     - `src/app/` is strictly for thin routing and page mounting shells.
     - Never create legacy root folders (`src/lib/`, `src/components/`, `src/types/`). All utilities and components must be placed directly into their single canonical directory (`src/shared/` or `src/modules/<feature>/`).
     - When a utility is shared, place it directly in `src/shared/lib/` and import it directly via `@/shared/lib/...`. Never create a duplicate copy or re-export bridge in another directory.