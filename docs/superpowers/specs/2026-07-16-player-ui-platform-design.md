# Player UI Platform — Design Spec

**Date:** 2026-07-16
**Status:** Approved
**Repo:** melodify-web

---

## Overview

Build a web platform where users drag-and-drop to create music player UIs (low-code), output JSON DSL Schema, publish as Themes, and browse a Theme Marketplace. Flutter clients dynamically load and render the DSL.

This repo (`melodify-web`) covers the Web Builder, DSL Engine, API, and Marketplace. Flutter renderer is a separate project.

---

## Architecture

Single Next.js App Router application containing all modules:

```
melodify-web/
├── /builder              → UI Builder (drag-drop player builder)
├── /marketplace          → Theme Marketplace (browse/detail/publish)
├── /api/*                → REST API (themes CRUD, users, auth)
│
├── packages/dsl          → DSL Engine (types, validation, resolver, serializer)
├── packages/ui           → shared UI components (shadcn/ui base)
├── packages/db           → Prisma Client singleton
│
├── prisma/schema.prisma  → User + Theme models
└── src/
    ├── app/              → App Router pages
    ├── stores/           → Zustand stores
    ├── components/       → React components
    └── lib/              → auth config, utilities
```

### Data Flow

```
Component Drag-In → Zustand Canvas State → DSL Engine serialize → JSON Schema
                                                                     ↓
                                                              API → PostgreSQL
                                                                     ↓
                                                         Marketplace display
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 App Router |
| Language | TypeScript (strict) |
| UI | Tailwind CSS + shadcn/ui |
| Drag & Drop | dnd-kit |
| State Management | Zustand |
| Validation | Zod |
| ORM | Prisma |
| Database | PostgreSQL (remote) |
| Auth | NextAuth.js v5 |
| Storage | Local filesystem → migrate to S3 |

---

## DSL Engine (`packages/dsl`)

Framework-independent, pure TypeScript. The core engine of the platform.

### Structure

```
packages/dsl/src/
├── types.ts           # DSLNode, PlayerDSL, Action, AnimationDef, ThemeTokens
├── schema/
│   ├── node.ts        # Zod schema for Node
│   ├── theme.ts       # Zod schema for Theme tokens
│   ├── action.ts      # Zod schema for Action DSL
│   └── index.ts       # Top-level PlayerDSL schema + validate()
├── resolver/
│   ├── bindings.ts    # {{title}} → player.title mapping resolution
│   ├── tokens.ts      # $primary → #FF3B30 token resolution
│   └── expressions.ts # Ternary expression evaluator (whitelist only, no eval)
├── serializer.ts      # BuilderState nodes → PlayerDSL JSON
├── constraints.ts     # maxNodes=20, maxDepth=5 enforcement
└── index.ts
```

### Core Types

```ts
type ComponentType = 'container' | 'row' | 'column' | 'stack'
                   | 'cover' | 'text' | 'marquee_text'
                   | 'progress' | 'controls' | 'play_button'
                   | 'icon_button' | 'spacer'

type DSLNode = {
  id: string
  type: ComponentType
  props: Record<string, any>
  style: Record<string, any>
  children: DSLNode[]
  visible: boolean | string       // true | "{{player.isPlaying}}"
  actions: ActionMap              // { onTap: Action | Action[] }
  animation?: AnimationDef
}

type Action = {
  type: 'play' | 'pause' | 'next' | 'prev'
        | 'download' | 'set_ringtone' | 'like' | 'share'
        | 'navigate' | 'toast'
  payload?: Record<string, any>
  condition?: string
}

