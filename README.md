# 🎧 Melodify — Player UI Platform

A web platform where users **drag and drop** to create music player UIs (low-code), output **JSON DSL Schema**, publish as **Themes**, and browse a **Theme Marketplace**. Flutter clients dynamically load and render the DSL.

---

## 🎯 Architecture

```
Web Builder  →  JSON DSL Schema  →  REST API  →  PostgreSQL
     ↓                                          ↓
Zustand Store                            Theme Marketplace
     ↓                                          ↓
 Export JSON                            Flutter Renderer
```

The Web Builder produces a standardized **Player UI DSL** (domain-specific language) that describes:
- **Layout structure** (column, row, stack, container)
- **Component properties** (cover size, text color, progress height)
- **Data bindings** (`{{player.title}}` → runtime song title)
- **Actions** (onTap → download, like, share, set_ringtone)
- **Theme tokens** (colors, radius, spacing)
- **Animations** (rotate on play, fade on pause)

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict) |
| UI | Tailwind CSS v4 + shadcn/ui v4 (Base UI) |
| Drag & Drop | dnd-kit |
| State | Zustand |
| Validation | Zod v4 |
| ORM | Prisma 7 + PostgreSQL adapter |
| Auth | NextAuth.js v5 |
| Icons | Lucide React |

---

## 📁 Project Structure

```
melodify-web/
├── packages/
│   ├── dsl/src/                    # 🔧 DSL Engine (pure TypeScript)
│   │   ├── types.ts                #   DSLNode, PlayerDSL, Action, AnimationDef
│   │   ├── schema/                 #   Zod validation (node, theme, action)
│   │   ├── resolver/               #   Expression/Binding/Token resolvers
│   │   ├── serializer.ts           #   Node[] → PlayerDSL JSON
│   │   └── constraints.ts          #   maxNodes ≤ 20, maxDepth ≤ 5
│   ├── db/src/                     # 📦 Prisma client singleton
│   └── ui/src/                     # 🎨 Shared UI package
│
├── src/
│   ├── app/
│   │   ├── builder/                # 🏗  UI Builder page
│   │   ├── marketplace/            # 🛒  Theme list / detail / publish / my themes
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/ #    NextAuth handler
│   │   │   ├── themes/             #    Theme CRUD + publish
│   │   │   └── me/                 #    User profile + user themes
│   │   ├── layout.tsx              #    Root layout (SessionProvider + Navbar)
│   │   └── page.tsx                #    Landing page
│   │
│   ├── components/
│   │   ├── builder/                # Component Library · Canvas · Inspector
│   │   │   ├── inspector-fields/   #   Per-type property editors (8 components)
│   │   │   └── action-editor.tsx   #   Visual Action DSL builder
│   │   ├── marketplace/            # ThemeCard · ThemeGrid
│   │   └── shared/                 # Navbar · DSLPreview
│   │
│   ├── stores/
│   │   └── builder-store.ts        # Zustand: nodes, add/update/delete/select
│   └── lib/
│       └── auth.ts                 # NextAuth configuration
│
├── prisma/
│   ├── schema.prisma               # User · Theme · Account · Session
│   └── seed.ts                     # 3 sample themes
│
├── prisma.config.ts                # Prisma CLI config
├── .env.example                    # Environment template
└── components.json                 # shadcn/ui config
```

---

## 🧠 Player UI DSL v1.0

### Top-Level Structure

```json
{
  "version": "1.0.0",
  "meta": { "name": "Dark Neon", "tags": ["dark", "cool"] },
  "theme": { "tokens": { "primary": "#00FF88", "radius": 8 } },
  "bindings": { "title": "player.title", "audioUrl": "player.url" },
  "layout": { "type": "column", "children": [...] }
}
```

### Node Protocol

```ts
type DSLNode = {
  id: string
  type: ComponentType    // container | cover | text | progress | controls | ...
  props: {}              // { size: 200, color: "#fff", field: "title" }
  style: {}              // { backgroundColor: "#000" }
  children: DSLNode[]
  visible: boolean | "{{player.isPlaying}}"
  actions: { onTap: Action | Action[] }
  animation?: { type: "rotate", duration: 20000, loop: true }
}
```

### Component Types

| Category | Components |
|----------|-----------|
| Layout | `container` `row` `column` `stack` |
| Content | `cover` `text` `marquee_text` |
| Player | `progress` `controls` `play_button` |
| Interaction | `icon_button` (unified action entry) |
| Utility | `spacer` |

### Expression System

| Pattern | Example | Result |
|---------|---------|--------|
| Variable | `{{title}}` | Runtime value of `player.title` |
| Boolean | `{{player.isPlaying}}` | Used in `visible` field |
| Ternary | `{{player.isPlaying ? '#fff' : '#999'}}` | Conditional styling |
| Token | `$primary` | Resolved from theme tokens |

### Action DSL

`icon_button` + action replaces all dedicated action buttons:

