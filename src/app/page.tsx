import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-24">
      <div className="text-center space-y-4 mb-16">
        <h1 className="text-5xl font-bold tracking-tight">
          Build Your Player UI
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Drag and drop to create stunning music player interfaces.
          Publish themes to the marketplace and share with the world.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link href="/builder">
            <Button size="lg" className="text-lg px-8">Start Building</Button>
          </Link>
          <Link href="/marketplace">
            <Button size="lg" variant="outline" className="text-lg px-8">
              Browse Themes
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Drag & Drop Builder</CardTitle>
            <CardDescription>
              Visual editor with real-time preview. No coding required.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>JSON DSL</CardTitle>
            <CardDescription>
              Standardized schema for cross-platform rendering. Flutter-ready.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Theme Marketplace</CardTitle>
            <CardDescription>
              Share your creations. Discover themes from the community.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
