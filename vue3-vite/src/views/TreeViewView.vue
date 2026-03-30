<script setup lang="ts">
import { ref, defineComponent, h } from 'vue'

interface TreeNode {
  id: number
  name: string
  type: 'folder' | 'file'
  children?: TreeNode[]
  expanded?: boolean
}

let nodeId = 20

const tree = ref<TreeNode[]>([
  {
    id: 1, name: 'src', type: 'folder', expanded: true, children: [
      {
        id: 2, name: 'components', type: 'folder', expanded: true, children: [
          { id: 3, name: 'Header.vue', type: 'file' },
          { id: 4, name: 'Footer.vue', type: 'file' },
          { id: 5, name: 'Sidebar.vue', type: 'file' },
        ]
      },
      {
        id: 6, name: 'views', type: 'folder', expanded: false, children: [
          { id: 7, name: 'HomeView.vue', type: 'file' },
          { id: 8, name: 'AboutView.vue', type: 'file' },
        ]
      },
      { id: 9, name: 'App.vue', type: 'file' },
      { id: 10, name: 'main.ts', type: 'file' },
      { id: 11, name: 'router.ts', type: 'file' },
    ]
  },
  {
    id: 12, name: 'public', type: 'folder', expanded: false, children: [
      { id: 13, name: 'favicon.ico', type: 'file' },
      { id: 14, name: 'index.html', type: 'file' },
    ]
  },
  { id: 15, name: 'package.json', type: 'file' },
  { id: 16, name: 'tsconfig.json', type: 'file' },
  { id: 17, name: 'vite.config.ts', type: 'file' },
])

const editingId = ref<number | null>(null)
const editName = ref('')

function toggleNode(node: TreeNode) {
  if (node.type === 'folder') {
    node.expanded = !node.expanded
  }
}

function startRename(node: TreeNode) {
  editingId.value = node.id
  editName.value = node.name
}

function finishRename(node: TreeNode) {
  if (editName.value.trim()) {
    node.name = editName.value.trim()
  }
  editingId.value = null
}

function addChild(parent: TreeNode, type: 'folder' | 'file') {
  if (!parent.children) parent.children = []
  parent.expanded = true
  const name = type === 'folder' ? 'New Folder' : 'new-file.ts'
  const newNode: TreeNode = { id: nodeId++, name, type }
  if (type === 'folder') newNode.children = []
  parent.children.push(newNode)
}

function removeNode(list: TreeNode[], id: number): boolean {
  const idx = list.findIndex(n => n.id === id)
  if (idx > -1) {
    list.splice(idx, 1)
    return true
  }
  for (const node of list) {
    if (node.children && removeNode(node.children, id)) return true
  }
  return false
}

function deleteNode(id: number) {
  removeNode(tree.value, id)
}

