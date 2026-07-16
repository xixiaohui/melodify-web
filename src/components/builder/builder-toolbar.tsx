"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useBuilderStore } from "@/stores/builder-store"
import { serializeDSL, validateDSL, checkConstraints, deserializeDSL } from "@melodify/dsl"
import { Download, Upload, Trash2, Copy, Check } from "lucide-react"

export function BuilderToolbar() {
  const { nodes, importDSL, clearAll } = useBuilderStore()
  const [exportOpen, setExportOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState("")
  const [importError, setImportError] = useState("")
  const [copied, setCopied] = useState(false)

  const dsl = serializeDSL(nodes)
  const dslJson = JSON.stringify(dsl, null, 2)

  function handleCopy() {
    navigator.clipboard.writeText(dslJson)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleImport() {
    try {
      const parsed = JSON.parse(importText)
      const validation = validateDSL(parsed)
      if (!validation.success) {
        setImportError(validation.errors?.map((e) => `${e.path}: ${e.message}`).join(", ") || "Invalid DSL")
        return
      }
      const constraints = checkConstraints(parsed)
      if (!constraints.passed) {
        setImportError(constraints.violations.join(", "))
        return
      }
      const loaded = deserializeDSL(parsed)
      importDSL(loaded)
      setImportOpen(false)
      setImportText("")
      setImportError("")
    } catch {
      setImportError("Invalid JSON format")
    }
  }

  return (
    <div className="border-b bg-background px-4 py-2 flex items-center gap-2">
      <span className="font-semibold text-sm mr-4">UI Builder</span>

      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogTrigger className="inline-flex items-center justify-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground">
          <Download className="h-4 w-4" /> Export JSON
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Export DSL JSON</DialogTitle>
          </DialogHeader>
          <pre className="bg-muted p-4 rounded-lg text-xs overflow-auto max-h-96">{dslJson}</pre>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogTrigger className="inline-flex items-center justify-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground">
          <Upload className="h-4 w-4" /> Import JSON
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import DSL JSON</DialogTitle>
          </DialogHeader>
          <Textarea
            className="min-h-48 text-xs font-mono"
            placeholder="Paste DSL JSON here..."
            value={importText}
            onChange={(e) => { setImportText(e.target.value); setImportError("") }}
          />
          {importError && <p className="text-sm text-destructive">{importError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleImport}>Import</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1" />

      <Button variant="ghost" size="sm" className="text-destructive" onClick={clearAll}>
        <Trash2 className="h-4 w-4 mr-1" /> Clear
      </Button>
    </div>
  )
}
