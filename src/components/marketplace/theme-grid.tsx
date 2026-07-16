import { ThemeCard } from "./theme-card"

type Theme = Parameters<typeof ThemeCard>[0]["theme"]

export function ThemeGrid({ themes }: { themes: Theme[] }) {
  if (themes.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-lg">No themes found</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {themes.map((theme) => (
        <ThemeCard key={theme.id} theme={theme} />
      ))}
    </div>
  )
}
