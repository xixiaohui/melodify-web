"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { DSLNode } from "@melodify/dsl"

export function TextFields({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Field</Label>
        <Select value={String(node.props.field || "title")}
          onValueChange={(v) => onChange({ props: { ...node.props, field: v } })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="title">Title</SelectItem>
            <SelectItem value="artist">Artist</SelectItem>
            <SelectItem value="album">Album</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Font Size</Label>
        <Input type="number" value={String(node.props.fontSize || 18)}
          onChange={(e) => onChange({ props: { ...node.props, fontSize: Number(e.target.value) } })} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Color</Label>
        <div className="flex items-center gap-2">
          <Input type="color" value={String(node.props.color || "#FFFFFF")} className="w-10 h-8 p-0.5"
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
          <Input value={String(node.props.color || "#FFFFFF")}
            onChange={(e) => onChange({ props: { ...node.props, color: e.target.value } })} />
        </div>
      </div>
    </div>
  )
}
