import { create } from "zustand"
import type { DSLNode, ComponentType } from "@melodify/dsl"

let nodeCounter = 0
function generateId(): string {
  return `node_${++nodeCounter}_${Date.now().toString(36)}`
}

function createDefaultNode(type: ComponentType): DSLNode {
  const base: DSLNode = {
    id: generateId(),
    type,
    props: {},
    style: {},
    children: [],
    visible: true,
    actions: {},
  }

  switch (type) {
    case "cover":
      base.props = { size: 200, radius: 16 }
      break
    case "text":
      base.props = { field: "title", fontSize: 18, color: "#FFFFFF", fontWeight: "bold", align: "center" }
      break
    case "marquee_text":
      base.props = { field: "title", fontSize: 16, color: "#FFFFFF" }
      break
    case "progress":
      base.props = { color: "#FF3B30", height: 4 }
      break
    case "controls":
      base.props = { showPlay: true, showNext: true, showPrev: true }
      break
    case "play_button":
      base.props = { size: 48 }
      break
    case "icon_button":
      base.props = { icon: "download", size: 24 }
      break
    case "container":
    case "column":
    case "row":
    case "stack":
      base.props = { gap: 8, padding: 16 }
      break
    case "spacer":
      base.props = { height: 16 }
      break
  }
  return base
}

type BuilderState = {
  nodes: DSLNode[]
  selectedId: string | null

  addNode: (type: ComponentType, parentId?: string) => void
  updateNode: (id: string, patch: Partial<DSLNode>) => void
  deleteNode: (id: string) => void
  moveNode: (id: string, toIndex: number, parentId?: string) => void
  selectNode: (id: string | null) => void

  importDSL: (nodes: DSLNode[]) => void
  clearAll: () => void
}

export const useBuilderStore = create<BuilderState>((set) => ({
  nodes: [],
  selectedId: null,

  addNode: (type, parentId) => {
    const node = createDefaultNode(type)
    set((state) => {
      if (!parentId) {
        return { nodes: [...state.nodes, node], selectedId: node.id }
      }

      const updateChildren = (nodes: DSLNode[]): DSLNode[] =>
        nodes.map((n) =>
          n.id === parentId
            ? { ...n, children: [...n.children, node] }
            : { ...n, children: updateChildren(n.children) }
        )
      return { nodes: updateChildren(state.nodes), selectedId: node.id }
    })
  },

  updateNode: (id, patch) => {
    set((state) => {
      const update = (nodes: DSLNode[]): DSLNode[] =>
        nodes.map((n) =>
          n.id === id
            ? { ...n, ...patch, children: patch.children ?? n.children }
            : { ...n, children: update(n.children) }
        )
      return { nodes: update(state.nodes) }
    })
  },

  deleteNode: (id) => {
    set((state) => {
      const filter = (nodes: DSLNode[]): DSLNode[] =>
        nodes
          .filter((n) => n.id !== id)
          .map((n) => ({ ...n, children: filter(n.children) }))
      return {
        nodes: filter(state.nodes),
        selectedId: state.selectedId === id ? null : state.selectedId,
      }
    })
  },

  moveNode: (_id, _toIndex, _parentId) => {
    // Basic implementation for dnd-kit integration
    // Full sorting is handled by dnd-kit's onDragEnd
  },

  selectNode: (id) => set({ selectedId: id }),

  importDSL: (nodes) => set({ nodes, selectedId: null }),

  clearAll: () => set({ nodes: [], selectedId: null }),
}))
