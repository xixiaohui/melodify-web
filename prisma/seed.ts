import { PrismaClient } from "./generated/client"
import { PrismaPg } from "@prisma/adapter-pg"

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL || "postgresql://localhost:5432/melodify",
  }),
})

const MINIMAL_THEME_SCHEMA = {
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
}

const DARK_NEON_SCHEMA = {
  version: "1.0.0",
  meta: { name: "Dark Neon", description: "Energetic neon player", author: "Demo Artist", tags: ["dark", "neon", "cool"] },
  theme: { tokens: { primary: "#00FF88", textPrimary: "#FFFFFF", textSecondary: "#AAAAAA", radius: 8 } },
  bindings: { title: "player.title", artist: "player.artist", audioUrl: "player.url" },
  layout: {
    id: "root", type: "stack", props: {}, style: {}, children: [
      { id: "cover2", type: "cover", props: { size: 200, radius: 8 }, style: {}, children: [], visible: true, actions: {} },
      { id: "title2", type: "text", props: { field: "title", fontSize: 20, color: "#FFFFFF", fontWeight: "bold", align: "left" }, style: {}, children: [], visible: true, actions: {} },
      { id: "artist2", type: "text", props: { field: "artist", fontSize: 14, color: "#AAAAAA", fontWeight: "normal", align: "left" }, style: {}, children: [], visible: true, actions: {} },
      { id: "prog2", type: "progress", props: { color: "#00FF88", height: 3 }, style: {}, children: [], visible: true, actions: {} },
      { id: "row_ctrl", type: "row", props: { gap: 24, padding: 16 }, style: {}, children: [
        { id: "like_btn", type: "icon_button", props: { icon: "heart", size: 22 }, style: {}, children: [], visible: true, actions: { onTap: { type: "like" } } },
        { id: "play_btn", type: "play_button", props: { size: 56 }, style: {}, children: [], visible: true, actions: { onTap: { type: "play" } } },
        { id: "dl_btn", type: "icon_button", props: { icon: "download", size: 22 }, style: {}, children: [], visible: true, actions: { onTap: { type: "download", payload: { url: "{{audioUrl}}" } } } },
      ], visible: true, actions: {} },
    ], visible: true, actions: {},
  },
}

const BUSINESS_SCHEMA = {
  version: "1.0.0",
  meta: { name: "Business Pro", description: "Professional audio player", author: "Demo Artist", tags: ["business", "professional"] },
  theme: { tokens: { primary: "#2563EB", textPrimary: "#1E293B", textSecondary: "#64748B", radius: 6 } },
  bindings: { title: "player.title", artist: "player.artist", progress: "player.progress" },
  layout: {
    id: "root", type: "row", props: { gap: 16, padding: 16 }, style: { backgroundColor: "#F8FAFC" }, children: [
      { id: "cover3", type: "cover", props: { size: 80, radius: 6 }, style: {}, children: [], visible: true, actions: {} },
      { id: "info_col", type: "column", props: { gap: 4 }, style: {}, children: [
        { id: "title3", type: "text", props: { field: "title", fontSize: 16, color: "#1E293B", fontWeight: "600", align: "left" }, style: {}, children: [], visible: true, actions: {} },
        { id: "artist3", type: "text", props: { field: "artist", fontSize: 13, color: "#64748B", fontWeight: "normal", align: "left" }, style: {}, children: [], visible: true, actions: {} },
        { id: "prog3", type: "progress", props: { color: "#2563EB", height: 3 }, style: {}, children: [], visible: true, actions: {} },
      ], visible: true, actions: {} },
      { id: "play3", type: "play_button", props: { size: 44 }, style: {}, children: [], visible: true, actions: { onTap: { type: "play" } } },
    ], visible: true, actions: {},
  },
}

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@melodify.dev" },
    update: {},
    create: {
      email: "demo@melodify.dev",
      name: "Demo Artist",
    },
  })

  const themes = [
    { name: "Minimal White", description: "Clean and minimal player with white cover art and centered controls.", tags: ["minimal", "light", "clean"], price: 0, category: "MINIMAL" as const, status: "PUBLISHED" as const, schema: MINIMAL_THEME_SCHEMA },
    { name: "Dark Neon", description: "Dark gradient background with neon accents and a bold, energetic feel.", tags: ["dark", "neon", "cool"], price: 2.99, category: "COOL" as const, status: "PUBLISHED" as const, schema: DARK_NEON_SCHEMA },
    { name: "Business Pro", description: "Professional layout with clean typography, suited for podcasts and audiobooks.", tags: ["business", "professional", "podcast"], price: 4.99, category: "BUSINESS" as const, status: "PUBLISHED" as const, schema: BUSINESS_SCHEMA },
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
