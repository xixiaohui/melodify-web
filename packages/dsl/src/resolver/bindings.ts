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
    actions: resolveActions(node.actions, context) as typeof node.actions,
    animation: node.animation
      ? {
          ...node.animation,
          condition: node.animation.condition
            ? resolveExpression(node.animation.condition, context)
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