type PlayerDSL = {
  version: '1.0.0'
  meta: ThemeMeta
  theme: ThemeTokens
  bindings: Record<string, string>
  layout: DSLNode
}
```

### Expression Engine (safe)

- `{{title}}` → variable substitution from PlayerState
- `{{player.isPlaying}}` → boolean for `visible` toggle
- `{{player.isPlaying ? '#fff' : '#999'}}` → ternary expressions
- **No eval.** Whitelist-only field access. Simple recursive descent parser.

---

## UI Builder (`/builder`)

### Layout

```
┌──────────────────┬────────────────────┬──────────────────┐
│ Component Library│      Canvas        │    Inspector     │
│ (left)           │    (center)        │   (right)        │
│                  │                    │                  │
│ Drag components  │  Drop targets      │  Property forms  │
│ from here        │  Sort / nest       │  Action editor   │
└──────────────────┴────────────────────┴──────────────────┘
```

### Zustand Store

```ts
type BuilderState = {
  nodes: DSLNode[]
  selectedId: string | null

  addNode: (type: ComponentType, parentId?: string) => void
  updateNode: (id: string, patch: Partial<DSLNode>) => void
  deleteNode: (id: string) => void
  moveNode: (id: string, toIndex: number, parentId?: string) => void
  selectNode: (id: string | null) => void
  exportDSL: () => PlayerDSL
  importDSL: (dsl: PlayerDSL) => void
}
```

### Drag & Drop (dnd-kit)

- **Library → Canvas:** `DndContext` with `onDragEnd` detecting drop into canvas area, calls `addNode(type)`
- **Canvas reorder:** `SortableContext` for vertical ordering of sibling nodes
- **Nesting:** container/row/column/stack act as drop targets for child nodes
- **Visual feedback:** `DragOverlay` shows component preview during drag

### Inspector

Dynamic forms rendered by component type, using shadcn/ui Form + Select + Slider + ColorPicker:

| Component | Editable Props |
|-----------|---------------|
| container | layout direction, gap, padding, bg |
| cover | size, radius, shadow |
| text | field (title/artist/album), fontSize, color, weight, align |
| marquee_text | field, fontSize, color, speed |
| progress | color, height, thumbStyle |
| controls | showPlay, showNext, showPrev, layout |
| play_button | icon, size |
| icon_button | icon name, action config |
| spacer | height, width |

### Action Editor

When `icon_button` selected, Inspector shows:
1. Event selector: `onTap`
2. Action type dropdown: download, set_ringtone, like, share, play, pause, next, prev, navigate, toast
3. Payload fields (dynamic by action type)
4. Action chain support (add/remove/reorder actions)

---

## Theme Marketplace (`/marketplace`)

### Routes

| Route | Content |
|-------|---------|
| `/marketplace` | Theme list: search, category tabs (All/Minimal/Cool/Business), sort (Hot/New), card grid |
| `/marketplace/[id]` | Detail: large preview, component tree, author info, tags, price, download count, action button |
| `/marketplace/publish` | Form: name, description, tags, category, price, DSL preview, preview image upload |
| `/marketplace/me` | My themes: created + downloaded |

### Creator Economy

- Free themes: price = 0
- Paid themes: price > 0, platform fee 30% (configurable via `PLATFORM_FEE_RATE` env)
- MVP shows pricing; actual payments via Stripe in next phase

---

## Database (Prisma + PostgreSQL)

```prisma
model User {
  id       String  @id @default(cuid())
  name     String?
  email    String  @unique
  image    String?
  themes   Theme[]
  accounts Account[]      // NextAuth
  sessions Session[]      // NextAuth
}

model Theme {
  id          String   @id @default(cuid())
  name        String
  description String
  authorId    String
  author      User     @relation(fields: [authorId], references: [id])
  schema      Json              // PlayerDSL JSON
  previewUrl  String?
  tags        String[]          // e.g. ["minimal", "dark"]
  price       Float    @default(0)
  downloads   Int      @default(0)
  category    Category @default(MINIMAL)
  status      Status   @default(DRAFT)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum Category { MINIMAL COOL BUSINESS }
enum Status   { DRAFT PUBLISHED }
```

---

## API Routes

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/[...nextauth]` | * | No | NextAuth handler |
| `/api/themes` | GET | No | List themes (`?category=&sort=hot\|new&page=&q=`) |
| `/api/themes` | POST | Yes | Create draft theme |
| `/api/themes/[id]` | GET | No | Get theme detail |
| `/api/themes/[id]` | PATCH | Yes | Update draft (owner only) |
| `/api/themes/[id]` | DELETE | Yes | Delete (owner only) |
| `/api/themes/[id]/publish` | POST | Yes | Publish (owner only) |
| `/api/me` | GET | Yes | Current user info |
| `/api/me/themes` | GET | Yes | My themes |

---

## Security Constraints

- Max nodes per DSL: ≤ 20
- Max nesting depth: ≤ 5
- Unrecognized components: ignored
- Missing fields: fallback to defaults
- Expression whitelist: only PlayerState fields, no eval
- Auth guards on mutation endpoints
- Owner-only mutations on themes

---

## Directory Structure (Final)

```
melodify-web/
├── .env.example
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── components.json                    # shadcn/ui config
├── prisma/
│   └── schema.prisma
├── public/
│   └── previews/
├── packages/
│   ├── dsl/
│   │   ├── src/
│   │   │   ├── types.ts
│   │   │   ├── schema/
│   │   │   ├── resolver/
│   │   │   ├── serializer.ts
│   │   │   ├── constraints.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── ui/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── db/
│       ├── src/
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── builder/
│   │   │   └── page.tsx
│   │   ├── marketplace/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   ├── publish/
│   │   │   │   └── page.tsx
│   │   │   └── me/
│   │   │       └── page.tsx
│   │   └── api/
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts
│   │       ├── themes/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       └── publish/
│   │       │           └── route.ts
│   │       └── me/
│   │           ├── route.ts
│   │           └── themes/
│   │               └── route.ts
│   ├── stores/
│   │   └── builder-store.ts
│   ├── components/
│   │   ├── builder/
│   │   │   ├── component-library.tsx
│   │   │   ├── canvas.tsx
│   │   │   ├── canvas-node.tsx
│   │   │   ├── inspector.tsx
│   │   │   ├── inspector-fields/
│   │   │   └── action-editor.tsx
│   │   ├── marketplace/
│   │   │   ├── theme-card.tsx
│   │   │   ├── theme-grid.tsx
│   │   │   └── publish-form.tsx
│   │   └── shared/
│   │       └── dsl-preview.tsx
│   └── lib/
│       ├── auth.ts
│       └── utils.ts
```

---

## Out of Scope (Next Phase)

- AI-generated UI (style → JSON)
- Payments (Stripe integration)
- Theme ratings/reviews
- WebSocket real-time preview
- Flutter renderer (separate repo)
