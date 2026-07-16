"use client"

import { useDraggable } from "@dnd-kit/core"
import type { ComponentType } from "@melodify/dsl"
import { Card } from "@/components/ui/card"

const COMPONENTS: { type: ComponentType; label: string; icon: string; category: string }[] = [
  { type: "container", label: "Container", icon: "▣", category: "Layout" },
  { type: "row", label: "Row", icon: "↔", category: "Layout" },
  { type: "column", label: "Column", icon: "↕", category: "Layout" },
  { type: "stack", label: "Stack", icon: "⊞", category: "Layout" },
  { type: "cover", label: "Cover", icon: "🖼", category: "Content" },
  { type: "text", label: "Text", icon: "T", category: "Content" },
  { type: "marquee_text", label: "Marquee", icon: "≫", category: "Content" },
  { type: "progress", label: "Progress", icon: "⚡", category: "Player" },
  { type: "controls", label: "Controls", icon: "◉", category: "Player" },
  { type: "play_button", label: "Play Btn", icon: "▶", category: "Player" },
  { type: "icon_button", label: "Icon Btn", icon: "🔘", category: "Interaction" },
  { type: "spacer", label: "Spacer", icon: "↔", category: "Utility" },
]

function DraggableComponent({ type, label, icon }: { type: ComponentType; label: string; icon: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `library-${type}`, data: { type } })

  return (
    <Card
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`p-3 cursor-grab active:cursor-grabbing hover:border-primary transition-colors ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </div>
    </Card>
  )
}

export function ComponentLibrary() {
  const categories = new Map<string, typeof COMPONENTS>()
  COMPONENTS.forEach((c) => {
    if (!categories.has(c.category)) categories.set(c.category, [])
    categories.get(c.category)!.push(c)
  })

  return (
    <div className="w-56 border-r bg-background p-3 space-y-4 overflow-y-auto">
      <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Components</h2>
      {Array.from(categories.entries()).map(([category, components]) => (
        <div key={category}>
          <h3 className="text-xs font-medium text-muted-foreground/60 mb-2">{category}</h3>
          <div className="space-y-1.5">
            {components.map((c) => (
              <DraggableComponent key={c.type} type={c.type} label={c.label} icon={c.icon} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
