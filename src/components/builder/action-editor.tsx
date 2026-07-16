"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Plus, Trash2 } from "lucide-react"
import type { DSLNode, Action, ActionType } from "@melodify/dsl"
import { ACTION_TYPES } from "@melodify/dsl"

const ACTION_LABELS: Record<ActionType, string> = {
  play: "Play", pause: "Pause", next: "Next", prev: "Previous",
  download: "Download", set_ringtone: "Set Ringtone", like: "Like",
  share: "Share", navigate: "Navigate", toast: "Toast",
}

const ACTION_PAYLOAD_KEYS: Partial<Record<ActionType, string[]>> = {
  download: ["url"],
  set_ringtone: ["file"],
  share: ["url", "text"],
  navigate: ["route"],
  toast: ["text"],
}

export function ActionEditor({ node, onChange }: { node: DSLNode; onChange: (patch: Partial<DSLNode>) => void }) {
  const actions: Action[] = node.actions.onTap
    ? Array.isArray(node.actions.onTap)
      ? node.actions.onTap as Action[]
      : [node.actions.onTap as Action]
    : []

  function updateActions(newActions: Action[]) {
    onChange({
      actions: {
        onTap: newActions.length === 1 ? newActions[0] : newActions,
      },
    })
  }

  function addAction() {
    updateActions([...actions, { type: "play" }])
  }

  function updateAction(index: number, patch: Partial<Action>) {
    const updated = actions.map((a, i) => (i === index ? { ...a, ...patch } : a))
    updateActions(updated)
  }

  function removeAction(index: number) {
    updateActions(actions.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold">Actions (onTap)</Label>
        <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={addAction}>
          <Plus className="h-3 w-3 mr-1" /> Add
        </Button>
      </div>

      {actions.length === 0 && (
        <p className="text-xs text-muted-foreground">No actions configured. Click &quot;Add&quot; to start.</p>
      )}

      {actions.map((action, index) => (
        <div key={index} className="border rounded-lg p-3 space-y-2 relative">
          <Button
            variant="ghost" size="sm" className="absolute top-1 right-1 h-5 w-5 p-0 text-destructive"
            onClick={() => removeAction(index)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>

          <div className="space-y-1">
            <Label className="text-[10px] text-muted-foreground">Action Type</Label>
            <Select value={action.type}
              onValueChange={(v) => updateAction(index, { type: v as ActionType })}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTION_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="text-xs">{ACTION_LABELS[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {ACTION_PAYLOAD_KEYS[action.type]?.map((key) => (
            <div key={key} className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">{key}</Label>
              <Input
                className="h-7 text-xs"
                value={String((action.payload as Record<string, unknown>)?.[key] || "")}
                placeholder={"{{audioUrl}}"}
                onChange={(e) =>
                  updateAction(index, {
                    payload: { ...(action.payload || {}), [key]: e.target.value },
                  })
                }
              />
            </div>
          ))}

          {!ACTION_PAYLOAD_KEYS[action.type] && (
            <p className="text-[10px] text-muted-foreground">No payload needed</p>
          )}
        </div>
      ))}
    </div>
  )
}
