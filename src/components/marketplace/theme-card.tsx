import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

type ThemeCardProps = {
  theme: {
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
}

export function ThemeCard({ theme }: ThemeCardProps) {
  return (
    <Link href={`/marketplace/${theme.id}`}>
      <Card className="hover:shadow-lg transition-shadow h-full cursor-pointer">
        <div className="aspect-video bg-muted rounded-t-xl flex items-center justify-center overflow-hidden">
          {theme.previewUrl ? (
            <img src={theme.previewUrl} alt={theme.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-4xl text-muted-foreground/40">🎵</span>
          )}
        </div>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{theme.name}</CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {theme.description}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={theme.author?.image || ""} />
                <AvatarFallback>{theme.author?.name?.charAt(0) || "?"}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">{theme.author?.name || "Unknown"}</span>
            </div>
            <div className="flex items-center gap-2">
              {theme.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
              ))}
              {theme.price > 0 ? (
                <span className="text-sm font-semibold">${theme.price}</span>
              ) : (
                <span className="text-sm font-semibold text-green-600">Free</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
