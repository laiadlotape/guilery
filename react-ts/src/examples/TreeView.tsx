import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface TreeNode {
  id: string
  name: string
  type: 'folder' | 'file'
  children?: TreeNode[]
}

const initialTree: TreeNode[] = [
  {
    id: '1', name: 'src', type: 'folder', children: [
      {
        id: '1-1', name: 'components', type: 'folder', children: [
          { id: '1-1-1', name: 'Button.tsx', type: 'file' },
          { id: '1-1-2', name: 'Card.tsx', type: 'file' },
          { id: '1-1-3', name: 'Modal.tsx', type: 'file' },
        ],
      },
      {
        id: '1-2', name: 'hooks', type: 'folder', children: [
          { id: '1-2-1', name: 'useAuth.ts', type: 'file' },
          { id: '1-2-2', name: 'useTheme.ts', type: 'file' },
        ],
      },
      { id: '1-3', name: 'App.tsx', type: 'file' },
      { id: '1-4', name: 'main.tsx', type: 'file' },
    ],
  },
  {
    id: '2', name: 'public', type: 'folder', children: [
      { id: '2-1', name: 'index.html', type: 'file' },
      { id: '2-2', name: 'favicon.ico', type: 'file' },
    ],
  },
  { id: '3', name: 'package.json', type: 'file' },
  { id: '4', name: 'tsconfig.json', type: 'file' },
  { id: '5', name: 'vite.config.ts', type: 'file' },
]

let globalCounter = 100

function TreeNodeItem({
  node,
  depth,
  expanded,
  toggleExpand,
  onAddChild,
  onDelete,
  onRename,
}: {
  node: TreeNode
  depth: number
  expanded: Set<string>
  toggleExpand: (id: string) => void
  onAddChild: (parentId: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, newName: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(node.name)
  const [hovered, setHovered] = useState(false)
  const isOpen = expanded.has(node.id)
  const isFolder = node.type === 'folder'
  const hasChildren = isFolder && node.children && node.children.length > 0

  const finishEdit = () => {
    setEditing(false)
    if (name.trim()) onRename(node.id, name.trim())
    else setName(node.name)
  }

  return (
    <div>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '4px 8px', paddingLeft: depth * 20 + 8,
          background: hovered ? 'var(--bg-hover)' : 'transparent',
          borderRadius: 4, cursor: isFolder ? 'pointer' : 'default',
          transition: 'background 0.15s',
        }}
        onClick={() => isFolder && toggleExpand(node.id)}
      >
        {isFolder && (
          <span style={{ fontSize: 10, width: 14, textAlign: 'center', color: 'var(--text-secondary)', transition: 'transform 0.2s', transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}>
            {'\u25B6'}
          </span>
        )}
        {!isFolder && <span style={{ width: 14 }} />}

        <span style={{ fontSize: 16 }}>
          {isFolder ? (isOpen ? '\u{1F4C2}' : '\u{1F4C1}') : '\u{1F4C4}'}
        </span>

        {editing ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={finishEdit}
            onKeyDown={(e) => { if (e.key === 'Enter') finishEdit(); if (e.key === 'Escape') { setName(node.name); setEditing(false) } }}
            onClick={(e) => e.stopPropagation()}
            autoFocus
            style={{ flex: 1, padding: '1px 4px', fontSize: 13, background: 'var(--bg-card)', border: '1px solid var(--accent-primary)' }}
          />
        ) : (
          <span
            onDoubleClick={(e) => { e.stopPropagation(); setEditing(true) }}
            style={{ flex: 1, fontSize: 13, userSelect: 'none' }}
          >
            {node.name}
          </span>
        )}

        {hovered && (
          <div style={{ display: 'flex', gap: 2 }} onClick={(e) => e.stopPropagation()}>
            {isFolder && (
              <button onClick={() => onAddChild(node.id)}
                style={{ fontSize: 10, padding: '1px 6px', background: 'var(--accent-primary)', lineHeight: 1.4 }}>+</button>
            )}
            <button onClick={() => { setEditing(true) }}
              style={{ fontSize: 10, padding: '1px 6px', background: 'var(--bg-card)', lineHeight: 1.4 }}>Ren</button>
            <button onClick={() => onDelete(node.id)}
              style={{ fontSize: 10, padding: '1px 6px', background: 'var(--danger)', lineHeight: 1.4 }}>Del</button>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            {node.children!.map((child) => (
              <TreeNodeItem
                key={child.id} node={child} depth={depth + 1}
                expanded={expanded} toggleExpand={toggleExpand}
                onAddChild={onAddChild} onDelete={onDelete} onRename={onRename}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function findAndModify(nodes: TreeNode[], targetId: string, modify: (node: TreeNode, parent: TreeNode[] | null) => TreeNode[] | null): TreeNode[] {
  const result: TreeNode[] = []
  for (const node of nodes) {
    if (node.id === targetId) {
      const modified = modify(node, null)
      if (modified) result.push(...modified)
      continue
    }
    if (node.children) {
      const newChildren = findAndModify(node.children, targetId, modify)
      result.push({ ...node, children: newChildren })
    } else {
      result.push(node)
    }
  }
  return result
}

function addChildTo(nodes: TreeNode[], parentId: string, child: TreeNode): TreeNode[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return { ...node, children: [...(node.children || []), child] }
    }
    if (node.children) {
      return { ...node, children: addChildTo(node.children, parentId, child) }
    }
    return node
  })
}

function renameNode(nodes: TreeNode[], id: string, newName: string): TreeNode[] {
  return nodes.map((node) => {
    if (node.id === id) return { ...node, name: newName }
    if (node.children) return { ...node, children: renameNode(node.children, id, newName) }
    return node
  })
}

export default function TreeView() {
  const [tree, setTree] = useState(initialTree)
  const [expanded, setExpanded] = useState(new Set(['1', '1-1', '1-2', '2']))

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleAddChild = (parentId: string) => {
    globalCounter++
    const child: TreeNode = { id: `new-${globalCounter}`, name: 'New File', type: 'file' }
    setTree((prev) => addChildTo(prev, parentId, child))
    setExpanded((prev) => new Set([...prev, parentId]))
  }

  const handleDelete = (id: string) => {
    setTree((prev) => findAndModify(prev, id, () => null))
  }

  const handleRename = (id: string, newName: string) => {
    setTree((prev) => renameNode(prev, id, newName))
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <div style={{
        background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius)', padding: 12, minHeight: 400,
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '8px 12px', marginBottom: 8, borderBottom: '1px solid var(--border-color)',
        }}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>{'\u{1F4C1}'} File Explorer</span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={() => {
              globalCounter++
              setTree((prev) => [...prev, { id: `new-${globalCounter}`, name: 'New Folder', type: 'folder', children: [] }])
            }} style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg-card)' }}>+ Folder</button>
            <button onClick={() => {
              globalCounter++
              setTree((prev) => [...prev, { id: `new-${globalCounter}`, name: 'new-file.ts', type: 'file' }])
            }} style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg-card)' }}>+ File</button>
          </div>
        </div>
        {tree.map((node) => (
          <TreeNodeItem
            key={node.id} node={node} depth={0}
            expanded={expanded} toggleExpand={toggleExpand}
            onAddChild={handleAddChild} onDelete={handleDelete} onRename={handleRename}
          />
        ))}
      </div>
      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 12, textAlign: 'center' }}>
        Double-click names to rename. Hover for actions.
      </p>
    </div>
  )
}
