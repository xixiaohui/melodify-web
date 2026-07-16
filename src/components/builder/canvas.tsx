"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useBuilderStore } from "@/stores/builder-store"
import { CanvasNode } from "./canvas-node"

export function Canvas() {
  const { nodes } = useBuilderStore()
  const { setNodeRef, isOver } = useDroppable({ id: "canvas-root" })

  return (
    <div className="flex-1 bg-muted/30 p-6 overflow-y-auto">
      <div
        ref={setNodeRef}
        className={`min-h-[600px] rounded-xl border-2 border-dashed p-8 max-w-lg mx-auto transition-colors ${
          isOver ? "border-primary bg-primary/5" : "border-muted-foreground/30"
        } ${nodes.length === 0 ? "flex items-center justify-center" : ""}`}
      >
        <SortableContext items={nodes.map((n) => n.id)} strategy={verticalListSortingStrategy}>
          {nodes.length === 0 ? (
            <div className="text-center space-y-2">
              <p className="text-2xl">🎧</p>
              <p className="text-muted-foreground font-medium">Drag components here</p>
              <p className="text-sm text-muted-foreground/60">
                Start building your player UI from the left panel
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {nodes.map((node) => (
                <CanvasNode key={node.id} node={node} />
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  )
}
