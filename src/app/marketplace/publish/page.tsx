"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DSLPreview } from "@/components/shared/dsl-preview"
import { validateDSL, checkConstraints } from "@melodify/dsl"

export default function PublishPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState("")
  const [category, setCategory] = useState("MINIMAL")
  const [price, setPrice] = useState("0")
  const [schemaJson, setSchemaJson] = useState("")
  const [schema, setSchema] = useState<unknown>(null)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (status === "loading") return <div className="container mx-auto px-4 py-8">Loading...</div>
  if (status === "unauthenticated") { router.push("/api/auth/signin"); return null }

  function handleSchemaChange(text: string) {
    setSchemaJson(text)
    setError("")
    if (!text.trim()) { setSchema(null); return }
    try {
      const parsed = JSON.parse(text)
      const validation = validateDSL(parsed)
      if (!validation.success) {
        setError("Schema validation: " + validation.errors?.map((e) => `${e.path}: ${e.message}`).join(", "))
        setSchema(null)
        return
      }
      const constraints = checkConstraints(parsed)
      if (!constraints.passed) {
        setError(constraints.violations.join(", "))
        setSchema(null)
        return
      }
      setSchema(parsed)
    } catch {
      setError("Invalid JSON format")
      setSchema(null)
    }
  }

  async function handleSubmit() {
    if (!name || !schema) { setError("Name and valid schema are required"); return }
    setSubmitting(true)
    setError("")

    const res = await fetch("/api/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        category,
        price: parseFloat(price),
        schema,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Failed to create theme")
      setSubmitting(false)
      return
    }

    const theme = await res.json()
    router.push(`/marketplace/${theme.id}`)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">Publish Theme</h1>

      <Tabs defaultValue="editor">
        <TabsList className="mb-6">
          <TabsTrigger value="editor">JSON Editor</TabsTrigger>
          <TabsTrigger value="builder">From Builder</TabsTrigger>
        </TabsList>

        <TabsContent value="editor">
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>DSL JSON</Label>
              <Textarea
                className="min-h-48 text-xs font-mono"
                placeholder="Paste your DSL JSON here. Export from the Builder or write manually."
                value={schemaJson}
                onChange={(e) => handleSchemaChange(e.target.value)}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="builder">
          <div className="text-center py-8 text-muted-foreground">
            <p>Go to the Builder to create your theme, then copy the exported JSON here.</p>
            <Button variant="outline" className="mt-4" onClick={() => router.push("/builder")}>
              Open Builder
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {schema != null ? <DSLPreview schema={schema as Record<string, unknown>} /> : null}

      {error && <p className="text-sm text-destructive mt-4">{error}</p>}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Theme Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="My Awesome Theme" />
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your theme..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v || "MINIMAL")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MINIMAL">Minimal</SelectItem>
                  <SelectItem value="COOL">Cool</SelectItem>
                  <SelectItem value="BUSINESS">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Price ($)</Label>
              <Input type="number" min="0" step="0.99" value={price}
                onChange={(e) => setPrice(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Tags (comma-separated)</Label>
            <Input value={tags} onChange={(e) => setTags(e.target.value)}
              placeholder="dark, minimal, modern" />
          </div>
          <Button onClick={handleSubmit} disabled={submitting || !schema} className="w-full">
            {submitting ? "Publishing..." : "Publish Theme"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