```json
{
  "type": "icon_button",
  "props": { "icon": "download" },
  "actions": {
    "onTap": [
      { "type": "download", "payload": { "url": "{{audioUrl}}" } },
      { "type": "toast", "payload": { "text": "Downloaded!" } }
    ]
  }
}
```

Built-in action types: `play` `pause` `next` `prev` `download` `set_ringtone` `like` `share` `navigate` `toast`

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22+
- PostgreSQL (remote or local)
- npm

### 1. Clone & Install

```bash
git clone <repo-url>
cd melodify-web
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL="postgresql://user:password@host:5432/melodify"
AUTH_SECRET="your-secret"          # generate: npx auth secret
AUTH_URL="http://localhost:3000"
PLATFORM_FEE_RATE="0.30"          # 30% platform fee
```

### 3. Database Setup

```bash
# Push schema to database
npx prisma db push

# Seed sample themes
npx prisma db seed
```

> **Note:** If your PostgreSQL user lacks `CREATE DATABASE` permission, use `prisma db push` instead of `prisma migrate dev`.

### 4. Start Dev Server

```bash
npm run dev
```

Open **http://localhost:3000**.

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/themes` | No | List themes (`?category=COOL&sort=hot&page=1&q=dark`) |
| `POST` | `/api/themes` | Yes | Create draft theme |
| `GET` | `/api/themes/[id]` | No | Get theme detail |
| `PATCH` | `/api/themes/[id]` | Yes | Update draft (owner only) |
| `DELETE` | `/api/themes/[id]` | Yes | Delete theme (owner only) |
| `POST` | `/api/themes/[id]/publish` | Yes | Publish theme (owner only) |
| `GET` | `/api/me` | Yes | Current user profile |
| `GET` | `/api/me/themes` | Yes | User's themes (`?status=draft`) |
| `*` | `/api/auth/[...nextauth]` | - | NextAuth.js handler |

### Example: Filter Themes

```bash
# Get all minimal themes, sorted by downloads
curl "http://localhost:3000/api/themes?category=MINIMAL&sort=hot"

# Search themes by keyword
curl "http://localhost:3000/api/themes?q=neon"
```

---

## 🏗 UI Builder

The Builder is a **drag-and-drop low-code editor** with a three-column layout:

```
┌──────────────┬─────────────────┬──────────────┐
│  Component   │                 │  Inspector   │
│  Library     │     Canvas      │  (properties)│
│              │                 │              │
│  ▣ Container │  ┌───────────┐  │  Type: cover │
│  🖼 Cover    │  │ 🖼 Album  │  │  Size: 200   │
│  T  Text     │  │ ♫ Song   │  │  Radius: 16  │
│  ⚡ Progress │  │ ▶ Play   │  │              │
│  ◉ Controls  │  └───────────┘  │  Actions:    │
│  🔘 Icon Btn │                 │  onTap→play  │
│  ↔ Spacer    │  drop targets   │              │
└──────────────┴─────────────────┴──────────────┘
```

### Workflow

1. **Drag** components from the left panel into the canvas
2. **Select** a component to edit its properties in the Inspector
3. **Configure** actions (onTap → download, like, share...)
4. **Export** JSON → copy or download the DSL
5. **Publish** on the Marketplace

### Features

- ✅ Drag from library to canvas
- ✅ Nested containers (drop into layout components)
- ✅ Reorder via drag handles
- ✅ Delete with one click
- ✅ Per-type property editors (8 component types)
- ✅ Visual Action DSL editor (with payload fields)
- ✅ Export/Import JSON DSL with validation
- ✅ Real-time JSON preview

---

## 🛒 Theme Marketplace

### Creator Economy

- Users publish themes as **free** or **paid** (set price)
- Platform fee: 30% (configurable via `PLATFORM_FEE_RATE`)
- Categories: `MINIMAL` | `COOL` | `BUSINESS`

### Sample Themes (seeded)

| Name | Price | Category | Description |
|------|-------|----------|-------------|
| Minimal White | Free | MINIMAL | Clean player with white cover and centered controls |
| Dark Neon | $2.99 | COOL | Dark background with neon green accents |
| Business Pro | $4.99 | BUSINESS | Professional podcast/audiobook layout |

---

## 🔒 Security & Constraints

| Constraint | Value |
|------------|-------|
| Max nodes per DSL | ≤ 20 |
| Max nesting depth | ≤ 5 |
| Unrecognized components | Ignored (graceful fallback) |
| Missing fields | Default values applied |
| Expression engine | No `eval`, whitelist-only field access |
| Auth | JWT via NextAuth, guards on mutation endpoints |
| Owner-only | Themes editable only by creator |

---

## 🔮 Next Phase

- AI-generated UI (describe style → output DSL JSON)
- Stripe payment integration
- Theme ratings & reviews
- WebSocket real-time preview
- Flutter renderer (separate repo)
- Theme analytics dashboard

---

## 📄 License

MIT
