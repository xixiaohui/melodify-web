"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

type ThemeDetail = {
  id: string
  name: string
  description: string
  tags: string[]
  price: number
  downloads: number
  category: string
  previewUrl?: string | null
  schema: unknown
  createdAt: string
  author: { id: string; name?: string | null; image?: string | null } | null
}

export default function ThemeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [theme, setTheme] = useState<ThemeDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/themes/${id}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(setTheme)
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch theme:", err)
        }
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [id])

  if (loading) return <div className="container mx-auto px-4 py-8">Loading...</div>
  if (!theme) return <div className="container mx-auto px-4 py-8">Theme not found</div>

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square bg-muted rounded-xl flex items-center justify-center">
          {theme.previewUrl ? (
            <img src={theme.previewUrl} alt={theme.name} className="w-full h-full object-cover rounded-xl" />
          ) : (
            <span className="text-6xl text-muted-foreground/40">🎵</span>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge>{theme.category}</Badge>
            {theme.price > 0 ? (
              <Badge variant="secondary">${theme.price}</Badge>
            ) : (
              <Badge variant="secondary" className="text-green-600">Free</Badge>
            )}
          </div>

          <h1 className="text-3xl font-bold">{theme.name}</h1>
          <p className="text-muted-foreground">{theme.description}</p>

          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={theme.author?.image || ""} />
              <AvatarFallback>{theme.author?.name?.charAt(0) || "?"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{theme.author?.name || "Unknown"}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(theme.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {theme.tags.map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{theme.downloads} downloads</span>
          </div>

          <Button size="lg" className="w-full sm:w-auto">
            Download Theme
          </Button>
        </div>
      </div>

      <Separator className="my-8" />

      <Card>
        <CardHeader>
          <CardTitle>DSL Schema Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-lg text-xs overflow-auto max-h-96">
            {JSON.stringify(theme.schema, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
