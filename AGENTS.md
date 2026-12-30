# AGENTS.md

## Stack

- SvelteKit 3 + Svelte 5 (runes, SSR)
- TypeScript (strict)
- Tailwind CSS
- tailwind-merge
- Zod
- BetterAuth
- Drizzle ORM
- pnpm

---

> **Note:** Code examples are simplified for illustration. Refer to the actual codebase for real implementations.

## Directory Structure

```
/src
  /routes
    /login                     # Auth route (page, load, action)
    /+page.svelte              # Main page
    /+page.server.ts           # Server load and form actions
  /components
    /shared                    # Reusable UI (Button, Input, Card)
    /[feature]                 # Feature-specific components
  /hooks                       # Client-side state logic (*.svelte.ts)
  /services                    # Business logic (validation, authorization, transforms)
  /repositories                # Data access layer (Drizzle queries)
  /schemas                     # Zod validation schemas
  /auth                        # BetterAuth configuration
  /db                          # Drizzle schema + migrations
  /lib                         # Shared helpers (cn, action runner)
  /utils                       # Pure helper functions
  /types                       # Shared TypeScript type definitions
```

---

## Architecture Overview

```
Component
  ↓ (submits to)
Route Action or Load (entry point)
  ↓ (delegates to)
Service (business logic)
  ↓ (queries via)
Repository (data access)
  ↓ (executes via)
Database (Drizzle)
```

### Layer Responsibilities

| Layer           | Responsibility                            | Server/Client |
| --------------- | ----------------------------------------- | ------------- |
| `/components`   | UI rendering, event handlers              | Client        |
| `/hooks`        | Client-side state (runes)                 | Client        |
| `/routes`       | Loads, form actions, input validation     | Server        |
| `/services`     | Business logic, authorization, transforms | Server        |
| `/repositories` | Data access (Drizzle queries)             | Server        |
| `/schemas`      | Zod validation schemas                    | Both          |
| `/db`           | Drizzle schema, migrations                | Server        |

---

## Boundary Rules

### 1. Server-First Pattern

```
Component → Route Action → Service → Repository → Database
```

- Components call route actions (`+page.server.ts`) for mutations, never services or repositories directly
- Route actions are thin: validate input, call service, return result
- Services contain business logic, no direct database access
- Repositories contain Drizzle queries, no business logic

### 2. Route Actions = Entry Points

Form actions handle input validation and delegate to services.

```typescript
// routes/user/+page.server.ts
import { fail } from "@sveltejs/kit";
import { createUser } from "@/services/user";
import { createUserSchema } from "@/schemas/user";

export const actions = {
  createUser: async ({ request }) => {
    const data = await request.formData();
    const parsed = createUserSchema.safeParse(Object.fromEntries(data));
    if (!parsed.success) return fail(400, { error: "Invalid input" });
    return createUser(parsed.data);
  },
};
```

**Rule:** Route actions are thin. No business logic here — just validation and delegation.

### 3. Service Layer = Business Logic

Services contain all business rules, authorization checks, and data transformations.

```typescript
// services/user.ts
import { findUserByEmail, insertUser } from "@/repositories/user";
import type { CreateUserInput } from "@/schemas/user";

export const createUser = async (data: CreateUserInput) => {
  const existing = await findUserByEmail(data.email);
  if (existing) {
    throw new Error("User already exists");
  }

  // Business logic: normalize email, set defaults, etc.
  const normalizedEmail = data.email.toLowerCase();

  return insertUser({ ...data, email: normalizedEmail });
};
```

**Rule:** Services call repositories, never Drizzle directly.

### 4. Repository Layer = Data Access

Repositories wrap Drizzle queries. No business logic, no authorization.

```typescript
// repositories/user.ts
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const findUserByEmail = async (email: string) => {
  return db.query.users.findFirst({ where: eq(users.email, email) });
};

export const insertUser = async (data: typeof users.$inferInsert) => {
  return db.insert(users).values(data).returning();
};
```

**Rule:** One concern per repository method. Complex queries can be composed.

