import { z } from "zod"
import { COMPONENT_TYPES, ACTION_TYPES } from "../types"

export const actionSchema = z.object({
  type: z.enum(ACTION_TYPES as [string, ...string[]]),
  payload: z.record(z.string(), z.unknown()).optional(),
  condition: z.string().optional(),
})

export const actionMapSchema = z.object({
  onTap: z.union([actionSchema, z.array(actionSchema)]).optional(),
})

export const animationSchema = z.object({
  type: z.enum(["rotate", "scale", "fade"]),
  duration: z.number().positive(),
  loop: z.boolean().optional(),
  condition: z.string().optional(),
}).optional()

export const nodeSchema: z.ZodType<{
  id: string
  type: string
  props: Record<string, unknown>
  style: Record<string, unknown>
  children: unknown[]
  visible: boolean | string
  actions: { onTap?: unknown }
  animation?: unknown
}> = z.lazy(() => z.object({
  id: z.string().min(1),
  type: z.enum(COMPONENT_TYPES as [string, ...string[]]),
  props: z.record(z.string(), z.unknown()).default({}),
  style: z.record(z.string(), z.unknown()).default({}),
  children: z.array(nodeSchema).default([]),
  visible: z.union([z.boolean(), z.string()]).default(true),
  actions: actionMapSchema.default({}),
  animation: animationSchema,
}))
