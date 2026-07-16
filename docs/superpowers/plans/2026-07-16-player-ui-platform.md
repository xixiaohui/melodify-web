# Player UI Platform — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a web platform where users drag-and-drop to create music player UIs, output JSON DSL, and publish/browse themes in a marketplace.

**Architecture:** Single Next.js 15 App Router application with three internal packages (dsl, db, ui). The DSL Engine is the pure-TypeScript core. Builder, Marketplace, and API routes sit on top, sharing Prisma models and UI components.

**Tech Stack:** Next.js 15, TypeScript (strict), Tailwind CSS v4, shadcn/ui, dnd-kit, Zustand, Zod, Prisma, PostgreSQL (remote), NextAuth.js v5

## Global Constraints

- JSON Schema version: `"1.0.0"`
- Max nodes per DSL: ≤ 20
- Max nesting depth: ≤ 5
- Unrecognized components: ignored (not crashed)
- Missing fields: fallback to defaults
- Expression engine: no eval, whitelist-only field access
- Auth guards on all mutation endpoints
- Owner-only mutations on themes
- Platform fee: 30% (configurable via `PLATFORM_FEE_RATE` env)
- All packages use ESM
- npm as package manager

---

## Phase 0: Project Scaffolding (Tasks 1–4)

---

### Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`

**Interfaces:**
- Consumes: nothing (project root)
- Produces: working `npm run dev` that shows a blank page

- [ ] **Step 1: Create Next.js app**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias --use-npm
```

- [ ] **Step 2: Verify it runs**

```bash
npm run dev
```

Open http://localhost:3000 — should show the default Next.js welcome page.

- [ ] **Step 3: Clean up defaults**

Delete the default page content in `src/app/page.tsx`, replace with a minimal placeholder:

```tsx
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-2xl font-bold">Melodify</h1>
    </main>
  )
}
```

- [ ] **Step 4: Install core dependencies**

```bash
npm install zustand zod @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities @prisma/client next-auth@beta @auth/prisma-adapter
npm install -D prisma @types/node
```

- [ ] **Step 5: Initialize shadcn/ui**

```bash
npx shadcn@latest init -d
```

Select: TypeScript, Tailwind CSS v4, Neutral base color, CSS variables yes.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js project with dependencies"
```

---

### Task 2: Setup Internal Packages (dsl, db, ui)

**Files:**
- Create: `packages/dsl/package.json`, `packages/dsl/tsconfig.json`
- Create: `packages/db/package.json`, `packages/db/tsconfig.json`
- Create: `packages/ui/package.json`, `packages/ui/tsconfig.json`

**Interfaces:**
- Consumes: Task 1 (root package.json)
- Produces: Three packages resolvable via npm workspaces; `@melodify/dsl`, `@melodify/db`, `@melodify/ui`

- [ ] **Step 1: Configure npm workspaces**

Edit root `package.json`, add `workspaces` field:

```json
"workspaces": [
  "packages/*"
]
```

- [ ] **Step 2: Create packages/dsl/package.json**

```json
{
  "name": "@melodify/dsl",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "zod": "^3.23.0"
  }
}
```

- [ ] **Step 3: Create packages/dsl/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Create packages/db/package.json**

```json
{
  "name": "@melodify/db",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "@prisma/client": "^6.0.0"
  }
}
```

- [ ] **Step 5: Create packages/db/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 6: Create packages/ui/package.json**

```json
{
  "name": "@melodify/ui",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts"
}
```

- [ ] **Step 7: Create packages/ui/tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 8: Create placeholder src/index.ts for each package**

```bash
mkdir -p packages/dsl/src packages/db/src packages/ui/src
echo "export {}" > packages/dsl/src/index.ts
echo "export {}" > packages/db/src/index.ts
echo "export {}" > packages/ui/src/index.ts
```

- [ ] **Step 9: Run npm install to link workspaces**

```bash
npm install
```

- [ ] **Step 10: Commit**

```bash
git add -A && git commit -m "chore: setup internal packages (dsl, db, ui)"
```

---

### Task 3: Setup Prisma, Environment, and Database Connection

**Files:**
- Create: `prisma/schema.prisma`, `packages/db/src/index.ts`, `.env.example`

**Interfaces:**
- Consumes: Task 2 (package setup)
- Produces: `prisma` CLI working, `@melodify/db` exports singleton PrismaClient

- [ ] **Step 1: Write .env.example**

```env
# PostgreSQL
DATABASE_URL="postgresql://user:password@host:5432/melodify"

# NextAuth
AUTH_SECRET="generate-with: npx auth secret"
AUTH_URL="http://localhost:3000"

# GitHub OAuth (optional, for dev)
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""

# Platform
PLATFORM_FEE_RATE="0.30"
```

- [ ] **Step 2: Write prisma/schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id       String  @id @default(cuid())
  name     String?
  email    String  @unique
  image    String?
  themes   Theme[]
  accounts Account[]
  sessions Session[]
}

model Theme {
  id          String   @id @default(cuid())
  name        String
  description String
  authorId    String
  author      User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  schema      Json
  previewUrl  String?
  tags        String[] @default([])
  price       Float    @default(0)
  downloads   Int      @default(0)
  category    Category @default(MINIMAL)
  status      Status   @default(DRAFT)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum Category {
  MINIMAL
  COOL
  BUSINESS
}

enum Status {
  DRAFT
  PUBLISHED
}

// NextAuth required models
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}
```

- [ ] **Step 3: Write packages/db/src/index.ts**

```ts
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

- [ ] **Step 4: Verify Prisma setup**

```bash
npx prisma generate
```

Expected: "Generated Prisma Client" message.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: setup Prisma schema, db package, and env template"
```

---

### Task 4: Setup NextAuth and shadcn/ui Components

**Files:**
- Create: `src/lib/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`
- Modify: `src/app/layout.tsx`
- Create: `components.json` (shadcn/ui config)
- Install shadcn/ui components: Button, Input, Label, Card, Tabs, Select, Slider, Form, Dialog, Avatar, Badge, Separator, Textarea, Switch, DropdownMenu, Sheet

**Interfaces:**
- Consumes: Task 3 (Prisma schema with User/Account/Session models)
- Produces: NextAuth working with Prisma adapter; shadcn/ui components available in `src/components/ui/`

- [ ] **Step 1: Write src/lib/auth.ts**

```ts
import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@melodify/db"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // For MVP, accept a simple email-based mock login
        if (!credentials?.email) return null
        const user = await prisma.user.upsert({
          where: { email: credentials.email as string },
          update: {},
          create: { email: credentials.email as string },
        })
        return user
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
      }
      return session
    },
  },
})
```

- [ ] **Step 2: Write src/app/api/auth/[...nextauth]/route.ts**

```ts
import { handlers } from "@/lib/auth"
export const { GET, POST } = handlers
```

- [ ] **Step 3: Install shadcn/ui components**

```bash
npx shadcn@latest add button input label card tabs select slider form dialog avatar badge separator textarea switch dropdown-menu sheet --yes
```

Expected: Components appear in `src/components/ui/`.

- [ ] **Step 4: Update src/app/layout.tsx**

```tsx
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Melodify - Player UI Platform",
  description: "Build and share music player themes",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: setup NextAuth and shadcn/ui components"
```

---

## Phase 1: DSL Engine (Tasks 5–10)

---

### Task 5: DSL Core Types

**Files:**
- Create: `packages/dsl/src/types.ts`

**Interfaces:**
- Consumes: Task 2 (package scaffold)
- Produces: All DSL TypeScript types: `ComponentType`, `DSLNode`, `Action`, `ActionMap`, `AnimationDef`, `ThemeTokens`, `ThemeMeta`, `PlayerDSL`

```ts
// === Component Types ===

export type ComponentType =
  | "container" | "row" | "column" | "stack"
  | "cover" | "text" | "marquee_text"
  | "progress" | "controls" | "play_button"
  | "icon_button" | "spacer"

export const COMPONENT_TYPES: ComponentType[] = [
  "container", "row", "column", "stack",
  "cover", "text", "marquee_text",
  "progress", "controls", "play_button",
  "icon_button", "spacer",
]

export const LAYOUT_COMPONENTS: ComponentType[] = ["container", "row", "column", "stack"]
export const CONTENT_COMPONENTS: ComponentType[] = ["cover", "text", "marquee_text"]
export const PLAYER_COMPONENTS: ComponentType[] = ["progress", "controls", "play_button"]
export const INTERACTION_COMPONENTS: ComponentType[] = ["icon_button"]

// === Action DSL ===

export type ActionType =
  | "play" | "pause" | "next" | "prev"
  | "download" | "set_ringtone" | "like" | "share"
  | "navigate" | "toast"

export type Action = {
  type: ActionType
  payload?: Record<string, unknown>
  condition?: string
}

export type ActionMap = {
  onTap?: Action | Action[]
}

export const ACTION_TYPES: ActionType[] = [
  "play", "pause", "next", "prev",
  "download", "set_ringtone", "like", "share",
  "navigate", "toast",
]

// === Animation DSL ===

export type AnimationType = "rotate" | "scale" | "fade"

export type AnimationDef = {
  type: AnimationType
  duration: number
  loop?: boolean
  condition?: string
}

// === Theme Tokens ===

export type ThemeTokens = {
  primary?: string
  secondary?: string
  textPrimary?: string
  textSecondary?: string
  background?: string
  surface?: string
  radius?: number
  spacing?: number
  [key: string]: string | number | undefined
}

// === Node ===

export type DSLNode = {
  id: string
  type: ComponentType
  props: Record<string, unknown>
  style: Record<string, unknown>
  children: DSLNode[]
  visible: boolean | string
  actions: ActionMap
  animation?: AnimationDef
}

// === Meta ===

export type ThemeMeta = {
  name?: string
  description?: string
  author?: string
  tags?: string[]
}

// === Top-Level DSL ===

export type PlayerDSL = {
  version: string
  meta?: ThemeMeta
  theme?: { tokens?: ThemeTokens }
  bindings?: Record<string, string>
  layout: DSLNode
}
```

- [ ] **Step 1: Write the file**

Write the code above to `packages/dsl/src/types.ts`.

- [ ] **Step 2: Verify TypeScript compilation**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(dsl): add core DSL types"
```

---

### Task 6: DSL Node Zod Schema

**Files:**
- Create: `packages/dsl/src/schema/node.ts`

**Interfaces:**
- Consumes: Task 5 (types)
- Produces: `nodeSchema: ZodObject` that validates a single DSLNode; `nodeArraySchema: ZodArray` for array of nodes

- [ ] **Step 1: Write packages/dsl/src/schema/node.ts**

