"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeGrid } from "@/components/marketplace/theme-grid"

type Theme = {
  id: string
  name: string
  description: string
  tags: string[]
  price: number
  downloads: number
  category: string
  previewUrl?: string | null
  author: { name?: string | null; image?: string | null } | null
}

export default function MarketplacePage() {
  const [themes, setThemes] = useState<Theme[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState("ALL")
  const [sort, setSort] = useState("new")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    const params = new URLSearchParams()
    if (category !== "ALL") params.set("category", category)
    params.set("sort", sort)
    if (search) params.set("q", search)

    fetch(`/api/themes?${params}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data) => setThemes(data.themes || []))
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch themes:", err)
          setThemes([])
        }
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [category, sort, search])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Theme Marketplace</h1>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Search themes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Tabs value={category} onValueChange={setCategory}>
            <TabsList>
              <TabsTrigger value="ALL">All</TabsTrigger>
              <TabsTrigger value="MINIMAL">Minimal</TabsTrigger>
              <TabsTrigger value="COOL">Cool</TabsTrigger>
              <TabsTrigger value="BUSINESS">Business</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-1">
            <Button
              variant={sort === "new" ? "default" : "ghost"}
              size="sm"
              onClick={() => setSort("new")}
            >
              Newest
            </Button>
            <Button
              variant={sort === "hot" ? "default" : "ghost"}
              size="sm"
              onClick={() => setSort("hot")}
            >
              Popular
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Loading...</div>
        ) : (
          <ThemeGrid themes={themes} />
        )}
      </div>
    </div>
  )
}
