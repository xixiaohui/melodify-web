"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function SpacerFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Height (px)</Label>
        <Input type="number" value={String(node.props.height || 16)}
          onChange={(e) => onChange({ props: { ...node.props, height: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
