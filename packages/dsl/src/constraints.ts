import { DSLNode, PlayerDSL } from "./types"

const MAX_NODES = 20
const MAX_DEPTH = 5

export type ConstraintResult = {
  passed: boolean
  violations: string[]
}

function countNodes(node: DSLNode): number {
  let count = 1
  for (const child of node.children) {
    count += countNodes(child)
  }
  return count
}

function maxDepth(node: DSLNode): number {
  if (node.children.length === 0) return 1
  return 1 + Math.max(...node.children.map(maxDepth))
}

export function checkConstraints(dsl: PlayerDSL | { layout: DSLNode }): ConstraintResult {
  const violations: string[] = []

  const root = "version" in dsl ? dsl.layout : dsl.layout
  const totalNodes = countNodes(root)
  if (totalNodes > MAX_NODES) {
    violations.push(`Node count ${totalNodes} exceeds maximum ${MAX_NODES}`)
  }

  const depth = maxDepth(root)
  if (depth > MAX_DEPTH) {
    violations.push(`Nesting depth ${depth} exceeds maximum ${MAX_DEPTH}`)
  }

  return { passed: violations.length === 0, violations }
}
