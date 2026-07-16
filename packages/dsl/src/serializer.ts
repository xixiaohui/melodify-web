import { DSLNode, PlayerDSL, ThemeMeta, ThemeTokens } from "./types"

export function serializeDSL(
  nodes: DSLNode[],
  meta?: ThemeMeta,
  theme?: { tokens?: ThemeTokens }
): PlayerDSL {
  const layout: DSLNode =
    nodes.length === 1
      ? nodes[0]
      : {
          id: "root",
          type: "column",
          props: {},
          style: {},
          children: nodes,
          visible: true,
          actions: {},
        }

  return {
    version: "1.0.0",
    meta: meta || {},
    theme: theme || {},
    bindings: {},
    layout,
  }
}

export function deserializeDSL(dsl: PlayerDSL): DSLNode[] {
  return [dsl.layout]
}

export function extractMeta(dsl: PlayerDSL): ThemeMeta {
  return dsl.meta || {}
}
