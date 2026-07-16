"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function DSLPreview({ schema }: { schema: unknown }) {
  return (
    <Card>
      <CardHeader className="py-3">
        <CardTitle className="text-sm">DSL Schema</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <pre className="bg-muted p-4 text-xs overflow-auto max-h-64 rounded-b-lg">
          {JSON.stringify(schema, null, 2)}
        </pre>
      </CardContent>
    </Card>
  )
}
