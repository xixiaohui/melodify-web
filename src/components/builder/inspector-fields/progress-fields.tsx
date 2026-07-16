"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { DSLNode } from "@melodify/dsl"

export function ProgressFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Color</Label>
        <div className="flex items-center gap-2">
          <Input type="color" value={String(node.props.color || "#FF3B30")} className="w-10 h-8 p-0.5"
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
          <Input value={String(node.props.color || "#FF3B30")}
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Height (px)</Label>
        <Input type="number" value={String(node.props.height || 4)}
          onChange={(e) => onChange({ props: { ...node.props, height: Number(e.target.value) } })} />
      </div>
    </div>
  )
}