function addRoot(type: 'folder' | 'file') {
  const name = type === 'folder' ? 'New Folder' : 'new-file.ts'
  const newNode: TreeNode = { id: nodeId++, name, type }
  if (type === 'folder') { newNode.children = []; newNode.expanded = true }
  tree.value.push(newNode)
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Tree View</h1>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="btn btn-secondary" @click="addRoot('folder')">+ Folder</button>
        <button class="btn btn-secondary" @click="addRoot('file')">+ File</button>
        <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
      </div>
    </div>

    <div class="tree-container">
      <TreeNodeItem
        v-for="node in tree"
        :key="node.id"
        :node="node"
        :depth="0"
        :editing-id="editingId"
        :edit-name="editName"
        @toggle="toggleNode"
        @rename="startRename"
        @finish-rename="finishRename"
        @update:edit-name="editName = $event"
        @add-child="addChild"
        @delete="deleteNode"
      />
    </div>
  </div>
</template>

<script lang="ts">
export default defineComponent({
  name: 'TreeViewView',
})

const TreeNodeItem = defineComponent({
  name: 'TreeNodeItem',
  props: {
    node: { type: Object as () => TreeNode, required: true },
    depth: { type: Number, default: 0 },
    editingId: { type: Number, default: null },
    editName: { type: String, default: '' },
  },
  emits: ['toggle', 'rename', 'finish-rename', 'update:edit-name', 'add-child', 'delete'],
  setup(props, { emit }) {
    return () => {
      const node = props.node
      const isEditing = props.editingId === node.id
      const icon = node.type === 'folder' ? (node.expanded ? '\u{1F4C2}' : '\u{1F4C1}') : '\u{1F4C4}'
      const arrow = node.type === 'folder'
        ? h('span', {
            class: ['arrow', node.expanded ? 'expanded' : ''],
            onClick: (e: Event) => { e.stopPropagation(); emit('toggle', node) },
          }, '\u25B6')
        : h('span', { class: 'arrow-placeholder' })

      const label = isEditing
        ? h('input', {
            class: 'rename-input',
            value: props.editName,
            onInput: (e: Event) => emit('update:edit-name', (e.target as HTMLInputElement).value),
            onKeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') emit('finish-rename', node) },
            onBlur: () => emit('finish-rename', node),
            autofocus: true,
          })
        : h('span', {
            class: 'node-name',
            onDblclick: () => emit('rename', node),
          }, node.name)

      const actions = h('div', { class: 'node-actions' }, [
        ...(node.type === 'folder' ? [
          h('button', { class: 'action-btn', onClick: (e: Event) => { e.stopPropagation(); emit('add-child', node, 'folder') }, title: 'Add folder' }, '+\u{1F4C1}'),
          h('button', { class: 'action-btn', onClick: (e: Event) => { e.stopPropagation(); emit('add-child', node, 'file') }, title: 'Add file' }, '+\u{1F4C4}'),
        ] : []),
        h('button', { class: 'action-btn', onClick: (e: Event) => { e.stopPropagation(); emit('rename', node) }, title: 'Rename' }, '\u270E'),
        h('button', { class: 'action-btn delete', onClick: (e: Event) => { e.stopPropagation(); emit('delete', node.id) }, title: 'Delete' }, '\u2715'),
      ])

      const row = h('div', {
        class: 'tree-node-row',
        style: { paddingLeft: `${props.depth * 24 + 8}px` },
        onClick: () => { if (node.type === 'folder') emit('toggle', node) },
      }, [arrow, h('span', { class: 'node-icon' }, icon), label, actions])

      const children = node.type === 'folder' && node.expanded && node.children
        ? node.children.map(child =>
            h(TreeNodeItem, {
              key: child.id,
              node: child,
              depth: props.depth + 1,
              editingId: props.editingId,
              editName: props.editName,
              onToggle: (n: TreeNode) => emit('toggle', n),
              onRename: (n: TreeNode) => emit('rename', n),
              onFinishRename: (n: TreeNode) => emit('finish-rename', n),
              'onUpdate:editName': (v: string) => emit('update:edit-name', v),
              onAddChild: (n: TreeNode, t: string) => emit('add-child', n, t),
              onDelete: (id: number) => emit('delete', id),
            })
          )
        : []

      return h('div', { class: 'tree-node' }, [
        row,
        node.type === 'folder'
          ? h('div', {
              class: ['tree-children', node.expanded ? 'expanded' : 'collapsed'],
            }, children)
          : null,
      ])
    }
  },
})
</script>

<style scoped>
.tree-container {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 12px 0;
  max-width: 700px;
}

:deep(.tree-node-row) {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  cursor: pointer;
  border-radius: 4px;
  margin: 1px 8px;
  transition: background 0.15s;
}

:deep(.tree-node-row:hover) {
  background: var(--bg-tertiary);
}

:deep(.arrow) {
  font-size: 0.6rem;
  color: var(--text-muted);
  transition: transform 0.2s;
  width: 12px;
  text-align: center;
  flex-shrink: 0;
}

:deep(.arrow.expanded) {
  transform: rotate(90deg);
}

:deep(.arrow-placeholder) {
  width: 12px;
  flex-shrink: 0;
}

:deep(.node-icon) {
  font-size: 1rem;
  flex-shrink: 0;
}

:deep(.node-name) {
  font-size: 0.9rem;
  flex: 1;
}

:deep(.rename-input) {
  flex: 1;
  font-size: 0.9rem;
  padding: 2px 6px;
  background: var(--bg-primary);
  border: 1px solid var(--accent-primary);
  border-radius: 4px;
  color: var(--text-primary);
  outline: none;
}

:deep(.node-actions) {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

:deep(.tree-node-row:hover .node-actions) {
  opacity: 1;
}

:deep(.action-btn) {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 0.75rem;
  padding: 2px 4px;
  border-radius: 3px;
  cursor: pointer;
}

:deep(.action-btn:hover) {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

:deep(.action-btn.delete:hover) {
  color: var(--accent-red);
}

:deep(.tree-children) {
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.3s ease;
}

:deep(.tree-children.expanded) {
  max-height: 2000px;
  opacity: 1;
}

:deep(.tree-children.collapsed) {
  max-height: 0;
  opacity: 0;
}
</style>
