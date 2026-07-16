import { z } from "zod"

export const themeTokensSchema = z.record(z.string(), z.union([z.string(), z.number()])).optional()

export const themeSchema = z.object({
  tokens: themeTokensSchema,
}).optional()

export const metaSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  author: z.string().optional(),
  tags: z.array(z.string()).optional(),
}).optional()

export const bindingsSchema = z.record(z.string(), z.string()).optional()
