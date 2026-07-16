import { z } from "zod"
import { nodeSchema } from "./node"
import { themeSchema, metaSchema, bindingsSchema } from "./theme"

export const playerDSLSchema = z.object({
  version: z.string().default("1.0.0"),
  meta: metaSchema,
  theme: themeSchema,
  bindings: bindingsSchema,
  layout: nodeSchema,
})

export type PlayerDSLSchema = z.infer<typeof playerDSLSchema>

export type ValidationError = {
  path: string
  message: string
}

export function validateDSL(json: unknown): {
  success: boolean
  data?: PlayerDSLSchema
  errors?: ValidationError[]
} {
  const result = playerDSLSchema.safeParse(json)
  if (result.success) {
    return { success: true, data: result.data }
  }
  const errors: ValidationError[] = result.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }))
  return { success: false, errors }
}
