"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function IconButtonFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Icon</Label>
        <Input value={String(node.props.icon || "download")}
          onChange={(e) => onChange({ props: { ...node.props, icon: e.target.value } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Size (px)</Label>
        <Input type="number" value={String(node.props.size || 24)}
          onChange={(e) => onChange({ props: { ...node.props, size: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
