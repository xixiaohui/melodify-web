"use client"

import { DndContext, DragOverlay, pointerWithin, type DragStartEvent, type DragEndEvent } from "@dnd-kit/core"
import { useState } from "react"
import { ComponentLibrary } from "@/components/builder/component-library"
import { Canvas } from "@/components/builder/canvas"
import { Inspector } from "@/components/builder/inspector"
import { BuilderToolbar } from "@/components/builder/builder-toolbar"
import { useBuilderStore } from "@/stores/builder-store"
import type { ComponentType } from "@melodify/dsl"

export default function BuilderPage() {
  const { addNode } = useBuilderStore()
  const [activeType, setActiveType] = useState<ComponentType | null>(null)

  function handleDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type) {
      setActiveType(event.active.data.current.type as ComponentType)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveType(null)
    const { active, over } = event
    if (!over) return

    const type = active.data.current?.type as ComponentType | undefined
    if (!type) return

    if (over.id === "canvas-root") {
      addNode(type)
    } else if (typeof over.id === "string" && over.id.startsWith("drop-")) {
      const parentId = over.id.replace("drop-", "")
      addNode(type, parentId)
    }
  }

  return (
    <DndContext
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <BuilderToolbar />
      <div className="flex h-[calc(100vh-7rem)]">
        <ComponentLibrary />
        <Canvas />
        <Inspector />
      </div>

      <DragOverlay>
        {activeType && (
          <div className="bg-background border-2 border-primary rounded-lg px-4 py-2 shadow-lg">
            <span className="text-sm font-medium">{activeType}</span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
