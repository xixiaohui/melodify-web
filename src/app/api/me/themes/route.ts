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
