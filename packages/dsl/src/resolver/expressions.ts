/**
 * Safe expression resolver. No eval.
 * Supports: {{var}}, {{var ? 'a' : 'b'}}, {{nested.prop}}
 */
export function resolveExpression(
  expr: string,
  context: Record<string, unknown>
): string {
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