```ts
import { z } from "zod"
import { COMPONENT_TYPES, ACTION_TYPES } from "../types"

export const actionSchema = z.object({
  type: z.enum(ACTION_TYPES as [string, ...string[]]),
  payload: z.record(z.unknown()).optional(),
  condition: z.string().optional(),
})

export const actionMapSchema = z.object({
  onTap: z.union([actionSchema, z.array(actionSchema)]).optional(),
})

export const animationSchema = z.object({
  type: z.enum(["rotate", "scale", "fade"]),
  duration: z.number().positive(),
  loop: z.boolean().optional(),
  condition: z.string().optional(),
}).optional()

export const nodeSchema: z.ZodType<{
  id: string
  type: string
  props: Record<string, unknown>
  style: Record<string, unknown>
  children: unknown[]
  visible: boolean | string
  actions: { onTap?: unknown }
  animation?: unknown
}> = z.lazy(() => z.object({
  id: z.string().min(1),
  type: z.enum(COMPONENT_TYPES as [string, ...string[]]),
  props: z.record(z.unknown()).default({}),
  style: z.record(z.unknown()).default({}),
  children: z.array(nodeSchema).default([]),
  visible: z.union([z.boolean(), z.string()]).default(true),
  actions: actionMapSchema.default({}),
  animation: animationSchema,
}))
```

- [ ] **Step 2: Write unit test (packages/dsl/src/schema/__tests__/node.test.ts)**

```ts
import { describe, it, expect } from "vitest"
import { nodeSchema } from "../node"

describe("nodeSchema", () => {
  it("validates a minimal node", () => {
    const result = nodeSchema.safeParse({
      id: "node_1",
      type: "text",
    })
    expect(result.success).toBe(true)
  })

  it("fills default values", () => {
    const result = nodeSchema.parse({ id: "n1", type: "cover" })
    expect(result.props).toEqual({})
    expect(result.style).toEqual({})
    expect(result.children).toEqual([])
    expect(result.visible).toBe(true)
    expect(result.actions).toEqual({})
  })

  it("rejects unknown component types", () => {
    const result = nodeSchema.safeParse({
      id: "n1",
      type: "invalid_type",
    })
    expect(result.success).toBe(false)
  })

  it("validates nested children", () => {
    const result = nodeSchema.safeParse({
      id: "root",
      type: "container",
      children: [{ id: "c1", type: "text" }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.children).toHaveLength(1)
    }
  })

  it("validates actions on a node", () => {
    const result = nodeSchema.safeParse({
      id: "btn1",
      type: "icon_button",
      props: { icon: "download" },
      actions: {
        onTap: { type: "download", payload: { url: "{{audioUrl}}" } },
      },
    })
    expect(result.success).toBe(true)
  })
})
```

- [ ] **Step 3: Run tests**

```bash
npx vitest run packages/dsl
```

Expected: 5 tests pass.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(dsl): add node Zod schema with tests"
```

---

### Task 7: DSL Top-Level Schema + Theme Schema + Constraints

**Files:**
- Create: `packages/dsl/src/schema/theme.ts`
- Create: `packages/dsl/src/schema/index.ts`
- Create: `packages/dsl/src/constraints.ts`

**Interfaces:**
- Consumes: Tasks 5–6 (types, node schema)
- Produces: `playerDSLSchema: ZodObject` for full DSL validation; `validateDSL(json: unknown) => PlayerDSL | ValidationError[]`; `checkConstraints(dsl: PlayerDSL) => ConstraintResult`

- [ ] **Step 1: Write packages/dsl/src/schema/theme.ts**

```ts
import { z } from "zod"

export const themeTokensSchema = z.record(z.union([z.string(), z.number()])).optional()

export const themeSchema = z.object({
  tokens: themeTokensSchema,
}).optional()

export const metaSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  author: z.string().optional(),
  tags: z.array(z.string()).optional(),
}).optional()

export const bindingsSchema = z.record(z.string()).optional()
```

- [ ] **Step 2: Write packages/dsl/src/schema/index.ts**

```ts
import { z } from "zod"
import { nodeSchema } from "./node"
import { themeSchema, metaSchema, bindingsSchema } from "./theme"

export const playerDSLSchema = z.object({
  version: z.string().default("1.0.0"),
  meta: metaSchema,
  theme: themeSchema,
  bindings: bindingsSchema,
  layout: nodeSchema,
})

export type PlayerDSLSchema = z.infer<typeof playerDSLSchema>

export type ValidationError = {
  path: string
  message: string
}

export function validateDSL(json: unknown): {
  success: boolean
  data?: PlayerDSLSchema
  errors?: ValidationError[]
} {
  const result = playerDSLSchema.safeParse(json)
  if (result.success) {
    return { success: true, data: result.data }
  }
  const errors: ValidationError[] = result.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }))
  return { success: false, errors }
}
```

- [ ] **Step 3: Write packages/dsl/src/constraints.ts**

```ts
import { DSLNode, PlayerDSL } from "./types"

const MAX_NODES = 20
const MAX_DEPTH = 5

export type ConstraintResult = {
  passed: boolean
  violations: string[]
}

function countNodes(node: DSLNode): number {
  let count = 1
  for (const child of node.children) {
    count += countNodes(child)
  }
  return count
}

function maxDepth(node: DSLNode): number {
  if (node.children.length === 0) return 1
  return 1 + Math.max(...node.children.map(maxDepth))
}

export function checkConstraints(dsl: PlayerDSL | { layout: DSLNode }): ConstraintResult {
  const violations: string[] = []

  const root = "version" in dsl ? dsl.layout : dsl.layout
  const totalNodes = countNodes(root)
  if (totalNodes > MAX_NODES) {
    violations.push(`Node count ${totalNodes} exceeds maximum ${MAX_NODES}`)
  }

  const depth = maxDepth(root)
  if (depth > MAX_DEPTH) {
    violations.push(`Nesting depth ${depth} exceeds maximum ${MAX_DEPTH}`)
  }

  return { passed: violations.length === 0, violations }
}
```

- [ ] **Step 4: Write tests (packages/dsl/src/__tests__/constraints.test.ts)**

```ts
import { describe, it, expect } from "vitest"
import { checkConstraints } from "../constraints"
import { DSLNode } from "../types"

function makeDeepNode(depth: number): DSLNode {
  let root: DSLNode = { id: "0", type: "text", props: {}, style: {}, children: [], visible: true, actions: {} }
  for (let i = 1; i <= depth; i++) {
    root = {
      id: String(i),
      type: "container",
      props: {},
      style: {},
      children: [root],
      visible: true,
      actions: {},
    }
  }
  return root
}

describe("checkConstraints", () => {
  it("passes for a simple layout", () => {
    const result = checkConstraints({
      layout: { id: "r", type: "container", props: {}, style: {}, children: [], visible: true, actions: {} },
    })
    expect(result.passed).toBe(true)
  })

  it("fails when depth exceeds 5", () => {
    const deep = makeDeepNode(6)
    const result = checkConstraints({ layout: deep })
    expect(result.passed).toBe(false)
    expect(result.violations.some((v) => v.includes("depth"))).toBe(true)
  })

  it("fails when node count exceeds 20", () => {
    const many: DSLNode = {
      id: "r", type: "container", props: {}, style: {}, children: [], visible: true, actions: {},
    }
    for (let i = 0; i < 21; i++) {
      many.children.push({ id: `c${i}`, type: "text", props: {}, style: {}, children: [], visible: true, actions: {} })
    }
    const result = checkConstraints({ layout: many })
    expect(result.passed).toBe(false)
    expect(result.violations.some((v) => v.includes("Node count"))).toBe(true)
  })
})
```

- [ ] **Step 5: Run tests**

```bash
npx vitest run packages/dsl
```

Expected: All tests pass.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat(dsl): add top-level schema, theme schema, constraints with tests"
```

---

### Task 8: Expression Resolver

**Files:**
- Create: `packages/dsl/src/resolver/expressions.ts`
- Create: `packages/dsl/src/resolver/bindings.ts`
- Create: `packages/dsl/src/resolver/tokens.ts`
- Create: `packages/dsl/src/resolver/index.ts`

**Interfaces:**
- Consumes: Task 5 (types)
- Produces:
  - `resolveExpression(expr: string, context: Record<string, unknown>) => string`
  - `resolveBindings(node: DSLNode, context: Record<string, unknown>) => DSLNode`
  - `resolveTokens(style: Record<string, unknown>, tokens: Record<string, string | number>) => Record<string, unknown>`

- [ ] **Step 1: Write packages/dsl/src/resolver/expressions.ts**

```ts
/**
 * Safe expression resolver. No eval.
 * Supports: {{var}}, {{var ? 'a' : 'b'}}, {{nested.prop}}
 */
export function resolveExpression(
  expr: string,
  context: Record<string, unknown>
): string {
  // Replace all {{...}} patterns
  return expr.replace(/\{\{(.+?)\}\}/g, (_match, inner: string) => {
    const trimmed = inner.trim()

    // Check for ternary: condition ? 'true' : 'false'
    const ternaryMatch = trimmed.match(/^(.+?)\s*\?\s*(['"])(.+?)\2\s*:\s*(['"])(.+?)\4$/)
    if (ternaryMatch) {
      const [, cond, , trueVal, , falseVal] = ternaryMatch
      const condResult = resolveValue(cond.trim(), context)
      return condResult ? trueVal : falseVal
    }

    // Simple variable: player.title or title
    const value = resolveValue(trimmed, context)
    return value != null ? String(value) : ""
  })
}

function resolveValue(path: string, context: Record<string, unknown>): unknown {
  const parts = path.split(".")
  let current: unknown = context
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return current
}
```

- [ ] **Step 2: Write packages/dsl/src/resolver/bindings.ts**

```ts
import { DSLNode } from "../types"
import { resolveExpression } from "./expressions"

export function resolveBindings(
  node: DSLNode,
  context: Record<string, unknown>
): DSLNode {
  const resolved: DSLNode = {
    ...node,
    props: resolveRecord(node.props, context),
    style: resolveRecord(node.style, context),
    visible: typeof node.visible === "string"
      ? resolveExpression(node.visible, context) === "true"
      : node.visible,
    actions: resolveActions(node.actions, context),
    animation: node.animation
      ? {
          ...node.animation,
          condition: node.animation.condition
            ? resolveExpression(node.animation.condition, context) === "true"
            : undefined,
        }
      : undefined,
    children: node.children.map((child) => resolveBindings(child, context)),
  }
  return resolved
}

function resolveRecord(
  record: Record<string, unknown>,
  context: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "string") {
      result[key] = resolveExpression(value, context)
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      result[key] = resolveRecord(value as Record<string, unknown>, context)
    } else {
      result[key] = value
    }
  }
  return result
}

function resolveActions(
  actions: { onTap?: unknown },
  context: Record<string, unknown>
): { onTap?: unknown } {
  if (!actions.onTap) return actions
  return {
    onTap: Array.isArray(actions.onTap)
      ? (actions.onTap as Record<string, unknown>[]).map((a) => ({
          ...a,
          payload: a.payload ? resolveRecord(a.payload as Record<string, unknown>, context) : undefined,
        }))
      : {
          ...(actions.onTap as Record<string, unknown>),
          payload: (actions.onTap as Record<string, unknown>).payload
            ? resolveRecord((actions.onTap as Record<string, unknown>).payload as Record<string, unknown>, context)
            : undefined,
        },
  }
}
```

