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
