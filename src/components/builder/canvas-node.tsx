"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useDroppable } from "@dnd-kit/core"
import { GripVertical, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useBuilderStore } from "@/stores/builder-store"
import type { DSLNode } from "@melodify/dsl"

function NodePreview({ node }: { node: DSLNode }) {
  const props = node.props as Record<string, unknown>

  switch (node.type) {
    case "cover":
      return (
        <div
          className="bg-muted rounded-lg flex items-center justify-center mx-auto"
          style={{
            width: `${props.size || 200}px`,
            height: `${props.size || 200}px`,
            borderRadius: `${props.radius || 16}px`,
            maxWidth: "100%",
          }}
        >
          🎵
        </div>
      )
    case "text":
      return (
        <p
          style={{
            fontSize: `${props.fontSize || 16}px`,
            color: (props.color as string) || "#fff",
            fontWeight: (props.fontWeight as string) || "normal",
            textAlign: (props.align as React.CSSProperties["textAlign"]) || "center",
          }}
        >
          {props.field === "artist" ? "Artist Name" : "Song Title"}
        </p>
      )
    case "marquee_text":
      return (
        <p
          style={{
            fontSize: `${props.fontSize || 16}px`,
            color: (props.color as string) || "#fff",
          }}
          className="truncate"
        >
          Song Title
        </p>
      )
    case "progress":
      return (
        <div className="w-full bg-muted-foreground/20 rounded-full" style={{ height: `${props.height || 4}px` }}>
          <div
            className="rounded-full h-full"
            style={{ width: "60%", backgroundColor: (props.color as string) || "#FF3B30" }}
          />
        </div>
      )
    case "controls":
      return (
        <div className="flex items-center justify-center gap-4 text-foreground">
          {props.showPrev !== false && <span>⏮</span>}
          <span className="text-2xl">▶</span>
          {props.showNext !== false && <span>⏭</span>}
        </div>
      )
    case "play_button":
      return (
        <div
          className="bg-primary rounded-full flex items-center justify-center mx-auto"
          style={{ width: `${props.size || 48}px`, height: `${props.size || 48}px` }}
        >
          ▶
        </div>
      )
    case "icon_button":
      return (
        <div className="flex items-center gap-1 text-muted-foreground">
          <span>🔘</span>
          <span className="text-xs">{String(props.icon || "action")}</span>
        </div>
      )
    case "spacer":
      return (
        <div
          style={{ height: `${props.height || 16}px` }}
          className="w-full border border-dashed border-muted-foreground/20 rounded"
        />
      )
    default:
      return <div className="text-xs text-muted-foreground">{node.type}</div>
  }
}

export function CanvasNode({ node, depth = 0 }: { node: DSLNode; depth?: number }) {
  const { selectedId, selectNode, deleteNode } = useBuilderStore()
  const isSelected = selectedId === node.id
  const isLayout = ["container", "row", "column", "stack"].includes(node.type)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.id,
    data: { node },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop-${node.id}`,
    data: { parentId: node.id },
    disabled: !isLayout,
  })

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div
        ref={isLayout ? setDropRef : undefined}
        className={`border-2 rounded-lg p-2 transition-colors ${
          isSelected ? "border-primary bg-primary/5" : "border-transparent hover:border-muted-foreground/30"
        } ${isOver ? "border-primary bg-primary/10" : ""}`}
        onClick={(e) => { e.stopPropagation(); selectNode(node.id) }}
      >
        <div className="flex items-center gap-1 mb-1 min-h-0">
          <button {...attributes} {...listeners} className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity p-0.5">
            <GripVertical className="h-3 w-3 text-muted-foreground" />
          </button>
          <span className="text-[10px] text-muted-foreground/60 font-mono">{node.type}</span>
          {isSelected && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-5 w-5 p-0"
              onClick={(e) => { e.stopPropagation(); deleteNode(node.id) }}
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          )}
        </div>

        <NodePreview node={node} />

        {isLayout && node.children.length > 0 && (
          <div className="mt-2 space-y-1.5 pl-2">
            {node.children.map((child) => (
              <CanvasNode key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        )}

        {isLayout && node.children.length === 0 && (
          <div className="mt-2 border border-dashed border-muted-foreground/20 rounded p-3 text-center">
            <p className="text-xs text-muted-foreground/50">Drop components here</p>
          </div>
        )}
      </div>
    </div>
  )
}
