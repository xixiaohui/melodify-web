"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Theme = {
  id: string
  name: string
  description: string
  tags: string[]
  price: number
  downloads: number
  category: string
  status: string
  updatedAt: string
}

export default function MyThemesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [themes, setThemes] = useState<Theme[]>([])
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin")
      return
    }
    if (status === "authenticated") {
      const controller = new AbortController()
      fetch("/api/me/themes", { signal: controller.signal })
        .then(async (r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        })
        .then((data) => setThemes(data.themes || []))
        .catch((err) => {
          if (err.name !== "AbortError") {
            console.error("Failed to fetch themes:", err)
          }
        })
      return () => controller.abort()
    }
  }, [status, router])

  if (status === "loading") return <div className="container mx-auto px-4 py-8">Loading...</div>

  const filtered = filter === "all"
    ? themes
    : themes.filter((t) => t.status.toLowerCase() === filter)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">My Themes</h1>
        <Button onClick={() => router.push("/marketplace/publish")}>
          Create Theme
        </Button>
      </div>

      <Tabs value={filter} onValueChange={setFilter} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
          <TabsTrigger value="published">Published</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No themes yet</p>
          <Button className="mt-4" onClick={() => router.push("/builder")}>
            Start Building
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((theme) => (
            <Card key={theme.id} className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/marketplace/${theme.id}`)}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{theme.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{theme.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={theme.status === "PUBLISHED" ? "default" : "secondary"}>
                    {theme.status}
                  </Badge>
                  {theme.price > 0 && <span className="text-sm font-semibold">${theme.price}</span>}
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
