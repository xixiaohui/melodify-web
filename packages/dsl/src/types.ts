// === Component Types ===

export type ComponentType =
  | "container" | "row" | "column" | "stack"
  | "cover" | "text" | "marquee_text"
  | "progress" | "controls" | "play_button"
  | "icon_button" | "spacer"

export const COMPONENT_TYPES: ComponentType[] = [
  "container", "row", "column", "stack",
  "cover", "text", "marquee_text",
  "progress", "controls", "play_button",
  "icon_button", "spacer",
]

export const LAYOUT_COMPONENTS: ComponentType[] = ["container", "row", "column", "stack"]
export const CONTENT_COMPONENTS: ComponentType[] = ["cover", "text", "marquee_text"]
export const PLAYER_COMPONENTS: ComponentType[] = ["progress", "controls", "play_button"]
export const INTERACTION_COMPONENTS: ComponentType[] = ["icon_button"]

// === Action DSL ===

export type ActionType =
  | "play" | "pause" | "next" | "prev"
  | "download" | "set_ringtone" | "like" | "share"
  | "navigate" | "toast"

export type Action = {
  type: ActionType
  payload?: Record<string, unknown>
  condition?: string
}

export type ActionMap = {
  onTap?: Action | Action[]
}

export const ACTION_TYPES: ActionType[] = [
  "play", "pause", "next", "prev",
  "download", "set_ringtone", "like", "share",
  "navigate", "toast",
]

// === Animation DSL ===

export type AnimationType = "rotate" | "scale" | "fade"

export type AnimationDef = {
  type: AnimationType
  duration: number
  loop?: boolean
  condition?: string
}

// === Theme Tokens ===

export type ThemeTokens = {
  primary?: string
  secondary?: string
  textPrimary?: string
  textSecondary?: string
  background?: string
  surface?: string
  radius?: number
  spacing?: number
  [key: string]: string | number | undefined
}

// === Node ===

export type DSLNode = {
  id: string
  type: ComponentType
  props: Record<string, unknown>
  style: Record<string, unknown>
  children: DSLNode[]
  visible: boolean | string
  actions: ActionMap
  animation?: AnimationDef
}

// === Meta ===

export type ThemeMeta = {
  name?: string
  description?: string
  author?: string
  tags?: string[]
}

// === Top-Level DSL ===

export type PlayerDSL = {
  version: string
  meta?: ThemeMeta
  theme?: { tokens?: ThemeTokens }
  bindings?: Record<string, string>
  layout: DSLNode
}