### 5. Component Layer = UI Only

Components handle rendering and user interaction. They submit forms to route actions and use hooks for client-side state.

```svelte
<!-- components/user/CreateUserForm.svelte -->
<script lang="ts">
  import { enhance } from "$app/forms";

  let isPending = $state(false);
</script>

<form
  method="POST"
  {@attach enhance(() => {
    isPending = true;
    return async ({ update }) => {
      try {
        await update();
      } finally {
        isPending = false;
      }
    };
  })}
>
  <button type="submit" disabled={isPending}>Create</button>
</form>
```

**Rule:** Components never import from `/services` or `/repositories`.

### 6. Hooks Layer = Client-Side State

Hooks manage client-side state that doesn't belong in route loads: form state, optimistic updates, UI state.

```typescript
// hooks/useOptimisticTodos.svelte.ts
export const useOptimisticTodos = (initial: Todo[]) => {
  let todos = $state(initial);

  return {
    get todos() {
      return todos;
    },
    add: (todo: Todo) => {
      todos = [...todos, todo];
    },
  };
};
```

**Rule:** Hooks are for client-side concerns only. Server state goes through route actions → services.

### 7. Schema Layer = Validation

Schemas define validation rules used by both route actions and client forms.

```typescript
// schemas/user.ts
import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
```

**Rule:** Export both schema and inferred type. Route actions use schema for validation, components use type for form handling.

---

## Naming Conventions

| Item             | Convention                   | Example                        |
| ---------------- | ---------------------------- | ------------------------------ |
| Components       | PascalCase                   | `CreateUserForm.svelte`        |
| Hook files       | camelCase, `use` prefix      | `useOptimisticTodos.svelte.ts` |
| Service files    | camelCase, singular resource | `user.ts`                      |
| Repository files | camelCase, plural resource   | `users.ts`                     |
| Schema files     | camelCase, resource name     | `user.ts`                      |
| Action files     | camelCase, verb + resource   | `createUser.ts`                |
| Type files       | camelCase                    | `user.ts`                      |
| Utility files    | camelCase                    | `formatCurrency.ts`            |

---

## TypeScript

- Strict mode, no `any`, no `unknown` escape hatches
- Use `import type` for type-only imports
- Props: destructure `$props()` with inline types
- Interfaces for data shapes, type aliases for props/unions
- Path alias `@/*` → `./src/*`
- Export types from `/types` or co-located in schema files

---

## Imports Order

```typescript
// 1. External packages
import { onMount } from "svelte";
import { eq } from "drizzle-orm";

// 2. @/ alias imports
import { db } from "@/db";
import { createUserSchema } from "@/schemas/user";

// 3. Relative imports
import Button from "./Button.svelte";
```

---

## Styling

- Tailwind CSS utility classes only
- No inline styles, no CSS modules
- Responsive: `sm:` / `md:` / `lg:` breakpoints
- Use `tailwind-merge` for conditional classes when complex
- Prefer native HTML elements + Tailwind over component libraries

---

## Adding New Features

### New Feature (e.g., products)

1. Create `/db/schema/product.ts` — Drizzle schema
2. Create `/schemas/product.ts` — Zod validation
3. Create `/repositories/products.ts` — data access
4. Create `/services/product.ts` — business logic
5. Add `load`/`actions` in `/routes/+page.server.ts`
6. Create `/components/products/*.svelte` — UI components
7. Run `pnpm db:generate` to update migrations

---

## What This File Can't Cover

This file defines conventions. For edge cases:

1. **Domain logic** — complex business rules go in `/services`, document in code comments
2. **State management** — server state via loads/actions, UI state via runes hooks, local state via `$state`
3. **Error boundaries** — add `+error.svelte` as needed per route
4. **Performance** — memoization, code splitting per use case
5. **Accessibility** — follow WCAG basics, add ARIA as needed
6. **Migration** — when refactoring, keep old + new parallel until tests pass

**Rule of thumb:** If you're unsure, check existing code in the same directory. Conventions are enforced by example, not by exhaustive documentation.
