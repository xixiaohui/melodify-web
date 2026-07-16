"use client"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { DSLNode } from "@melodify/dsl"

export function ControlsFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Play</Label>
        <Switch checked={node.props.showPlay !== false}
          onCheckedChange={(v) => onChange({ props: { ...node.props, showPlay: v } })} />
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Next</Label>
        <Switch checked={node.props.showNext !== false}
          onCheckedChange={(v) => onChange({ props: { ...node.props, showNext: v } })} />
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Prev</Label>
        <Switch checked={node.props.showPrev !== false}
          onCheckedChange={(v) => onChange({ props: { ...node.props, showPrev: v } })} />
      </div>
    </div>
  )
}
