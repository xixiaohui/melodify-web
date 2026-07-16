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
  if (!theme) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (theme.authorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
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