- [ ] **Step 3: Write packages/dsl/src/resolver/tokens.ts**

```ts
export function resolveTokens(
  style: Record<string, unknown>,
  tokens: Record<string, string | number>
): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(style)) {
    if (typeof value === "string" && value.startsWith("$")) {
      const tokenName = value.slice(1)
      result[key] = tokens[tokenName] ?? value
    } else {
      result[key] = value
    }
  }
  return result
}
```

- [ ] **Step 4: Write packages/dsl/src/resolver/index.ts**

```ts
export { resolveExpression } from "./expressions"
export { resolveBindings } from "./bindings"
export { resolveTokens } from "./tokens"
```

- [ ] **Step 5: Write tests (packages/dsl/src/resolver/__tests__/expressions.test.ts)**

```ts
import { describe, it, expect } from "vitest"
import { resolveExpression } from "../expressions"

describe("resolveExpression", () => {
  it("resolves simple variable", () => {
    expect(resolveExpression("{{title}}", { title: "Hello" })).toBe("Hello")
  })

  it("resolves nested path", () => {
    expect(resolveExpression("{{player.title}}", {
      player: { title: "Song" },
    })).toBe("Song")
  })

  it("resolves ternary truthy", () => {
    expect(resolveExpression("{{player.isPlaying ? '#fff' : '#999'}}", {
      player: { isPlaying: true },
    })).toBe("#fff")
  })

  it("resolves ternary falsy", () => {
    expect(resolveExpression("{{player.isPlaying ? '#fff' : '#999'}}", {
      player: { isPlaying: false },
    })).toBe("#999")
  })

  it("returns empty for missing variable", () => {
    expect(resolveExpression("{{missing}}", {})).toBe("")
  })

  it("handles text without expressions", () => {
    expect(resolveExpression("hello", {})).toBe("hello")
  })
})
```

- [ ] **Step 6: Run tests**

```bash
npx vitest run packages/dsl
```

Expected: All tests pass.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat(dsl): add expression resolver, bindings, and token resolution with tests"
```

---

### Task 9: DSL Serializer (Nodes → PlayerDSL JSON)

**Files:**
- Create: `packages/dsl/src/serializer.ts`

**Interfaces:**
- Consumes: Tasks 5, 8 (types, resolver)
- Produces: `serializeDSL(nodes: DSLNode[], meta?: ThemeMeta, theme?: ThemeTokens) => PlayerDSL`

- [ ] **Step 1: Write packages/dsl/src/serializer.ts**

```ts
import { DSLNode, PlayerDSL, ThemeMeta, ThemeTokens } from "./types"

export function serializeDSL(
  nodes: DSLNode[],
  meta?: ThemeMeta,
  theme?: { tokens?: ThemeTokens }
): PlayerDSL {
  // If multiple root nodes, wrap in a container
  const layout: DSLNode =
    nodes.length === 1
      ? nodes[0]
      : {
          id: "root",
          type: "column",
          props: {},
          style: {},
          children: nodes,
          visible: true,
          actions: {},
        }

  return {
    version: "1.0.0",
    meta: meta || {},
    theme: theme || {},
    bindings: {},
    layout,
  }
}

export function deserializeDSL(dsl: PlayerDSL): DSLNode[] {
  return [dsl.layout]
}

export function extractMeta(dsl: PlayerDSL): ThemeMeta {
  return dsl.meta || {}
}
```

- [ ] **Step 2: Write tests (packages/dsl/src/__tests__/serializer.test.ts)**

```ts
import { describe, it, expect } from "vitest"
import { serializeDSL, deserializeDSL } from "../serializer"
import { DSLNode } from "../types"

describe("serializeDSL", () => {
  it("serializes single node", () => {
    const node: DSLNode = {
      id: "n1", type: "text", props: {}, style: {}, children: [], visible: true, actions: {},
    }
    const dsl = serializeDSL([node])
    expect(dsl.version).toBe("1.0.0")
    expect(dsl.layout).toEqual(node)
  })

  it("wraps multiple nodes in a column container", () => {
    const nodes: DSLNode[] = [
      { id: "n1", type: "cover", props: {}, style: {}, children: [], visible: true, actions: {} },
      { id: "n2", type: "text", props: {}, style: {}, children: [], visible: true, actions: {} },
    ]
    const dsl = serializeDSL(nodes)
    expect(dsl.layout.type).toBe("column")
    expect(dsl.layout.children).toHaveLength(2)
  })

  it("includes meta and theme", () => {
    const node: DSLNode = {
      id: "n1", type: "cover", props: {}, style: {}, children: [], visible: true, actions: {},
    }
    const dsl = serializeDSL([node], { name: "Cool Theme" }, { tokens: { primary: "#FF3B30" } })
    expect(dsl.meta?.name).toBe("Cool Theme")
    expect(dsl.theme?.tokens?.primary).toBe("#FF3B30")
  })
})

describe("deserializeDSL", () => {
  it("returns layout node as array", () => {
    const node: DSLNode = {
      id: "n1", type: "text", props: {}, style: {}, children: [], visible: true, actions: {},
    }
    const dsl = serializeDSL([node])
    const nodes = deserializeDSL(dsl)
    expect(nodes).toHaveLength(1)
    expect(nodes[0].id).toBe("n1")
  })
})
```

- [ ] **Step 3: Run tests**

```bash
npx vitest run packages/dsl
```

Expected: All tests pass.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(dsl): add serializer/deserializer with tests"
```

---

### Task 10: DSL Package Export

**Files:**
- Modify: `packages/dsl/src/index.ts`

**Interfaces:**
- Consumes: Tasks 5–9 (all DSL modules)
- Produces: Single barrel export for `@melodify/dsl`

- [ ] **Step 1: Rewrite packages/dsl/src/index.ts**

```ts
// Types
export type {
  ComponentType,
  DSLNode,
  Action,
  ActionType,
  ActionMap,
  AnimationDef,
  AnimationType,
  ThemeTokens,
  ThemeMeta,
  PlayerDSL,
} from "./types"

export {
  COMPONENT_TYPES,
  LAYOUT_COMPONENTS,
  CONTENT_COMPONENTS,
  PLAYER_COMPONENTS,
  INTERACTION_COMPONENTS,
  ACTION_TYPES,
} from "./types"

// Schema & Validation
export { nodeSchema, actionSchema, actionMapSchema, animationSchema } from "./schema/node"
export { themeSchema, metaSchema, bindingsSchema } from "./schema/theme"
export { playerDSLSchema, validateDSL } from "./schema/index"
export type { ValidationError } from "./schema/index"

// Resolver
export { resolveExpression, resolveBindings, resolveTokens } from "./resolver"

// Serializer
export { serializeDSL, deserializeDSL, extractMeta } from "./serializer"

// Constraints
export { checkConstraints } from "./constraints"
export type { ConstraintResult } from "./constraints"
```

- [ ] **Step 2: Verify all exports work**

```bash
npx vitest run packages/dsl
```

Expected: All tests still pass.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(dsl): complete barrel exports for @melodify/dsl"
```

---

## Phase 2: API Routes & Pages (Tasks 11–15)

---

### Task 11: Theme API — List + Create

**Files:**
- Create: `src/app/api/themes/route.ts`
- Modify: `src/lib/auth.ts` (ensure `auth()` helper is importable)

**Interfaces:**
- Consumes: Tasks 3, 4, 10 (Prisma, Auth, DSL)
- Produces: `GET /api/themes` returns paginated theme list; `POST /api/themes` creates draft theme (auth required)

- [ ] **Step 1: Write src/app/api/themes/route.ts**

```ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@melodify/db"
import { auth } from "@/lib/auth"
import { validateDSL, checkConstraints } from "@melodify/dsl"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get("category")
  const sort = searchParams.get("sort") || "new"
  const page = parseInt(searchParams.get("page") || "1")
  const q = searchParams.get("q")
  const limit = 12

  const where: Record<string, unknown> = { status: "PUBLISHED" }
  if (category && category !== "ALL") {
    where.category = category
  }
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ]
  }

  const orderBy = sort === "hot"
    ? { downloads: "desc" as const }
    : { createdAt: "desc" as const }

  const [themes, total] = await Promise.all([
    prisma.theme.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: { author: { select: { id: true, name: true, image: true } } },
    }),
    prisma.theme.count({ where }),
  ])

  return NextResponse.json({
    themes,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()

  // Validate DSL schema if provided
  if (body.schema) {
    const validation = validateDSL(body.schema)
    if (!validation.success) {
      return NextResponse.json({ error: "Invalid schema", details: validation.errors }, { status: 400 })
    }
    const constraints = checkConstraints(body.schema)
    if (!constraints.passed) {
      return NextResponse.json({ error: "Schema constraints violated", details: constraints.violations }, { status: 400 })
    }
  }

  const theme = await prisma.theme.create({
    data: {
      name: body.name,
      description: body.description || "",
      authorId: session.user.id,
      schema: body.schema || {},
      tags: body.tags || [],
      price: body.price || 0,
      category: body.category || "MINIMAL",
    },
  })

  return NextResponse.json(theme, { status: 201 })
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors related to the route file.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(api): add GET/POST /api/themes"
```

---

### Task 12: Theme API — Detail, Update, Delete, Publish

**Files:**
- Create: `src/app/api/themes/[id]/route.ts`
- Create: `src/app/api/themes/[id]/publish/route.ts`

**Interfaces:**
- Consumes: Task 11
- Produces: Full REST for single theme

- [ ] **Step 1: Write src/app/api/themes/[id]/route.ts**

```ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@melodify/db"
import { auth } from "@/lib/auth"
import { validateDSL, checkConstraints } from "@melodify/dsl"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const theme = await prisma.theme.findUnique({
    where: { id },
    include: { author: { select: { id: true, name: true, image: true } } },
  })
  if (!theme) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  return NextResponse.json(theme)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const theme = await prisma.theme.findUnique({ where: { id } })
  if (!theme) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  if (theme.authorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()

  // Validate updated schema if provided
  if (body.schema) {
    const validation = validateDSL(body.schema)
    if (!validation.success) {
      return NextResponse.json({ error: "Invalid schema", details: validation.errors }, { status: 400 })
    }
    const constraints = checkConstraints(body.schema)
    if (!constraints.passed) {
      return NextResponse.json({ error: "Schema constraints violated", details: constraints.violations }, { status: 400 })
    }
  }

  const updated = await prisma.theme.update({
    where: { id },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.schema !== undefined && { schema: body.schema }),
      ...(body.tags !== undefined && { tags: body.tags }),
      ...(body.price !== undefined && { price: body.price }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.previewUrl !== undefined && { previewUrl: body.previewUrl }),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const theme = await prisma.theme.findUnique({ where: { id } })
  if (!theme) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (theme.authorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await prisma.theme.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
```

- [ ] **Step 2: Write src/app/api/themes/[id]/publish/route.ts**

```ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@melodify/db"
import { auth } from "@/lib/auth"
import { validateDSL, checkConstraints } from "@melodify/dsl"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const theme = await prisma.theme.findUnique({ where: { id } })
  if (!theme) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (theme.authorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Final validation before publish
  const validation = validateDSL(theme.schema as Record<string, unknown>)
  if (!validation.success) {
    return NextResponse.json({ error: "Schema validation failed", details: validation.errors }, { status: 400 })
  }
  const constraints = checkConstraints(theme.schema as Record<string, unknown> as Parameters<typeof checkConstraints>[0])
  if (!constraints.passed) {
    return NextResponse.json({ error: "Constraints check failed", details: constraints.violations }, { status: 400 })
  }

  const updated = await prisma.theme.update({
    where: { id },
    data: { status: "PUBLISHED" },
  })

  return NextResponse.json(updated)
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(api): add GET/PATCH/DELETE /api/themes/[id] and publish endpoint"
```

---

### Task 13: User API — /api/me + /api/me/themes

**Files:**
- Create: `src/app/api/me/route.ts`
- Create: `src/app/api/me/themes/route.ts`

**Interfaces:**
- Consumes: Tasks 11–12
- Produces: User profile and user's theme listing

- [ ] **Step 1: Write src/app/api/me/route.ts**

```ts
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@melodify/db"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, image: true },
  })

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  return NextResponse.json(user)
}
```

- [ ] **Step 2: Write src/app/api/me/themes/route.ts**

```ts
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@melodify/db"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")

  const where: Record<string, unknown> = { authorId: session.user.id }
  if (status === "draft") where.status = "DRAFT"
  if (status === "published") where.status = "PUBLISHED"

  const themes = await prisma.theme.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  })

  return NextResponse.json({ themes })
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(api): add /api/me and /api/me/themes endpoints"
```

---

### Task 14: Homepage + Navigation

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/shared/navbar.tsx`
- Modify: `src/app/layout.tsx` (add Navbar)

