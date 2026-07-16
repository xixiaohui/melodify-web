"use client"

import { useBuilderStore } from "@/stores/builder-store"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CoverFields } from "./inspector-fields/cover-fields"
import { TextFields } from "./inspector-fields/text-fields"
import { ProgressFields } from "./inspector-fields/progress-fields"
import { ControlsFields } from "./inspector-fields/controls-fields"
import { IconButtonFields } from "./inspector-fields/icon-button-fields"
import { SpacerFields } from "./inspector-fields/spacer-fields"
import { LayoutFields } from "./inspector-fields/layout-fields"
import { ActionEditor } from "./action-editor"
import { serializeDSL } from "@melodify/dsl"
import type { DSLNode } from "@melodify/dsl"

const FIELDS: Record<string, React.ComponentType<{ node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }>> = {
  cover: CoverFields,
  text: TextFields,
  marquee_text: TextFields,
  progress: ProgressFields,
  controls: ControlsFields,
  play_button: IconButtonFields,
  icon_button: IconButtonFields,
  spacer: SpacerFields,
  container: LayoutFields,
  row: LayoutFields,
  column: LayoutFields,
  stack: LayoutFields,
}

export function Inspector() {
  const { nodes, selectedId, updateNode, deleteNode, clearAll } = useBuilderStore()

  const findNode = (n: DSLNode, id: string): DSLNode | null => {
    if (n.id === id) return n
    for (const child of n.children) {
      const found = findNode(child, id)
      if (found) return found
    }
    return null
  }

  const selectedNode = selectedId ? nodes.reduce<DSLNode | null>(
    (found, n) => found || findNode(n, selectedId), null
  ) : null

  if (!selectedNode) {
    return (
      <div className="w-72 border-l bg-background p-4">
        <div className="text-center text-muted-foreground py-8">
          <p className="text-lg mb-2">📐</p>
          <p className="text-sm">Select a component to edit its properties</p>
        </div>
        <Separator className="my-4" />
        <div className="space-y-2">
          <Button variant="outline" size="sm" className="w-full" onClick={() => {
            const dsl = serializeDSL(nodes)
            console.log(JSON.stringify(dsl, null, 2))
            alert("DSL JSON logged to console (F12)")
          }}>
            Export JSON
          </Button>
          <Button variant="ghost" size="sm" className="w-full text-destructive" onClick={clearAll}>
            Clear All
          </Button>
        </div>
      </div>
    )
  }

  const FieldsComponent = FIELDS[selectedNode.type]

  return (
    <div className="w-72 border-l bg-background">
      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm capitalize">{selectedNode.type.replace("_", " ")}</h3>
            <Button variant="ghost" size="sm" className="h-6 text-destructive" onClick={() => deleteNode(selectedNode.id)}>
              Delete
            </Button>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">ID</Label>
            <Input value={selectedNode.id} disabled className="text-xs font-mono" />
          </div>

          {FieldsComponent && (
            <FieldsComponent
              node={selectedNode}
              onChange={(patch) => updateNode(selectedNode.id, patch)}
            />
          )}

          {["icon_button", "play_button"].includes(selectedNode.type) && (
            <>
              <Separator />
              <ActionEditor
                node={selectedNode}
                onChange={(patch) => updateNode(selectedNode.id, patch)}
              />
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
