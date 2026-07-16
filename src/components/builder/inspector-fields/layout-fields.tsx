"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function LayoutFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Gap (px)</Label>
        <Input type="number" value={String(node.props.gap || 8)}
          onChange={(e) => onChange({ props: { ...node.props, gap: Number(e.target.value) } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Padding (px)</Label>
        <Input type="number" value={String(node.props.padding || 16)}
          onChange={(e) => onChange({ props: { ...node.props, padding: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