**Interfaces:**
- Consumes: Tasks 1–13 (foundation)
- Produces: Landing page with links to Builder and Marketplace; global Navbar

- [ ] **Step 1: Write src/components/shared/navbar.tsx**

```tsx
"use client"

import Link from "next/link"
import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function Navbar() {
  const { data: session } = useSession()

  return (
    <header className="border-b bg-background sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Melodify
          </Link>
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/builder" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Builder
            </Link>
            <Link href="/marketplace" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Marketplace
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={session.user.image || ""} alt={session.user.name || ""} />
                    <AvatarFallback>{session.user.name?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/marketplace/me">My Themes</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/marketplace/publish">Publish Theme</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => signOut()}>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="outline" size="sm" onClick={() => signIn()}>
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: Update src/app/layout.tsx**

```tsx
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { SessionProvider } from "next-auth/react"
import { Navbar } from "@/components/shared/navbar"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Melodify - Player UI Platform",
  description: "Build and share music player themes",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <Navbar />
          <main>{children}</main>
        </SessionProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Rewrite src/app/page.tsx**

```tsx
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-24">
      <div className="text-center space-y-4 mb-16">
        <h1 className="text-5xl font-bold tracking-tight">
          Build Your Player UI
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Drag and drop to create stunning music player interfaces.
          Publish themes to the marketplace and share with the world.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link href="/builder">
            <Button size="lg" className="text-lg px-8">Start Building</Button>
          </Link>
          <Link href="/marketplace">
            <Button size="lg" variant="outline" className="text-lg px-8">
              Browse Themes
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Drag & Drop Builder</CardTitle>
            <CardDescription>
              Visual editor with real-time preview. No coding required.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>JSON DSL</CardTitle>
            <CardDescription>
              Standardized schema for cross-platform rendering. Flutter-ready.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Theme Marketplace</CardTitle>
            <CardDescription>
              Share your creations. Discover themes from the community.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Verify build**

```bash
npm run build
```

Expected: Successful build.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add homepage, navbar, and navigation"
```

---

### Task 15: Marketplace Pages — List, Detail, My Themes

**Files:**
- Create: `src/app/marketplace/page.tsx`
- Create: `src/app/marketplace/[id]/page.tsx`
- Create: `src/app/marketplace/me/page.tsx`
- Create: `src/components/marketplace/theme-card.tsx`
- Create: `src/components/marketplace/theme-grid.tsx`

**Interfaces:**
- Consumes: Tasks 11–14 (API routes, layout)
- Produces: Working marketplace pages that fetch from API

- [ ] **Step 1: Write src/components/marketplace/theme-card.tsx**

```tsx
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type ThemeCardProps = {
  theme: {
    id: string
    name: string
    description: string
    tags: string[]
    price: number
    downloads: number
    category: string
    previewUrl?: string | null
    author: { name?: string | null; image?: string | null } | null
  }
}

export function ThemeCard({ theme }: ThemeCardProps) {
  return (
    <Link href={`/marketplace/${theme.id}`}>
      <Card className="hover:shadow-lg transition-shadow h-full cursor-pointer">
        <div className="aspect-video bg-muted rounded-t-xl flex items-center justify-center overflow-hidden">
          {theme.previewUrl ? (
            <img src={theme.previewUrl} alt={theme.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-4xl text-muted-foreground/40">🎵</span>
          )}
        </div>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{theme.name}</CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {theme.description}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={theme.author?.image || ""} />
                <AvatarFallback>{theme.author?.name?.charAt(0) || "?"}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">{theme.author?.name || "Unknown"}</span>
            </div>
            <div className="flex items-center gap-2">
              {theme.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
              ))}
              {theme.price > 0 ? (
                <span className="text-sm font-semibold">${theme.price}</span>
              ) : (
                <span className="text-sm font-semibold text-green-600">Free</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
```

- [ ] **Step 2: Write src/components/marketplace/theme-grid.tsx**

```tsx
import { ThemeCard } from "./theme-card"

type Theme = Parameters<typeof ThemeCard>[0]["theme"]

export function ThemeGrid({ themes }: { themes: Theme[] }) {
  if (themes.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-lg">No themes found</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {themes.map((theme) => (
        <ThemeCard key={theme.id} theme={theme} />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Write src/app/marketplace/page.tsx**

```tsx
"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeGrid } from "@/components/marketplace/theme-grid"

type Theme = {
  id: string
  name: string
  description: string
  tags: string[]
  price: number
  downloads: number
  category: string
  previewUrl?: string | null
  author: { name?: string | null; image?: string | null } | null
}

