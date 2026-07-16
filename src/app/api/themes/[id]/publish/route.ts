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

  const validation = validateDSL(theme.schema as Record<string, unknown>)
  if (!validation.success) {
    return NextResponse.json({ error: "Schema validation failed", details: validation.errors }, { status: 400 })
  }
  const constraints = checkConstraints({ layout: (theme.schema as Record<string, unknown>).layout as never })
  if (!constraints.passed) {
    return NextResponse.json({ error: "Constraints check failed", details: constraints.violations }, { status: 400 })
  }

  const updated = await prisma.theme.update({
    where: { id },
    data: { status: "PUBLISHED" },
  })

  return NextResponse.json(updated)
}
