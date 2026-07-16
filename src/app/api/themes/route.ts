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