export default function MarketplacePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [themes, setThemes] = useState<Theme[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState(searchParams.get("category") || "ALL")
  const [sort, setSort] = useState(searchParams.get("sort") || "new")
  const [search, setSearch] = useState(searchParams.get("q") || "")

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category !== "ALL") params.set("category", category)
    params.set("sort", sort)
    if (search) params.set("q", search)
    fetch(`/api/themes?${params}`)
      .then((r) => r.json())
      .then((data) => setThemes(data.themes || []))
      .finally(() => setLoading(false))
  }, [category, sort, search])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Theme Marketplace</h1>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Search themes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Tabs value={category} onValueChange={setCategory}>
            <TabsList>
              <TabsTrigger value="ALL">All</TabsTrigger>
              <TabsTrigger value="MINIMAL">Minimal</TabsTrigger>
              <TabsTrigger value="COOL">Cool</TabsTrigger>
              <TabsTrigger value="BUSINESS">Business</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-1">
            <Button
              variant={sort === "new" ? "default" : "ghost"}
              size="sm"
              onClick={() => setSort("new")}
            >
              Newest
            </Button>
            <Button
              variant={sort === "hot" ? "default" : "ghost"}
              size="sm"
              onClick={() => setSort("hot")}
            >
              Popular
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Loading...</div>
        ) : (
          <ThemeGrid themes={themes} />
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Write src/app/marketplace/[id]/page.tsx**

```tsx
"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

type ThemeDetail = {
  id: string
  name: string
  description: string
  tags: string[]
  price: number
  downloads: number
  category: string
  previewUrl?: string | null
  schema: unknown
  createdAt: string
  author: { id: string; name?: string | null; image?: string | null } | null
}

export default function ThemeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [theme, setTheme] = useState<ThemeDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/themes/${id}`)
      .then((r) => r.json())
      .then(setTheme)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="container mx-auto px-4 py-8">Loading...</div>
  if (!theme) return <div className="container mx-auto px-4 py-8">Theme not found</div>

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square bg-muted rounded-xl flex items-center justify-center">
          {theme.previewUrl ? (
            <img src={theme.previewUrl} alt={theme.name} className="w-full h-full object-cover rounded-xl" />
          ) : (
            <span className="text-6xl text-muted-foreground/40">🎵</span>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge>{theme.category}</Badge>
            {theme.price > 0 ? (
              <Badge variant="secondary">${theme.price}</Badge>
            ) : (
              <Badge variant="secondary" className="text-green-600">Free</Badge>
            )}
          </div>

          <h1 className="text-3xl font-bold">{theme.name}</h1>
          <p className="text-muted-foreground">{theme.description}</p>

          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={theme.author?.image || ""} />
              <AvatarFallback>{theme.author?.name?.charAt(0) || "?"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{theme.author?.name || "Unknown"}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(theme.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {theme.tags.map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{theme.downloads} downloads</span>
          </div>

          <Button size="lg" className="w-full sm:w-auto">
            Download Theme
          </Button>
        </div>
      </div>

      <Separator className="my-8" />

      <Card>
        <CardHeader>
          <CardTitle>DSL Schema Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-lg text-xs overflow-auto max-h-96">
            {JSON.stringify(theme.schema, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 5: Write src/app/marketplace/me/page.tsx**

```tsx
"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Theme = {
  id: string
  name: string
  description: string
  tags: string[]
  price: number
  downloads: number
  category: string
  status: string
  updatedAt: string
}

export default function MyThemesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [themes, setThemes] = useState<Theme[]>([])
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin")
      return
    }
    if (status === "authenticated") {
      fetch("/api/me/themes")
        .then((r) => r.json())
        .then((data) => setThemes(data.themes || []))
    }
  }, [status, router])

  if (status === "loading") return <div className="container mx-auto px-4 py-8">Loading...</div>

  const filtered = filter === "all"
    ? themes
    : themes.filter((t) => t.status.toLowerCase() === filter)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">My Themes</h1>
        <Button onClick={() => router.push("/marketplace/publish")}>
          Create Theme
        </Button>
      </div>

      <Tabs value={filter} onValueChange={setFilter} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
          <TabsTrigger value="published">Published</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No themes yet</p>
          <Button className="mt-4" onClick={() => router.push("/builder")}>
            Start Building
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((theme) => (
            <Card key={theme.id} className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/marketplace/${theme.id}`)}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{theme.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{theme.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={theme.status === "PUBLISHED" ? "default" : "secondary"}>
                    {theme.status}
                  </Badge>
                  {theme.price > 0 && <span className="text-sm font-semibold">${theme.price}</span>}
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add marketplace list, detail, and my-themes pages"
```

---

## Phase 3: UI Builder (Tasks 16–20)

---

### Task 16: Zustand Builder Store

**Files:**
- Create: `src/stores/builder-store.ts`

**Interfaces:**
- Consumes: Task 10 (DSL types)
- Produces: `useBuilderStore` — Zustand hook with full BuilderState

```ts
import { create } from "zustand"
import type { DSLNode, ComponentType } from "@melodify/dsl"

let nodeCounter = 0
function generateId(): string {
  return `node_${++nodeCounter}_${Date.now().toString(36)}`
}

function createDefaultNode(type: ComponentType): DSLNode {
  const base: DSLNode = {
    id: generateId(),
    type,
    props: {},
    style: {},
    children: [],
    visible: true,
    actions: {},
  }

  switch (type) {
    case "cover":
      base.props = { size: 200, radius: 16 }
      break
    case "text":
      base.props = { field: "title", fontSize: 18, color: "#FFFFFF", fontWeight: "bold", align: "center" }
      break
    case "progress":
      base.props = { color: "#FF3B30", height: 4 }
      break
    case "controls":
      base.props = { showPlay: true, showNext: true, showPrev: true }
      break
    case "play_button":
      base.props = { size: 48 }
      break
    case "icon_button":
      base.props = { icon: "download", size: 24 }
      break
    case "container":
    case "column":
    case "row":
    case "stack":
      base.props = { gap: 8, padding: 16 }
      break
    case "spacer":
      base.props = { height: 16 }
      break
  }
  return base
}

type BuilderState = {
  nodes: DSLNode[]
  selectedId: string | null

  addNode: (type: ComponentType, parentId?: string) => void
  updateNode: (id: string, patch: Partial<DSLNode>) => void
  deleteNode: (id: string) => void
  moveNode: (id: string, toIndex: number, parentId?: string) => void
  selectNode: (id: string | null) => void

  importDSL: (nodes: DSLNode[]) => void
  clearAll: () => void
}

export const useBuilderStore = create<BuilderState>((set, get) => ({
  nodes: [],
  selectedId: null,

  addNode: (type, parentId) => {
    const node = createDefaultNode(type)
    set((state) => {
      if (!parentId) {
        return { nodes: [...state.nodes, node], selectedId: node.id }
      }

      const updateChildren = (nodes: DSLNode[]): DSLNode[] =>
        nodes.map((n) =>
          n.id === parentId
            ? { ...n, children: [...n.children, node] }
            : { ...n, children: updateChildren(n.children) }
        )
      return { nodes: updateChildren(state.nodes), selectedId: node.id }
    })
  },

  updateNode: (id, patch) => {
    set((state) => {
      const update = (nodes: DSLNode[]): DSLNode[] =>
        nodes.map((n) =>
          n.id === id
            ? { ...n, ...patch, children: patch.children ?? n.children }
            : { ...n, children: update(n.children) }
        )
      return { nodes: update(state.nodes) }
    })
  },

  deleteNode: (id) => {
    set((state) => {
      const filter = (nodes: DSLNode[]): DSLNode[] =>
        nodes
          .filter((n) => n.id !== id)
          .map((n) => ({ ...n, children: filter(n.children) }))
      return {
        nodes: filter(state.nodes),
        selectedId: state.selectedId === id ? null : state.selectedId,
      }
    })
  },

  moveNode: (id, toIndex, parentId) => {
    set((state) => {
      const remove = (nodes: DSLNode[]): { remaining: DSLNode[]; moved: DSLNode | null } => {
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].id === id) {
            const moved = nodes[i]
            const remaining = [...nodes.slice(0, i), ...nodes.slice(i + 1)]
            return { remaining, moved }
          }
          if (nodes[i].children.length > 0) {
            const result = remove(nodes[i].children)
            if (result.moved) {
              return {
                remaining: nodes.map((n) =>
                  n.id === nodes[i].id ? { ...n, children: result.remaining } : n
                ),
                moved: result.moved,
              }
            }
          }
        }
        return { remaining: nodes, moved: null }
      }

      const insert = (nodes: DSLNode[], node: DSLNode): DSLNode[] => {
        if (!parentId) {
          const arr = [...nodes]
          arr.splice(toIndex, 0, node)
          return arr
        }
        return nodes.map((n) =>
          n.id === parentId
            ? { ...n, children: insert(n.children, node) }
            : n
        )
      }

      const { remaining, moved } = remove(state.nodes)
      if (!moved) return state
      return { nodes: insert(remaining, moved) }
    })
  },

  selectNode: (id) => set({ selectedId: id }),

  importDSL: (nodes) => set({ nodes, selectedId: null }),

  clearAll: () => set({ nodes: [], selectedId: null }),
}))
```

- [ ] **Step 1: Write the file** as shown above.

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(builder): add Zustand builder store"
```

---

### Task 17: Builder — Component Library & Canvas

**Files:**
- Create: `src/components/builder/component-library.tsx`
- Create: `src/components/builder/canvas.tsx`
- Create: `src/components/builder/canvas-node.tsx`
- Create: `src/app/builder/page.tsx`

**Interfaces:**
- Consumes: Task 16 (builder store)
- Produces: Working 3-column builder layout with drag-from-library and canvas display

- [ ] **Step 1: Write src/components/builder/component-library.tsx**

```tsx
"use client"

import { useDraggable } from "@dnd-kit/core"
import type { ComponentType } from "@melodify/dsl"
import { Card } from "@/components/ui/card"

const COMPONENTS: { type: ComponentType; label: string; icon: string; category: string }[] = [
  { type: "container", label: "Container", icon: "▣", category: "Layout" },
  { type: "row", label: "Row", icon: "↔", category: "Layout" },
  { type: "column", label: "Column", icon: "↕", category: "Layout" },
  { type: "stack", label: "Stack", icon: "⊞", category: "Layout" },
  { type: "cover", label: "Cover", icon: "🖼", category: "Content" },
  { type: "text", label: "Text", icon: "T", category: "Content" },
  { type: "marquee_text", label: "Marquee", icon: "≫", category: "Content" },
  { type: "progress", label: "Progress", icon: "⚡", category: "Player" },
  { type: "controls", label: "Controls", icon: "◉", category: "Player" },
  { type: "play_button", label: "Play Btn", icon: "▶", category: "Player" },
  { type: "icon_button", label: "Icon Btn", icon: "🔘", category: "Interaction" },
  { type: "spacer", label: "Spacer", icon: "↔", category: "Utility" },
]

function DraggableComponent({ type, label, icon }: { type: ComponentType; label: string; icon: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `library-${type}`, data: { type } })

  return (
    <Card
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`p-3 cursor-grab active:cursor-grabbing hover:border-primary transition-colors ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </div>
    </Card>
  )
}

export function ComponentLibrary() {
  const categories = new Map<string, typeof COMPONENTS>()
  COMPONENTS.forEach((c) => {
    if (!categories.has(c.category)) categories.set(c.category, [])
    categories.get(c.category)!.push(c)
  })

  return (
    <div className="w-56 border-r bg-background p-3 space-y-4 overflow-y-auto">
      <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Components</h2>
      {Array.from(categories.entries()).map(([category, components]) => (
        <div key={category}>
          <h3 className="text-xs font-medium text-muted-foreground/60 mb-2">{category}</h3>
          <div className="space-y-1.5">
            {components.map((c) => (
              <DraggableComponent key={c.type} type={c.type} label={c.label} icon={c.icon} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Write src/components/builder/canvas-node.tsx**

```tsx
"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useDroppable } from "@dnd-kit/core"
import { GripVertical, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useBuilderStore } from "@/stores/builder-store"
import type { DSLNode } from "@melodify/dsl"

function NodePreview({ node }: { node: DSLNode }) {
  const props = node.props as Record<string, unknown>

  switch (node.type) {
    case "cover":
      return (
        <div
          className="bg-muted rounded-lg flex items-center justify-center"
          style={{
            width: `${props.size || 200}px`,
            height: `${props.size || 200}px`,
            borderRadius: `${props.radius || 16}px`,
            maxWidth: "100%",
          }}
        >
          🎵
        </div>
      )
    case "text":
      return (
        <p
          style={{
            fontSize: `${props.fontSize || 16}px`,
            color: (props.color as string) || "#fff",
            fontWeight: (props.fontWeight as string) || "normal",
            textAlign: (props.align as string) || "center",
          }}
        >
          {props.field === "artist" ? "Artist Name" : "Song Title"}
        </p>
      )
    case "progress":
      return (
        <div className="w-full bg-muted-foreground/20 rounded-full" style={{ height: `${props.height || 4}px` }}>
          <div
            className="rounded-full h-full"
            style={{ width: "60%", backgroundColor: (props.color as string) || "#FF3B30" }}
          />
        </div>
      )
    case "controls":
      return (
        <div className="flex items-center justify-center gap-4 text-foreground">
          {props.showPrev !== false && <span>⏮</span>}
          <span className="text-2xl">▶</span>
          {props.showNext !== false && <span>⏭</span>}
        </div>
      )
    case "play_button":
      return (
        <div
          className="bg-primary rounded-full flex items-center justify-center"
          style={{ width: `${props.size || 48}px`, height: `${props.size || 48}px` }}
        >
          ▶
        </div>
      )
    case "icon_button":
      return (
        <div className="flex items-center gap-1 text-muted-foreground">
          <span>🔘</span>
          <span className="text-xs">{String(props.icon || "action")}</span>
        </div>
      )
    case "spacer":
      return <div style={{ height: `${props.height || 16}px` }} className="w-full border border-dashed border-muted-foreground/20 rounded" />
    default:
      return <div className="text-xs text-muted-foreground">{node.type}</div>
  }
}

function SortableNode({ node, depth = 0 }: { node: DSLNode; depth?: number }) {
  const { selectedId, selectNode, deleteNode } = useBuilderStore()
  const isSelected = selectedId === node.id
  const isLayout = ["container", "row", "column", "stack"].includes(node.type)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.id,
    data: { node },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop-${node.id}`,
    data: { parentId: node.id },
    disabled: !isLayout,
  })

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div
        ref={isLayout ? setDropRef : undefined}
        className={`border-2 rounded-lg p-2 transition-colors ${
          isSelected ? "border-primary bg-primary/5" : "border-transparent hover:border-muted-foreground/30"
        } ${isOver ? "border-primary bg-primary/10" : ""}`}
        onClick={(e) => { e.stopPropagation(); selectNode(node.id) }}
      >
        <div className="flex items-center gap-1 mb-1 min-h-0">
          <button {...attributes} {...listeners} className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity p-0.5">
            <GripVertical className="h-3 w-3 text-muted-foreground" />
          </button>
          <span className="text-[10px] text-muted-foreground/60 font-mono">{node.type}</span>
          {isSelected && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
              onClick={(e) => { e.stopPropagation(); deleteNode(node.id) }}
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          )}
        </div>

        <NodePreview node={node} />

        {isLayout && node.children.length > 0 && (
          <div className="mt-2 space-y-1.5 pl-2">
            {node.children.map((child) => (
              <SortableNode key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        )}

        {isLayout && node.children.length === 0 && (
          <div className="mt-2 border border-dashed border-muted-foreground/20 rounded p-3 text-center">
            <p className="text-xs text-muted-foreground/50">Drop components here</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function CanvasNode({ node }: { node: DSLNode }) {
  return <SortableNode node={node} />
}
```

- [ ] **Step 3: Write src/components/builder/canvas.tsx**

```tsx
"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useBuilderStore } from "@/stores/builder-store"
import { CanvasNode } from "./canvas-node"

export function Canvas() {
  const { nodes } = useBuilderStore()
  const { setNodeRef, isOver } = useDroppable({ id: "canvas-root" })

  return (
    <div className="flex-1 bg-muted/30 p-6 overflow-y-auto">
      <div
        ref={setNodeRef}
        className={`min-h-[600px] rounded-xl border-2 border-dashed p-8 max-w-lg mx-auto transition-colors ${
          isOver ? "border-primary bg-primary/5" : "border-muted-foreground/30"
        } ${nodes.length === 0 ? "flex items-center justify-center" : ""}`}
      >
        <SortableContext items={nodes.map((n) => n.id)} strategy={verticalListSortingStrategy}>
          {nodes.length === 0 ? (
            <div className="text-center space-y-2">
              <p className="text-2xl">🎧</p>
              <p className="text-muted-foreground font-medium">Drag components here</p>
              <p className="text-sm text-muted-foreground/60">
                Start building your player UI from the left panel
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {nodes.map((node) => (
                <CanvasNode key={node.id} node={node} />
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Write src/app/builder/page.tsx**

```tsx
"use client"

import { DndContext, DragOverlay, pointerWithin, type DragStartEvent, type DragEndEvent } from "@dnd-kit/core"
import { useState } from "react"
import { ComponentLibrary } from "@/components/builder/component-library"
import { Canvas } from "@/components/builder/canvas"
import { Inspector } from "@/components/builder/inspector"
import { useBuilderStore } from "@/stores/builder-store"
import type { ComponentType } from "@melodify/dsl"

export default function BuilderPage() {
  const { addNode, nodes } = useBuilderStore()
  const [activeType, setActiveType] = useState<ComponentType | null>(null)

  function handleDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type) {
      setActiveType(event.active.data.current.type as ComponentType)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveType(null)
    const { active, over } = event
    if (!over) return

    const type = active.data.current?.type as ComponentType | undefined
    if (!type) return

    // Dropped on canvas root or a container
    if (over.id === "canvas-root") {
      addNode(type)
    } else if (typeof over.id === "string" && over.id.startsWith("drop-")) {
      const parentId = over.id.replace("drop-", "")
      addNode(type, parentId)
    }
  }

  return (
    <DndContext
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-[calc(100vh-4rem)]">
        <ComponentLibrary />
        <Canvas />
        <Inspector />
      </div>

      <DragOverlay>
        {activeType && (
          <div className="bg-background border-2 border-primary rounded-lg px-4 py-2 shadow-lg">
            <span className="text-sm font-medium">{activeType}</span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: Successful build (Inspector imported but not yet built — may fail; skip if just that).

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat(builder): add component library, canvas, and builder page"
```

---

### Task 18: Builder — Inspector Panel

**Files:**
- Create: `src/components/builder/inspector.tsx`
- Create: `src/components/builder/inspector-fields/cover-fields.tsx`
- Create: `src/components/builder/inspector-fields/text-fields.tsx`
- Create: `src/components/builder/inspector-fields/progress-fields.tsx`
- Create: `src/components/builder/inspector-fields/controls-fields.tsx`
- Create: `src/components/builder/inspector-fields/icon-button-fields.tsx`
- Create: `src/components/builder/inspector-fields/spacer-fields.tsx`
- Create: `src/components/builder/inspector-fields/layout-fields.tsx`

**Interfaces:**
- Consumes: Task 17 (builder page)
- Produces: Dynamic property editor for each component type

- [ ] **Step 1: Write src/components/builder/inspector.tsx**

```tsx
"use client"

import { useBuilderStore } from "@/stores/builder-store"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CoverFields } from "./inspector-fields/cover-fields"
import { TextFields } from "./inspector-fields/text-fields"
import { ProgressFields } from "./inspector-fields/progress-fields"
import { ControlsFields } from "./inspector-fields/controls-fields"
import { IconButtonFields } from "./inspector-fields/icon-button-fields"
import { SpacerFields } from "./inspector-fields/spacer-fields"
import { LayoutFields } from "./inspector-fields/layout-fields"
import { ActionEditor } from "./action-editor"
import type { DSLNode } from "@melodify/dsl"

const FIELDS: Record<string, React.ComponentType<{ node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }>> = {
  cover: CoverFields,
  text: TextFields,
  marquee_text: TextFields,
  progress: ProgressFields,
  controls: ControlsFields,
  play_button: IconButtonFields,
  icon_button: IconButtonFields,
  spacer: SpacerFields,
  container: LayoutFields,
  row: LayoutFields,
  column: LayoutFields,
  stack: LayoutFields,
}

export function Inspector() {
  const { nodes, selectedId, updateNode, deleteNode, exportDSL, clearAll } = useBuilderStore()

  const findNode = (n: DSLNode, id: string): DSLNode | null => {
    if (n.id === id) return n
    for (const child of n.children) {
      const found = findNode(child, id)
      if (found) return found
    }
    return null
  }

  const selectedNode = selectedId ? nodes.reduce<DSLNode | null>(
    (found, n) => found || findNode(n, selectedId), null
  ) : null

  if (!selectedNode) {
    return (
      <div className="w-72 border-l bg-background p-4">
        <div className="text-center text-muted-foreground py-8">
          <p className="text-lg mb-2">📐</p>
          <p className="text-sm">Select a component to edit its properties</p>
        </div>
        <Separator className="my-4" />
        <div className="space-y-2">
          <Button variant="outline" size="sm" className="w-full" onClick={() => {
            const { serializeDSL } = require("@melodify/dsl")
            const dsl = serializeDSL(nodes)
            console.log(JSON.stringify(dsl, null, 2))
            alert("DSL JSON logged to console")
          }}>
            Export JSON
          </Button>
          <Button variant="ghost" size="sm" className="w-full text-destructive" onClick={clearAll}>
            Clear All
          </Button>
        </div>
      </div>
    )
  }

  const FieldsComponent = FIELDS[selectedNode.type]

  return (
    <div className="w-72 border-l bg-background">
      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm capitalize">{selectedNode.type.replace("_", " ")}</h3>
            <Button variant="ghost" size="sm" className="h-6 text-destructive" onClick={() => deleteNode(selectedNode.id)}>
              Delete
            </Button>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">ID</Label>
            <Input value={selectedNode.id} disabled className="text-xs font-mono" />
          </div>

          {FieldsComponent && (
            <FieldsComponent
              node={selectedNode}
              onChange={(patch) => updateNode(selectedNode.id, patch)}
            />
          )}

          {/* Actions editor for icon_button and play_button */}
          {["icon_button", "play_button"].includes(selectedNode.type) && (
            <>
              <Separator />
              <ActionEditor
                node={selectedNode}
                onChange={(patch) => updateNode(selectedNode.id, patch)}
              />
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
```

- [ ] **Step 2: Write field components**

**src/components/builder/inspector-fields/cover-fields.tsx:**
```tsx
"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function CoverFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Size (px)</Label>
        <Input type="number" value={String(node.props.size || 200)}
          onChange={(e) => onChange({ props: { ...node.props, size: Number(e.target.value) } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Radius (px)</Label>
        <Input type="number" value={String(node.props.radius || 16)}
          onChange={(e) => onChange({ props: { ...node.props, radius: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
```

**src/components/builder/inspector-fields/text-fields.tsx:**
```tsx
"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { DSLNode } from "@melodify/dsl"

export function TextFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Field</Label>
        <Select value={String(node.props.field || "title")}
          onValueChange={(v) => onChange({ props: { ...node.props, field: v } })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="title">Title</SelectItem>
            <SelectItem value="artist">Artist</SelectItem>
            <SelectItem value="album">Album</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Font Size</Label>
        <Input type="number" value={String(node.props.fontSize || 18)}
          onChange={(e) => onChange({ props: { ...node.props, fontSize: Number(e.target.value) } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Color</Label>
        <div className="flex items-center gap-2">
          <Input type="color" value={String(node.props.color || "#FFFFFF")} className="w-10 h-8 p-0.5"
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
          <Input value={String(node.props.color || "#FFFFFF")}
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
        </div>
      </div>
    </div>
  )
}
```

**src/components/builder/inspector-fields/progress-fields.tsx:**
```tsx
"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function ProgressFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Color</Label>
        <div className="flex items-center gap-2">
          <Input type="color" value={String(node.props.color || "#FF3B30")} className="w-10 h-8 p-0.5"
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
          <Input value={String(node.props.color || "#FF3B30")}
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Height (px)</Label>
        <Input type="number" value={String(node.props.height || 4)}
          onChange={(e) => onChange({ props: { ...node.props, height: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
```

**src/components/builder/inspector-fields/controls-fields.tsx:**
```tsx
"use client"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { DSLNode } from "@melodify/dsl"

export function ControlsFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Play</Label>
        <Switch checked={node.props.showPlay !== false}
          onCheckedChange={(v) => onChange({ props: { ...node.props, showPlay: v } })} />
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Next</Label>
        <Switch checked={node.props.showNext !== false}
          onCheckedChange={(v) => onChange({ props: { ...node.props, showNext: v } })} />
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Prev</Label>
        <Switch checked={node.props.showPrev !== false}
          onCheckedChange={(v) => onChange({ props: { ...node.props, showPrev: v } })} />
      </div>
    </div>
  )
}
```

**src/components/builder/inspector-fields/icon-button-fields.tsx:**
```tsx
"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function IconButtonFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Icon</Label>
        <Input value={String(node.props.icon || "download")}
          onChange={(e) => onChange({ props: { ...node.props, icon: e.target.value } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Size (px)</Label>
        <Input type="number" value={String(node.props.size || 24)}
          onChange={(e) => onChange({ props: { ...node.props, size: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
```

**src/components/builder/inspector-fields/spacer-fields.tsx:**
```tsx
"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function SpacerFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Height (px)</Label>
        <Input type="number" value={String(node.props.height || 16)}
          onChange={(e) => onChange({ props: { ...node.props, height: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
```

**src/components/builder/inspector-fields/layout-fields.tsx:**
```tsx
"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function LayoutFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Gap (px)</Label>
        <Input type="number" value={String(node.props.gap || 8)}
          onChange={(e) => onChange({ props: { ...node.props, gap: Number(e.target.value) } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Padding (px)</Label>
        <Input type="number" value={String(node.props.padding || 16)}
          onChange={(e) => onChange({ props: { ...node.props, padding: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(builder): add inspector panel with dynamic field components"
```

---

### Task 19: Builder — Action Editor + Export/Import

**Files:**
- Create: `src/components/builder/action-editor.tsx`

**Interfaces:**
- Consumes: Task 18 (inspector)
- Produces: Visual Action DSL editor for icon_button/play_button

- [ ] **Step 1: Write src/components/builder/action-editor.tsx**

```tsx
"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Plus, Trash2 } from "lucide-react"
import type { DSLNode, Action, ActionType } from "@melodify/dsl"
import { ACTION_TYPES } from "@melodify/dsl"

const ACTION_LABELS: Record<ActionType, string> = {
  play: "Play", pause: "Pause", next: "Next", prev: "Previous",
  download: "Download", set_ringtone: "Set Ringtone", like: "Like",
  share: "Share", navigate: "Navigate", toast: "Toast",
}

const ACTION_PAYLOAD_KEYS: Partial<Record<ActionType, string[]>> = {
  download: ["url"],
  set_ringtone: ["file"],
  share: ["url", "text"],
  navigate: ["route"],
  toast: ["text"],
}

export function ActionEditor({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  const actions: Action[] = node.actions.onTap
    ? Array.isArray(node.actions.onTap)
      ? node.actions.onTap as Action[]
      : [node.actions.onTap as Action]
    : []

  function updateActions(newActions: Action[]) {
    onChange({
      actions: {
        onTap: newActions.length === 1 ? newActions[0] : newActions,
      },
    })
  }

  function addAction() {
    updateActions([...actions, { type: "play" }])
  }

  function updateAction(index: number, patch: Partial<Action>) {
    const updated = actions.map((a, i) => (i === index ? { ...a, ...patch } : a))
    updateActions(updated)
  }

  function removeAction(index: number) {
    updateActions(actions.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold">Actions (onTap)</Label>
        <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={addAction}>
          <Plus className="h-3 w-3 mr-1" /> Add
        </Button>
      </div>

      {actions.length === 0 && (
        <p className="text-xs text-muted-foreground">No actions configured. Click "Add" to start.</p>
      )}

      {actions.map((action, index) => (
        <div key={index} className="border rounded-lg p-3 space-y-2 relative">
          <Button
            variant="ghost" size="sm" className="absolute top-1 right-1 h-5 w-5 p-0 text-destructive"
            onClick={() => removeAction(index)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>

          <div className="space-y-1">
            <Label className="text-[10px] text-muted-foreground">Action Type</Label>
            <Select value={action.type}
              onValueChange={(v) => updateAction(index, { type: v as ActionType })}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="text-xs">{ACTION_LABELS[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {ACTION_PAYLOAD_KEYS[action.type]?.map((key) => (
            <div key={key} className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">{key}</Label>
              <Input
                className="h-7 text-xs"
                value={String((action.payload as Record<string, unknown>)?.[key] || "")}
                placeholder={`{{audioUrl}}`}
                onChange={(e) =>
                  updateAction(index, {
                    payload: { ...(action.payload || {}), [key]: e.target.value },
                  })
                }
              />
            </div>
          ))}

          {!ACTION_PAYLOAD_KEYS[action.type] && (
            <p className="text-[10px] text-muted-foreground">No payload needed</p>
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat(builder): add action editor for icon buttons"
```

---

### Task 20: Builder — DSL Export/Import & Toolbar

**Files:**
- Modify: `src/app/builder/page.tsx` (add toolbar with Export/Import buttons)
- Create: `src/components/builder/builder-toolbar.tsx`

**Interfaces:**
- Consumes: Tasks 17–19
- Produces: Export DSL JSON modal, Import DSL JSON, Clear, undo-ready toolbar

- [ ] **Step 1: Write src/components/builder/builder-toolbar.tsx**

```tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useBuilderStore } from "@/stores/builder-store"
import { serializeDSL, validateDSL, checkConstraints, deserializeDSL } from "@melodify/dsl"
import { Download, Upload, Trash2, Copy, Check } from "lucide-react"

export function BuilderToolbar() {
  const { nodes, importDSL, clearAll } = useBuilderStore()
  const [exportOpen, setExportOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState("")
  const [importError, setImportError] = useState("")
  const [copied, setCopied] = useState(false)

  const dsl = serializeDSL(nodes)
  const dslJson = JSON.stringify(dsl, null, 2)

  function handleExport() { setExportOpen(true) }

  function handleCopy() {
    navigator.clipboard.writeText(dslJson)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleImport() {
    try {
      const parsed = JSON.parse(importText)
      const validation = validateDSL(parsed)
      if (!validation.success) {
        setImportError(validation.errors?.map((e) => `${e.path}: ${e.message}`).join(", ") || "Invalid DSL")
        return
      }
      const constraints = checkConstraints(parsed)
      if (!constraints.passed) {
        setImportError(constraints.violations.join(", "))
        return
      }
      const loaded = deserializeDSL(parsed)
      importDSL(loaded)
      setImportOpen(false)
      setImportText("")
      setImportError("")
    } catch {
      setImportError("Invalid JSON format")
    }
  }

  return (
    <div className="border-b bg-background px-4 py-2 flex items-center gap-2">
      <span className="font-semibold text-sm mr-4">UI Builder</span>

      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-1" /> Export JSON
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Export DSL JSON</DialogTitle>
          </DialogHeader>
          <pre className="bg-muted p-4 rounded-lg text-xs overflow-auto max-h-96">{dslJson}</pre>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-1" /> Import JSON
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import DSL JSON</DialogTitle>
          </DialogHeader>
          <Textarea
            className="min-h-48 text-xs font-mono"
            placeholder="Paste DSL JSON here..."
            value={importText}
            onChange={(e) => { setImportText(e.target.value); setImportError("") }}
          />
          {importError && <p className="text-sm text-destructive">{importError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleImport}>Import</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1" />

      <Button variant="ghost" size="sm" className="text-destructive" onClick={clearAll}>
        <Trash2 className="h-4 w-4 mr-1" /> Clear
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Update src/app/builder/page.tsx** — add toolbar import and rendering:

In the builder page, wrap content in a fragment and add `BuilderToolbar` above the DndContext:

```tsx
// Add import at top:
import { BuilderToolbar } from "@/components/builder/builder-toolbar"

// In the return, add before the DndContext:
<BuilderToolbar />
```

- [ ] **Step 3: Update the inspector's hacky require**

Replace `src/components/builder/inspector.tsx` code that uses `require("@melodify/dsl")` with a proper import. Add at the top:

```tsx
import { serializeDSL } from "@melodify/dsl"
```

And replace the Export JSON button's onClick:

```tsx
<Button variant="outline" size="sm" className="w-full" onClick={() => {
  const dsl = serializeDSL(nodes)
  console.log(JSON.stringify(dsl, null, 2))
  alert("DSL JSON logged to console")
}}>
  Export JSON
</Button>
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(builder): add export/import toolbar and DSL serialization"
```

---

## Phase 4: Theme Publishing (Tasks 21–22)

---

### Task 21: Publish Page + DSL Preview Component

**Files:**
- Create: `src/app/marketplace/publish/page.tsx`
- Create: `src/components/shared/dsl-preview.tsx`

**Interfaces:**
- Consumes: Task 20 (builder exports DSL)
- Produces: Working publish flow: paste/edit DSL → fill metadata → submit to API

- [ ] **Step 1: Write src/components/shared/dsl-preview.tsx**

```tsx
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function DSLPreview({ schema }: { schema: unknown }) {
  return (
    <Card>
      <CardHeader className="py-3">
        <CardTitle className="text-sm">DSL Schema</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <pre className="bg-muted p-4 text-xs overflow-auto max-h-64 rounded-b-lg">
          {JSON.stringify(schema, null, 2)}
        </pre>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Write src/app/marketplace/publish/page.tsx**

```tsx
"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DSLPreview } from "@/components/shared/dsl-preview"
import { validateDSL, checkConstraints } from "@melodify/dsl"

export default function PublishPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState("")
  const [category, setCategory] = useState("MINIMAL")
  const [price, setPrice] = useState("0")
  const [schemaJson, setSchemaJson] = useState("")
  const [schema, setSchema] = useState<unknown>(null)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (status === "loading") return <div className="container mx-auto px-4 py-8">Loading...</div>
  if (status === "unauthenticated") { router.push("/api/auth/signin"); return null }

  function handleSchemaChange(text: string) {
    setSchemaJson(text)
    setError("")
    if (!text.trim()) { setSchema(null); return }
    try {
      const parsed = JSON.parse(text)
      const validation = validateDSL(parsed)
      if (!validation.success) {
        setError("Schema validation: " + validation.errors?.map((e) => `${e.path}: ${e.message}`).join(", "))
        setSchema(null)
        return
      }
      const constraints = checkConstraints(parsed)
      if (!constraints.passed) {
        setError(constraints.violations.join(", "))
        setSchema(null)
        return
      }
      setSchema(parsed)
    } catch {
      setError("Invalid JSON format")
      setSchema(null)
    }
  }

  async function handleSubmit() {
    if (!name || !schema) { setError("Name and valid schema are required"); return }
    setSubmitting(true)
    setError("")

    const res = await fetch("/api/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        category,
        price: parseFloat(price),
        schema,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Failed to create theme")
      setSubmitting(false)
      return
    }

    const theme = await res.json()
    router.push(`/marketplace/${theme.id}`)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">Publish Theme</h1>

      <Tabs defaultValue="editor">
        <TabsList className="mb-6">
          <TabsTrigger value="editor">JSON Editor</TabsTrigger>
          <TabsTrigger value="builder">From Builder</TabsTrigger>
        </TabsList>

        <TabsContent value="editor">
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>DSL JSON</Label>
              <Textarea
                className="min-h-48 text-xs font-mono"
                placeholder='Paste your DSL JSON here. Export from the Builder or write manually.'
                value={schemaJson}
                onChange={(e) => handleSchemaChange(e.target.value)}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="builder">
          <div className="text-center py-8 text-muted-foreground">
            <p>Go to the Builder to create your theme, then copy the exported JSON here.</p>
            <Button variant="outline" className="mt-4" onClick={() => router.push("/builder")}>
              Open Builder
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {schema && <DSLPreview schema={schema} />}

      {error && <p className="text-sm text-destructive mt-4">{error}</p>}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Theme Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="My Awesome Theme" />
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your theme..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MINIMAL">Minimal</SelectItem>
                  <SelectItem value="COOL">Cool</SelectItem>
                  <SelectItem value="BUSINESS">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Price ($)</Label>
              <Input type="number" min="0" step="0.99" value={price}
                onChange={(e) => setPrice(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Tags (comma-separated)</Label>
            <Input value={tags} onChange={(e) => setTags(e.target.value)}
              placeholder="dark, minimal, modern" />
          </div>
          <Button onClick={handleSubmit} disabled={submitting || !schema} className="w-full">
            {submitting ? "Publishing..." : "Publish Theme"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add publish page with DSL validation and submission"
```

---

### Task 22: Seed Data — 3 Sample Themes

**Files:**
- Create: `prisma/seed.ts`

**Interfaces:**
- Consumes: Tasks 1–21 (entire app)
- Produces: 3 sample published themes in database

- [ ] **Step 1: Write prisma/seed.ts**

```ts
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  // Create a demo user
  const user = await prisma.user.upsert({
    where: { email: "demo@melodify.dev" },
    update: {},
    create: {
      email: "demo@melodify.dev",
      name: "Demo Artist",
    },
  })

  const themes = [
    {
      name: "Minimal White",
      description: "Clean and minimal player with white cover art and centered controls.",
      tags: ["minimal", "light", "clean"],
      price: 0,
      category: "MINIMAL" as const,
      status: "PUBLISHED" as const,
      schema: {
        version: "1.0.0",
        meta: { name: "Minimal White", description: "Clean minimal player", author: "Demo Artist", tags: ["minimal", "light"] },
        theme: { tokens: { primary: "#FF3B30", textPrimary: "#1A1A1A", background: "#FFFFFF", radius: 12 } },
        bindings: { title: "player.title", artist: "player.artist", progress: "player.progress", audioUrl: "player.url" },
        layout: {
          id: "root", type: "column", props: { gap: 16, padding: 24 }, style: { backgroundColor: "#FFFFFF" }, children: [
            { id: "cover1", type: "cover", props: { size: 220, radius: 12 }, style: {}, children: [], visible: true, actions: {} },
            { id: "title1", type: "text", props: { field: "title", fontSize: 22, color: "#1A1A1A", fontWeight: "bold", align: "center" }, style: {}, children: [], visible: true, actions: {} },
            { id: "artist1", type: "text", props: { field: "artist", fontSize: 16, color: "#8E8E93", fontWeight: "normal", align: "center" }, style: {}, children: [], visible: true, actions: {} },
            { id: "prog1", type: "progress", props: { color: "#FF3B30", height: 4 }, style: {}, children: [], visible: true, actions: {} },
            { id: "ctrl1", type: "controls", props: { showPlay: true, showNext: true, showPrev: true }, style: {}, children: [], visible: true, actions: {} },
          ], visible: true, actions: {},
        },
      },
    },
    {
      name: "Dark Neon",
      description: "Dark gradient background with neon accents and a bold, energetic feel.",
      tags: ["dark", "neon", "cool"],
      price: 2.99,
      category: "COOL" as const,
      status: "PUBLISHED" as const,
      schema: {
        version: "1.0.0",
        meta: { name: "Dark Neon", description: "Energetic neon player", author: "Demo Artist", tags: ["dark", "neon", "cool"] },
        theme: { tokens: { primary: "#00FF88", textPrimary: "#FFFFFF", textSecondary: "#AAAAAA", radius: 8 } },
        bindings: { title: "player.title", artist: "player.artist" },
        layout: {
          id: "root", type: "stack", props: {}, style: { background: "linear-gradient(180deg, #0A0A0A, #1A1A2E)" }, children: [
            { id: "cover2", type: "cover", props: { size: 200, radius: 8 }, style: { boxShadow: "0 0 20px rgba(0,255,136,0.3)" }, children: [], visible: true, actions: {} },
            { id: "title2", type: "text", props: { field: "title", fontSize: 20, color: "#FFFFFF", fontWeight: "bold", align: "left" }, style: { marginLeft: "16px" }, children: [], visible: true, actions: {} },
            { id: "artist2", type: "text", props: { field: "artist", fontSize: 14, color: "#AAAAAA", fontWeight: "normal", align: "left" }, style: { marginLeft: "16px" }, children: [], visible: true, actions: {} },
            { id: "prog2", type: "progress", props: { color: "#00FF88", height: 3 }, style: {}, children: [], visible: true, actions: {} },
            { id: "row_ctrl", type: "row", props: { gap: 24, padding: 16 }, style: { justifyContent: "center" }, children: [
              { id: "like_btn", type: "icon_button", props: { icon: "heart", size: 22 }, style: {}, children: [], visible: true, actions: { onTap: { type: "like" } } },
              { id: "play_btn", type: "play_button", props: { size: 56 }, style: {}, children: [], visible: true, actions: { onTap: { type: "play" } } },
              { id: "dl_btn", type: "icon_button", props: { icon: "download", size: 22 }, style: {}, children: [], visible: true, actions: { onTap: { type: "download", payload: { url: "{{audioUrl}}" } } } },
            ], visible: true, actions: {} },
          ], visible: true, actions: {},
        },
      },
    },
    {
      name: "Business Pro",
      description: "Professional layout with clean typography, suited for podcasts and audiobooks.",
      tags: ["business", "professional", "podcast"],
      price: 4.99,
      category: "BUSINESS" as const,
      status: "PUBLISHED" as const,
      schema: {
        version: "1.0.0",
        meta: { name: "Business Pro", description: "Professional audio player", author: "Demo Artist", tags: ["business", "professional"] },
        theme: { tokens: { primary: "#2563EB", textPrimary: "#1E293B", textSecondary: "#64748B", radius: 6 } },
        bindings: { title: "player.title", artist: "player.artist", progress: "player.progress" },
        layout: {
          id: "root", type: "row", props: { gap: 16, padding: 16 }, style: { backgroundColor: "#F8FAFC", alignItems: "center" }, children: [
            { id: "cover3", type: "cover", props: { size: 80, radius: 6 }, style: {}, children: [], visible: true, actions: {} },
            { id: "info_col", type: "column", props: { gap: 4 }, style: { flex: 1 }, children: [
              { id: "title3", type: "text", props: { field: "title", fontSize: 16, color: "#1E293B", fontWeight: "600", align: "left" }, style: {}, children: [], visible: true, actions: {} },
              { id: "artist3", type: "text", props: { field: "artist", fontSize: 13, color: "#64748B", fontWeight: "normal", align: "left" }, style: {}, children: [], visible: true, actions: {} },
              { id: "prog3", type: "progress", props: { color: "#2563EB", height: 3 }, style: {}, children: [], visible: true, actions: {} },
            ], visible: true, actions: {} },
            { id: "play3", type: "play_button", props: { size: 44 }, style: {}, children: [], visible: true, actions: { onTap: { type: "play" } } },
          ], visible: true, actions: {},
        },
      },
    },
  ]

  for (const theme of themes) {
    await prisma.theme.create({
      data: {
        ...theme,
        authorId: user.id,
      },
    })
    console.log(`Created theme: ${theme.name}`)
  }

  console.log("Seed complete!")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
```

- [ ] **Step 2: Add seed script to package.json**

Add to root `package.json` in the `scripts` section:
```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

- [ ] **Step 3: Install tsx for seed execution**

```bash
npm install -D tsx
```

- [ ] **Step 4: Run seed**

```bash
npx prisma db seed
```

Expected: 3 themes created with demo user.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add seed data with 3 sample themes"
```

---

## Phase 5: Polish & Verification (Tasks 23–25)

---

### Task 23: Fix Build Issues & Type Errors

**Files:**
- Various — fix any TypeScript/build errors across the project

- [ ] **Step 1: Full type check**

```bash
npx tsc --noEmit
```

Fix any remaining type errors. Common issues to watch:
- `@melodify/dsl` imports — ensure workspace resolution works with Next.js. Add to `next.config.ts`:

```ts
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@melodify/dsl", "@melodify/db"],
}

export default nextConfig
```

- [ ] **Step 2: Full build**

```bash
npm run build
```

Expected: Success with no errors.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "fix: resolve build issues and TypeScript errors"
```

---

### Task 24: Add `.env.local` and Verify DB Migration

- [ ] **Step 1: Have the user create `.env.local` from `.env.example`** — user provides actual PostgreSQL credentials.

- [ ] **Step 2: Run Prisma migration**

```bash
npx prisma migrate dev --name init
```

Expected: Tables created in remote PostgreSQL.

- [ ] **Step 3: Run seed**

```bash
npx prisma db seed
```

Expected: Demo themes inserted.

- [ ] **Step 4: Start dev server and smoke test**

```bash
npm run dev
```

Verify:
1. http://localhost:3000 — landing page loads
2. http://localhost:3000/builder — builder loads, can drag components
3. http://localhost:3000/marketplace — shows 3 seed themes
4. http://localhost:3000/api/themes — returns JSON with themes

---

### Task 25: Final Verification

- [ ] **Step 1: End-to-end flow test**

1. Open Builder → drag Cover, Text, Progress, Controls → Export JSON
2. Sign in → Publish Theme → paste JSON → submit
3. Marketplace → verify new theme appears
4. Theme detail page → verify display

- [ ] **Step 2: Constraint tests**

1. Try importing DSL with >20 nodes → should reject
2. Try importing DSL with >5 depth → should reject
3. Try importing invalid component type → Zod should reject

- [ ] **Step 3: Commit any final fixes**

```bash
git add -A && git commit -m "chore: final verification and polish"
```

---

## Summary

**25 tasks** across 5 phases:

| Phase | Tasks | Deliverable |
|-------|-------|-------------|
| 0: Scaffolding | 1–4 | Next.js + Tailwind + shadcn/ui + Prisma + NextAuth |
| 1: DSL Engine | 5–10 | Types, Zod validation, expression resolver, serializer, constraints |
| 2: API & Pages | 11–15 | REST API routes, homepage, navbar, marketplace pages |
| 3: UI Builder | 16–20 | Zustand store, drag-drop canvas, inspector, action editor, export/import |
| 4: Publishing | 21–22 | Publish page, seed data (3 sample themes) |
| 5: Polish | 23–25 | Build fixes, migration, e2e verification |

**Estimated implementation time:** ~3-4 hours (agent-driven)
