<script setup lang="ts">
import { ref, markRaw } from 'vue'
import { VueFlow, useVueFlow, Position } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'
import '@vue-flow/minimap/dist/style.css'

interface NodeData {
  label: string
  type: string
}

const nodeId = ref(5)

const initialNodes = [
  {
    id: '1',
    type: 'input',
    position: { x: 50, y: 50 },
    data: { label: 'Data Source' },
    style: { background: '#065f46', color: '#6ee7b7', border: '1px solid #34d399', borderRadius: '8px', padding: '12px' },
    sourcePosition: Position.Right,
  },
  {
    id: '2',
    position: { x: 300, y: 30 },
    data: { label: 'Process A' },
    style: { background: '#1e3a5f', color: '#93c5fd', border: '1px solid #60a5fa', borderRadius: '8px', padding: '12px' },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: '3',
    position: { x: 300, y: 150 },
    data: { label: 'Process B' },
    style: { background: '#1e3a5f', color: '#93c5fd', border: '1px solid #60a5fa', borderRadius: '8px', padding: '12px' },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  },
  {
    id: '4',
    type: 'output',
    position: { x: 600, y: 100 },
    data: { label: 'Output' },
    style: { background: '#7f1d1d', color: '#fca5a5', border: '1px solid #f87171', borderRadius: '8px', padding: '12px' },
    targetPosition: Position.Left,
  },
]

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#60a5fa' } },
  { id: 'e1-3', source: '1', target: '3', animated: true, style: { stroke: '#60a5fa' } },
  { id: 'e2-4', source: '2', target: '4', style: { stroke: '#f87171' } },
  { id: 'e3-4', source: '3', target: '4', style: { stroke: '#f87171' } },
]

const nodes = ref(initialNodes)
const edges = ref(initialEdges)

const { addNodes, project, vueFlowRef } = useVueFlow({ id: 'main' })

const nodeTypes = [
  { type: 'input', label: 'Input Node', color: '#065f46', textColor: '#6ee7b7', border: '#34d399' },
  { type: 'default', label: 'Process Node', color: '#1e3a5f', textColor: '#93c5fd', border: '#60a5fa' },
  { type: 'output', label: 'Output Node', color: '#7f1d1d', textColor: '#fca5a5', border: '#f87171' },
  { type: 'default', label: 'Bidirectional', color: '#3b1f6e', textColor: '#c4b5fd', border: '#a78bfa' },
]

function addNode(nodeType: typeof nodeTypes[number]) {
  const id = `${++nodeId.value}`
  const newNode: any = {
    id,
    type: nodeType.type,
    position: { x: 100 + Math.random() * 300, y: 50 + Math.random() * 200 },
    data: { label: `${nodeType.label} ${id}` },
    style: {
      background: nodeType.color,
      color: nodeType.textColor,
      border: `1px solid ${nodeType.border}`,
      borderRadius: '8px',
      padding: '12px',
    },
  }
  if (nodeType.type !== 'output') newNode.sourcePosition = Position.Right
  if (nodeType.type !== 'input') newNode.targetPosition = Position.Left
  if (nodeType.label === 'Bidirectional') {
    newNode.sourcePosition = Position.Right
    newNode.targetPosition = Position.Left
  }
  nodes.value = [...nodes.value, newNode]
}

function onConnect(params: any) {
  edges.value = [
    ...edges.value,
    {
      id: `e${params.source}-${params.target}`,
      source: params.source,
      target: params.target,
      style: { stroke: '#7c5cfc' },
    },
  ]
}

function removeSelected() {
  const selectedNodeIds = nodes.value.filter((n: any) => n.selected).map((n: any) => n.id)
  nodes.value = nodes.value.filter((n: any) => !n.selected)
  edges.value = edges.value.filter(
    (e: any) => !e.selected && !selectedNodeIds.includes(e.source) && !selectedNodeIds.includes(e.target)
  )
}
</script>

<template>
  <div class="node-editor-view">
    <div class="view-header" style="max-width:1400px;margin:0 auto;padding:16px 24px;">
      <h1>Node Editor</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>
    <div class="editor-layout">
      <aside class="sidebar">
        <h3>Add Nodes</h3>
        <button
          v-for="nt in nodeTypes"
          :key="nt.label"
          class="node-btn"
          :style="{ background: nt.color, color: nt.textColor, borderColor: nt.border }"
          @click="addNode(nt)"
        >
          + {{ nt.label }}
        </button>
        <hr style="border-color: var(--border-color); margin: 12px 0;" />
        <button class="btn btn-danger" @click="removeSelected" style="width:100%;">Delete Selected</button>
        <p class="hint">Click + drag to connect handles. Select nodes/edges and press Delete.</p>
      </aside>
      <div class="flow-container">
        <VueFlow
          v-model:nodes="nodes"
          v-model:edges="edges"
          @connect="onConnect"
          :default-viewport="{ zoom: 1, x: 0, y: 0 }"
          fit-view-on-init
          class="vue-flow-wrapper"
        >
          <Background />
          <Controls />
          <MiniMap />
        </VueFlow>
      </div>
    </div>
  </div>
</template>

<style scoped>
.node-editor-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.editor-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  padding: 16px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar h3 {
  color: var(--text-secondary);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 4px;
}

.node-btn {
  padding: 10px 12px;
  border: 1px solid;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  text-align: left;
  transition: var(--transition);
}

.node-btn:hover {
  transform: scale(1.02);
  box-shadow: var(--shadow);
}

.hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 8px;
  line-height: 1.4;
}

.flow-container {
  flex: 1;
  position: relative;
}

.vue-flow-wrapper {
  width: 100%;
  height: 100%;
  background: var(--bg-primary);
}
</style>
